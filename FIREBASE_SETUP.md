# Hướng dẫn bật AI miễn phí với Firebase AI Logic

Tarot Mèo Vàng đã tích hợp sẵn **Firebase AI Logic (Gemini Developer API — gói miễn phí)**.
Khi được cấu hình:

- Người dùng **không cần nhập API key** vẫn rút bài và nhận luận giải AI.
- Nếu người dùng có API key Gemini cá nhân, key đó được ưu tiên dùng trước; AI miễn phí là phương án dự phòng khi key lỗi/hết quota.
- Toàn bộ logic miễn phí nằm ở `lib/firebase-ai.ts` và `lib/ai-provider.ts`; Firebase SDK được lazy-load khi gọi AI lần đầu để không làm nặng trang.

> Không cấu hình Firebase cũng không sao: ứng dụng vẫn hoạt động như cũ với API key cá nhân trong **Cài đặt**.

---

## 1. Tạo Firebase project (gói Spark — miễn phí)

1. Vào [Firebase Console](https://console.firebase.google.com/) → **Add project**.
2. **Không cần bật Google Analytics** cho bước này.
3. Giữ project ở gói **Spark (no-cost)**. Không nâng cấp lên Blaze nếu bạn muốn dùng tầng miễn phí của Gemini Developer API.

## 2. Đăng ký Web App & lấy cấu hình

1. Trong Firebase Console → **Project settings** → **General** → **Your apps** → chọn biểu tượng Web `</>`.
2. Đặt tên app → Register app.
3. Copy đoạn `firebaseConfig` (apiKey, authDomain, projectId, storageBucket, messagingSenderId, appId).
4. Điền vào `.env.local` theo mẫu `.env.example`.

## 3. Bật Firebase AI Logic

1. Trong Firebase Console → **AI Services** → **AI Logic** → **Get started**.
2. Chọn nhà cung cấp **Gemini Developer API** (không chọn Agent Platform/Vertex AI vì cần bật billing).
3. Hoàn tất wizard. Wizard sẽ tự bật các API cần thiết:
   - Firebase AI Logic API
   - Gemini Developer API (thông qua project Google Cloud liên kết)
4. **App Check cho Firebase AI Logic:** từ ngày **02/11/2026**, Firebase tự động bật enforcement cho các project mới; từ **21/01/2027** enforcement là bắt buộc. Hãy cấu hình App Check ngay từ đầu (bước 4 bên dưới).

Model mặc định của ứng dụng là `gemini-3.5-flash-lite` (phản hồi nhanh, ổn định, không yêu cầu billing; các model Gemini 4/3.8 có thể rất chậm trên hạn mức miễn phí). Có thể đổi bằng biến `NEXT_PUBLIC_FIREBASE_AI_MODEL`. Danh sách fallback tự động: `gemini-3.5-flash-lite` → `gemini-4-hydrogen` → `gemini-3.8-flash` → `gemini-helium` → `gemini-2.5-flash`.

## 4. Cấu hình App Check (bắt buộc khi đã bật enforcement)

Khuyến nghị dùng **reCAPTCHA Enterprise** (miễn phí 10.000 assessments/tháng, bảo mật tốt hơn reCAPTCHA v3).

1. Tạo site key reCAPTCHA Enterprise tại [Google Cloud Console → reCAPTCHA Enterprise](https://console.cloud.google.com/security/recaptcha) (hoặc dùng nút tạo ngay trong Firebase Console).
   - Thêm domain production của bạn (ví dụ `tarot-meo-vang.vercel.app`) vào danh sách domain được phép.
   - **Không thêm `localhost`** vào danh sách domain của reCAPTCHA — localhost được xử lý riêng bằng debug token bên dưới.
2. Vào Firebase Console → **Security** → **App Check** → tab **Apps** → đăng ký Web app với provider reCAPTCHA Enterprise (nhập **secret key** của reCAPTCHA).
3. Thêm site key (public key) vào `.env.local`:
   ```env
   NEXT_PUBLIC_FIREBASE_APPCHECK_PROVIDER=enterprise
   NEXT_PUBLIC_FIREBASE_APPCHECK_SITE_KEY=6Lxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
   ```
4. (Tùy chọn) Nếu bật **Replay protection** trong App Check → APIs → Firebase AI Logic (như cấu hình hiện tại của project này), SDK đã mặc định dùng limited-use token để tương thích:
   ```env
   NEXT_PUBLIC_FIREBASE_USE_LIMITED_USE_APPCHECK_TOKENS=true
   ```
   Chỉ đặt `false` nếu bạn chắc chắn không bật Replay protection.

### Dev localhost với debug token

Khi App Check đang được enforce, `localhost` sẽ bị chặn nếu không có debug token. Nên đặt cấu hình debug trong **`.env.development.local`** (chỉ `next dev` nạp, `next build`/`next start` bỏ qua — tránh vô tình ship debug mode lên production):

1. Tạo file `.env.development.local` (không commit):
   ```env
   NEXT_PUBLIC_FIREBASE_APPCHECK_DEBUG=true
   NEXT_PUBLIC_FIREBASE_APPCHECK_DEBUG_TOKEN=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
   ```
   `NEXT_PUBLIC_FIREBASE_APPCHECK_DEBUG_TOKEN` là tùy chọn — nếu bỏ trống, SDK tự sinh token và in ra trong DevTools Console. Đặt UUID cố định giúp dùng chung token giữa các trình duyệt/máy khi dev.
2. Chạy `npm run dev`, mở http://localhost:3000 (hoặc xem token trong DevTools Console nếu không đặt cố định):
   ```
   AppCheck debug token: "<uuid đã đặt hoặc token tự sinh>"
   ```
3. Vào Firebase Console → **Security** → **App Check** → **Apps** → menu **⋮** của Web app → **Manage debug tokens** → thêm token vừa lấy.
4. Quay lại app → **Cài đặt** → **Kiểm tra AI miễn phí** → thử luận giải.
5. Chỉ cấu hình debug trong `.env.development.local`; không đặt `NEXT_PUBLIC_FIREBASE_APPCHECK_DEBUG*` trên môi trường production.

## 5. Cấu hình trên Vercel / hosting

Vercel **không đọc `.env.local`** (file này bị gitignore và chỉ dùng ở máy local). Bạn phải thêm biến trực tiếp trên Vercel:

1. Vercel Dashboard → chọn project **yellow-cat-tarot** → **Settings** → **Environment Variables**.
2. Thêm các biến sau (chọn ít nhất **Production** và **Preview**; có thể chọn cả **Development**):

   | Key | Giá trị |
   |---|---|
   | `NEXT_PUBLIC_FIREBASE_API_KEY` | `AIzaSyBN0f2vctyr7NUsPKbs3rN9mgyfpp68QXE` |
   | `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | `yellowcattarot.firebaseapp.com` |
   | `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | `yellowcattarot` |
   | `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | `yellowcattarot.firebasestorage.app` |
   | `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | `1097532494807` |
   | `NEXT_PUBLIC_FIREBASE_APP_ID` | `1:1097532494807:web:92131d10ee694ba206f192` |
   | `NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID` | `G-KH0LJZ5TRF` (tùy chọn) |
   | `NEXT_PUBLIC_FIREBASE_AI_MODEL` | `gemini-3.5-flash-lite` (tùy chọn) |
   | `NEXT_PUBLIC_FIREBASE_APPCHECK_PROVIDER` | `enterprise` |
   | `NEXT_PUBLIC_FIREBASE_APPCHECK_SITE_KEY` | site key reCAPTCHA Enterprise (bắt buộc khi App Check enforced) |

   **Không** thêm các biến debug (`NEXT_PUBLIC_FIREBASE_APPCHECK_DEBUG`, `NEXT_PUBLIC_FIREBASE_APPCHECK_DEBUG_TOKEN`) lên production.

3. Bấm **Save**.
4. **Bắt buộc Redeploy:** vào tab **Deployments** → deployment mới nhất → menu **⋯** → **Redeploy** (nên bỏ chọn *Use existing Build Cache*), hoặc push một commit mới.
   - Lý do: biến `NEXT_PUBLIC_*` được **nhúng vào bundle lúc build**. Thêm biến sau khi build sẽ không có tác dụng cho đến khi build lại.
5. Mở lại trang production → **Cài đặt → Kết nối AI**:
   - Nếu vẫn thấy “AI miễn phí chưa được bật”, UI sẽ liệt kê chính xác biến nào đang thiếu (ví dụ `NEXT_PUBLIC_FIREBASE_API_KEY`). Kiểm tra lại tên biến (phân biệt hoa/thường, không có dấu cách thừa, không bọc nháy trong ô value) và đúng môi trường Production.
6. **Production cũng cần App Check:** đăng ký Web app với reCAPTCHA Enterprise trong Firebase Console (secret key) và thêm domain Vercel vào allowed domains; đặt `NEXT_PUBLIC_FIREBASE_APPCHECK_SITE_KEY` như bảng trên rồi redeploy.

> Lỗi thường gặp:
> - Chỉ thêm biến mà **không Redeploy** → vẫn thấy “chưa được bật”.
> - Thêm biến vào môi trường **Development** nhưng deploy **Production** → kiểm tra cả 2 scope.
> - Gõ sai tên biến hoặc dán kèm dấu `"` / khoảng trắng cuối → xóa và nhập lại.
> - Chỉ thêm Firebase config mà quên App Check site key → app báo “AI miễn phí đã sẵn sàng” nhưng gọi AI sẽ bị Firebase từ chối 401/403.

## 6. Kiểm tra

1. Mở ứng dụng → **Cài đặt** → tab **Kết nối AI**.
2. Bạn sẽ thấy thẻ **“AI miễn phí đã sẵn sàng”** (kèm model mặc định). Nếu chưa thấy App Check site key, sẽ có cảnh báo màu cam.
3. Bấm **Kiểm tra AI miễn phí** → thấy “AI miễn phí hoạt động tốt với model …”.
4. Vào trang **Trải bài**, rút một lá và bấm **Nhận luận giải từ Mèo Vàng** mà không cần nhập API key.
5. Nhập API key cá nhân (tùy chọn) nếu muốn dùng model riêng — key cá nhân được ưu tiên, Firebase tự động fallback nếu key lỗi.

---

## Cách hoạt động trong code

| File | Vai trò |
|---|---|
| `lib/firebase-ai.ts` | Khởi tạo Firebase App + App Check + AI Logic (lazy dynamic import), thử danh sách model, chuyển lỗi thân thiện |
| `lib/ai-provider.ts` | Điều phối: ưu tiên API key cá nhân → fallback Firebase AI Logic miễn phí |
| `lib/gemini.ts`, `lib/gemini-interactive.ts` | Giữ nguyên prompt/system prompt Mèo Vàng, gọi qua `ai-provider` |
| `components/ApiKeyProvider.tsx` | Cung cấp `firebaseAiAvailable` cho UI |
| `components/ApiAvailabilityBadge.tsx` | Hiển thị trạng thái AI miễn phí / AI cá nhân ở trang chủ & trang trải bài |
| `components/ApiKeyModal.tsx` | Trạng thái AI miễn phí, kiểm tra kết nối, API key cá nhân tùy chọn |

**Thứ tự fallback khi gọi AI:**

1. Nếu có API key cá nhân → gọi Gemini API bằng key đó.
2. Nếu không có key, hoặc key lỗi/hết quota → gọi Firebase AI Logic miễn phí.
3. Nếu tất cả đều lỗi → hiển thị thông báo tiếng Việt gợi ý thử lại / thêm API key.

## Lưu ý về gói miễn phí & bảo mật

- **Firebase AI Logic không thu phí**; chi phí đến từ Gemini Developer API. Project ở gói **Spark** không liên kết Cloud Billing sẽ dùng **free tier** của Gemini Developer API.
- Rate limit tính theo **toàn project** (RPM/RPD/TPM/TPD). Firebase AI Logic API cũng có giới hạn mặc định **100 RPM**; có thể hạ xuống trong Google Cloud Console → Firebase AI Logic API → Quotas & System Limits.
- Mỗi model có hạn mức khác nhau; preview/experimental bị giới hạn chặt hơn. Nếu gặp lỗi 429, ứng dụng gợi ý thử lại sau hoặc dùng API key cá nhân.
- Cấu hình `NEXT_PUBLIC_FIREBASE_*` **không phải secret** (Firebase web config vốn công khai). Không đưa Gemini API key dạng secret vào biến `NEXT_PUBLIC_*`.
- Luôn bật **App Check enforcement** + cấu hình domain chính xác để tránh người khác lạm dụng quota miễn phí của bạn.
- Không commit `.env.local`; chỉ commit `.env.example`.
- Nếu sau này bạn nâng cấp lên Blaze, mọi lời gọi Gemini Developer API sẽ tính phí theo bảng giá pay-as-you-go — hãy đặt ngân sách/cảnh báo chi phí.

## Xử lý sự cố nhanh

| Hiện tượng | Nguyên nhân thường gặp | Cách xử lý |
|---|---|---|
| Không thấy “AI miễn phí đã sẵn sàng” | Thiếu `NEXT_PUBLIC_FIREBASE_API_KEY` / `PROJECT_ID` / `APP_ID` hoặc chưa rebuild | Điền đủ `.env.local`, khởi động lại dev server / redeploy |
| `PERMISSION_DENIED` / nhắc App Check | Chưa có App Check token hợp lệ | Kiểm tra site key, domain trong reCAPTCHA, debug token cho localhost |
| `API_NOT_ENABLED` / chưa bật API | Chưa chạy wizard AI Logic hoặc chọn nhầm Agent Platform | Vào AI Logic → bật Gemini Developer API |
| `429` / hết lượt | Chạm rate limit của project | Thử lại sau ít phút, hạ quota/giới hạn, hoặc thêm API key cá nhân |
| Lỗi model không khả dụng | Model bị gỡ/không hỗ trợ ở project | Đổi `NEXT_PUBLIC_FIREBASE_AI_MODEL` hoặc để trống dùng fallback mặc định |
| Gọi AI bị treo/lỗi mạng | App Check/reCAPTCHA bị chặn hoặc adblock | Kiểm tra console; thêm API key cá nhân để fallback |
