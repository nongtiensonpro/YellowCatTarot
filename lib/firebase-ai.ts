import type { FirebaseApp, FirebaseOptions } from 'firebase/app';
import type { AI, Content, GenerativeModel } from 'firebase/ai';

/**
 * Firebase AI Logic (Gemini Developer API — free tier/Spark plan).
 * Các biến môi trường đều là NEXT_PUBLIC_* vì Firebase web config vốn công khai;
 * quyền truy cập được bảo vệ bằng Firebase App Check.
 */
const FIREBASE_DEFAULT_MODEL = process.env.NEXT_PUBLIC_FIREBASE_AI_MODEL?.trim() || 'gemini-3.5-flash-lite';

/**
 * Thứ tự ưu tiên model trên Firebase AI Logic.
 * Bắt đầu bằng Flash-Lite (phản hồi nhanh, phù hợp hội thoại tarot), sau đó mới đến các model nặng hơn.
 * Tất cả đều thuộc nhóm model ổn định, không yêu cầu bật billing (trừ khi project đã nâng Blaze).
 */
export const FIREBASE_MODEL_FALLBACK = [
  'gemini-3.5-flash-lite',
  'gemini-4-hydrogen',
  'gemini-3.8-flash',
  'gemini-helium',
  'gemini-2.5-flash',
] as const;

const FIREBASE_KNOWN_MODELS = new Set<string>([
  ...FIREBASE_MODEL_FALLBACK,
  'gemini-4-neon',
  'gemini-4-carbon',
  'gemini-4-argon',
  'gemini-2.5-pro',
  'gemini-2.5-flash-lite',
  'gemini-3.1-flash-lite',
  'gemini-3.7-flash',
  'gemini-3.6-flash',
  'gemini-3.5-flash',
]);

export interface FirebaseAiStatus {
  configured: boolean;
  appCheckConfigured: boolean;
  defaultModel: string;
  projectId: string | null;
  missingEnv: string[];
}

function readFirebaseConfig(): FirebaseOptions {
  return {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
  };
}

export function isFirebaseAiConfigured(): boolean {
  const config = readFirebaseConfig();
  return Boolean(config.apiKey && config.projectId && config.appId);
}

export function getFirebaseAiStatus(): FirebaseAiStatus {
  const config = readFirebaseConfig();
  const configured = isFirebaseAiConfigured();
  const debugAppCheck =
    process.env.NEXT_PUBLIC_FIREBASE_APPCHECK_DEBUG === 'true' ||
    Boolean(process.env.NEXT_PUBLIC_FIREBASE_APPCHECK_DEBUG_TOKEN?.trim());
  const appCheckConfigured =
    configured &&
    Boolean(
      process.env.NEXT_PUBLIC_FIREBASE_APPCHECK_SITE_KEY ||
        process.env.NEXT_PUBLIC_FIREBASE_APPCHECK_DEBUG_TOKEN?.trim() ||
        debugAppCheck
    );
  const missingEnv: string[] = [];
  if (!config.apiKey) missingEnv.push('NEXT_PUBLIC_FIREBASE_API_KEY');
  if (!config.projectId) missingEnv.push('NEXT_PUBLIC_FIREBASE_PROJECT_ID');
  if (!config.appId) missingEnv.push('NEXT_PUBLIC_FIREBASE_APP_ID');

  return {
    configured,
    appCheckConfigured,
    defaultModel: FIREBASE_DEFAULT_MODEL,
    projectId: configured ? (config.projectId ?? null) : null,
    missingEnv,
  };
}

export function getFirebaseModelCandidates(preferredModel?: string): string[] {
  const override = process.env.NEXT_PUBLIC_FIREBASE_AI_MODEL?.trim();
  const list: string[] = [];
  if (override) list.push(override);
  if (preferredModel && FIREBASE_KNOWN_MODELS.has(preferredModel)) list.push(preferredModel);
  for (const model of FIREBASE_MODEL_FALLBACK) list.push(model);
  return Array.from(new Set(list)).slice(0, 5);
}

