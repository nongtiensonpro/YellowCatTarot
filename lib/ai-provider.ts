import { GoogleGenerativeAI } from '@google/generative-ai';
import { generateContentViaFirebase, isFirebaseAiConfigured } from './firebase-ai';

export const FALLBACK_MODEL_ORDER = [
  'gemini-flash-latest',
  'gemini-2.5-flash',
  'gemini-3-flash-preview',
  'gemini-3.1-flash-lite-preview',
  'gemini-pro-latest',
  'gemini-2.5-pro',
  'gemini-3.1-pro-preview',
] as const;

export type AiProviderName = 'gemini-api-key' | 'firebase';

export interface AiContent {
  role: 'user' | 'model';
  parts: Array<{ text: string }>;
}

export interface GenerateWithFallbackParams {
  /** API key cá nhân (tùy chọn). Nếu trống sẽ dùng Firebase AI Logic miễn phí. */
  apiKey: string;
  systemInstruction: string;
  contents: AiContent[];
  preferredModel?: string;
  maxOutputTokens?: number;
}

export interface GenerateWithFallbackResult {
  text: string;
  modelUsed: string;
  provider: AiProviderName;
}

export function isAiAvailable(apiKey: string): boolean {
  return Boolean(apiKey?.trim()) || isFirebaseAiConfigured();
}

function getByokModelCandidates(preferredModel?: string): string[] {
  const models: string[] = [];
  if (preferredModel && (FALLBACK_MODEL_ORDER as readonly string[]).includes(preferredModel)) {
    models.push(preferredModel);
  }
  for (const model of FALLBACK_MODEL_ORDER) {
    if (!models.includes(model)) models.push(model);
  }
  return models;
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === 'string') return error;
  try {
    return JSON.stringify(error);
  } catch {
    return String(error);
  }
}

async function generateViaApiKey(params: GenerateWithFallbackParams): Promise<GenerateWithFallbackResult> {
  const apiKey = params.apiKey.trim();
  const genAI = new GoogleGenerativeAI(apiKey);
  const modelsToTry = getByokModelCandidates(params.preferredModel);
  let lastError: unknown = null;

  for (const modelName of modelsToTry) {
    try {
      console.log(`[Gemini client] Đang kết nối với model: ${modelName}...`);
      const model = genAI.getGenerativeModel({
        model: modelName,
        systemInstruction: params.systemInstruction,
      });

      const response = await model.generateContent({
        contents: params.contents,
        generationConfig: {
          temperature: 0.85,
          topP: 0.95,
          maxOutputTokens: params.maxOutputTokens ?? 2048,
        },
      });

      const text = response.response.text();
      if (text && text.trim()) {
        console.log(`[Gemini client] Thành công với model: ${modelName}`);
        return { text: text.trim(), modelUsed: modelName, provider: 'gemini-api-key' };
      }
      throw new Error('Kết quả trả về rỗng từ Gemini API.');
    } catch (error) {
      console.warn(`[Gemini client] Model ${modelName} thất bại:`, getErrorMessage(error));
      lastError = error;
    }
  }

  throw new Error(
    `Mèo Vàng đã thử hết các model Gemini với API key cá nhân nhưng thất bại: ${getErrorMessage(lastError) || 'Lỗi không xác định.'}`
  );
}

/**
 * Gọi AI theo thứ tự ưu tiên:
 * 1. API key Gemini cá nhân (nếu người dùng đã nhập)
 * 2. Firebase AI Logic miễn phí (nếu được cấu hình) — cũng tự fallback khi key cá nhân lỗi/hết quota.
 */
export async function generateContentWithFallback(
  params: GenerateWithFallbackParams
): Promise<GenerateWithFallbackResult> {
  const hasApiKey = Boolean(params.apiKey?.trim());
  const hasFirebase = isFirebaseAiConfigured();

  if (!hasApiKey && !hasFirebase) {
    throw new Error(
      'Chưa có nguồn AI nào được bật. Hãy thêm API key Gemini trong Cài đặt hoặc cấu hình Firebase AI Logic miễn phí.'
    );
  }

  const errors: string[] = [];

  if (hasApiKey) {
    try {
      return await generateViaApiKey(params);
    } catch (error) {
      const message = getErrorMessage(error);
      console.warn('[AI] API key cá nhân thất bại:', message);
      errors.push(`API key cá nhân: ${message}`);
    }
  }

  if (hasFirebase) {
    try {
      const result = await generateContentViaFirebase({
        systemInstruction: params.systemInstruction,
        contents: params.contents.map((content) => ({
          role: content.role,
          parts: content.parts.map((part) => ({ type: 'text' as const, text: part.text })),
        })),
        preferredModel: params.preferredModel,
        maxOutputTokens: params.maxOutputTokens,
      });
      return { text: result.text, modelUsed: result.modelUsed, provider: 'firebase' };
    } catch (error) {
      const message = getErrorMessage(error);
      console.warn('[AI] Firebase AI Logic thất bại:', message);
      errors.push(`AI miễn phí (Firebase): ${message}`);
    }
  }

  throw new Error(errors.join(' · '));
}