interface FirebaseServices {
  ai: AI;
  getGenerativeModel: typeof import('firebase/ai')['getGenerativeModel'];
  thinkingLevel: typeof import('firebase/ai')['ThinkingLevel'];
}

let servicesPromise: Promise<FirebaseServices> | null = null;

async function getFirebaseServices(): Promise<FirebaseServices> {
  if (typeof window === 'undefined') {
    throw new Error('Firebase AI Logic chỉ hoạt động trong trình duyệt.');
  }
  if (!isFirebaseAiConfigured()) {
    throw new Error(
      'Firebase AI Logic chưa được cấu hình. Hãy thêm các biến NEXT_PUBLIC_FIREBASE_* vào .env.local (xem FIREBASE_SETUP.md).'
    );
  }
  if (!servicesPromise) {
    servicesPromise = (async () => {
      const { initializeApp, getApps, getApp } = await import('firebase/app');
      const app: FirebaseApp = getApps().length > 0 ? getApp() : initializeApp(readFirebaseConfig());

      // App Check: bắt buộc để gọi Firebase AI Logic an toàn. Hỗ trợ reCAPTCHA Enterprise (khuyến nghị) hoặc v3.
      const debugTokenValue = process.env.NEXT_PUBLIC_FIREBASE_APPCHECK_DEBUG_TOKEN?.trim();
      const debugAppCheck =
        process.env.NEXT_PUBLIC_FIREBASE_APPCHECK_DEBUG === 'true' || Boolean(debugTokenValue);
      const siteKey = process.env.NEXT_PUBLIC_FIREBASE_APPCHECK_SITE_KEY?.trim();
      if (siteKey || debugAppCheck) {
        try {
          if (debugAppCheck) {
            const globalWindow = window as unknown as { FIREBASE_APPCHECK_DEBUG_TOKEN?: boolean | string };
            globalWindow.FIREBASE_APPCHECK_DEBUG_TOKEN = debugTokenValue || true;
          }
          const appCheck = await import('firebase/app-check');
          const providerName = (process.env.NEXT_PUBLIC_FIREBASE_APPCHECK_PROVIDER || 'enterprise').toLowerCase();
          const provider =
            providerName === 'v3'
              ? new appCheck.ReCaptchaV3Provider(siteKey || 'debug')
              : new appCheck.ReCaptchaEnterpriseProvider(siteKey || 'debug');
          appCheck.initializeAppCheck(app, {
            provider,
            isTokenAutoRefreshEnabled: true,
          });
        } catch (error) {
          // Có thể đã được khởi tạo trước đó (HMR) hoặc site key chưa hợp lệ — vẫn thử gọi AI và để SDK báo lỗi rõ ràng.
          console.warn('[Firebase AI] Không khởi tạo được App Check:', error);
        }
      }

      const aiModule = await import('firebase/ai');
      const useLimitedUseTokens =
        process.env.NEXT_PUBLIC_FIREBASE_USE_LIMITED_USE_APPCHECK_TOKENS !== 'false';
      const ai = aiModule.getAI(app, {
        backend: new aiModule.GoogleAIBackend(),
        useLimitedUseAppCheckTokens: useLimitedUseTokens,
      });
      return { ai, getGenerativeModel: aiModule.getGenerativeModel, thinkingLevel: aiModule.ThinkingLevel };
    })().catch((error) => {
      servicesPromise = null;
      throw error;
    });
  }
  return servicesPromise;
}

export interface FirebaseGenerateParams {
  systemInstruction?: string;
  contents: Content[];
  preferredModel?: string;
  maxOutputTokens?: number;
}

export interface FirebaseGenerateResult {
  text: string;
  modelUsed: string;
  provider: 'firebase';
}

function extractErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === 'string') return error;
  try {
    return JSON.stringify(error);
  } catch {
    return String(error);
  }
}

function isHardFirebaseError(message: string): boolean {
  return /app.?check|permission_denied|api_not_enabled|not been used in project|service_disabled|api key not valid|api_key_invalid|requests-from-referer|firebase ai logic api/i.test(
    message
  );
}

function friendlyFirebaseError(rawMessage: string): string {
  const raw = rawMessage || 'Lỗi không xác định';
  const shortRaw = raw.length > 300 ? `${raw.slice(0, 300)}…` : raw;

  if (/app.?check|permission_denied/i.test(raw) && !/api_not_enabled/i.test(raw)) {
    return 'Firebase App Check chưa xác thực được trình duyệt này. Hãy kiểm tra cấu hình App Check (site key, domain) hoặc thêm API key Gemini cá nhân trong Cài đặt.';
  }
  if (/429|quota|resource_exhausted|rate.?limit|too many requests/i.test(raw)) {
    return 'AI miễn phí đang chạm giới hạn lượt dùng tạm thời của Firebase. Bạn thử lại sau ít phút, hoặc thêm API key Gemini cá nhân trong Cài đặt để tiếp tục ngay.';
  }
  if (/api_not_enabled|not been used in project|service_disabled|firebase ai logic api/i.test(raw)) {
    return 'Firebase AI Logic / Gemini Developer API chưa được bật cho project này. Hãy làm theo hướng dẫn trong FIREBASE_SETUP.md.';
  }
  if (/api key not valid|api_key_invalid|requests-from-referer|referer/i.test(raw)) {
    return 'Firebase API key không hợp lệ hoặc chưa cho phép domain này. Kiểm tra cấu hình Firebase và HTTP referrer restrictions.';
  }
  if (/404|not[_ ]found|not[_ ]supported|models\//i.test(raw)) {
    return 'Các model Gemini của Firebase AI Logic tạm thời không khả dụng cho project này. Thử lại sau hoặc thêm API key cá nhân trong Cài đặt.';
  }
  if (/phản hồi rỗng|empty/i.test(raw)) {
    return 'Mèo Vàng chưa nhận được nội dung từ Firebase AI. Có thể nội dung bị bộ lọc an toàn chặn — hãy thử diễn đạt lại hoặc thêm API key cá nhân.';
  }
  return `Không thể kết nối AI miễn phí qua Firebase: ${shortRaw}`;
}

export async function generateContentViaFirebase(
  params: FirebaseGenerateParams
): Promise<FirebaseGenerateResult> {
  const { ai, getGenerativeModel, thinkingLevel } = await getFirebaseServices();
  const candidates = getFirebaseModelCandidates(params.preferredModel);
  const maxOutputTokens = params.maxOutputTokens ?? 2048;

  let lastErrorMessage = '';
  for (const modelName of candidates) {
    try {
      const model: GenerativeModel = getGenerativeModel(ai, {
        model: modelName,
        systemInstruction: params.systemInstruction,
        generationConfig: {
          maxOutputTokens,
          // Các model Gemini 4.x/3.x mặc định thinking HIGH → rất chậm cho hội thoại tarot.
          // Hạ xuống LOW để phản hồi nhanh, vẫn đủ sâu cho luận giải.
          thinkingConfig: { thinkingLevel: thinkingLevel.LOW },
        },
      });

      const result = await model.generateContent({ contents: params.contents });
      const text = result.response.text();
      if (text && text.trim()) {
        return { text: text.trim(), modelUsed: modelName, provider: 'firebase' };
      }
      throw new Error('Phản hồi rỗng từ Firebase AI.');
    } catch (error) {
      lastErrorMessage = extractErrorMessage(error);
      console.warn(`[Firebase AI] Model ${modelName} thất bại:`, lastErrorMessage);
      if (isHardFirebaseError(lastErrorMessage)) break;
    }
  }

  throw new Error(friendlyFirebaseError(lastErrorMessage));
}

export async function testFirebaseAiConnection(): Promise<
  { ok: true; modelUsed: string } | { ok: false; error: string }
> {
  if (!isFirebaseAiConfigured()) {
    return { ok: false, error: 'Firebase AI Logic chưa được cấu hình trong biến môi trường.' };
  }
  try {
    const result = await generateContentViaFirebase({
      contents: [{ role: 'user', parts: [{ type: 'text', text: 'Trả lời đúng một từ: OK' }] }],
      maxOutputTokens: 256,
    });
    return { ok: true, modelUsed: result.modelUsed };
  } catch (error) {
    return { ok: false, error: extractErrorMessage(error) };
  }
}
