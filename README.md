# 🐱 Tarot Mèo Vàng

Ứng dụng trải bài Tarot tiếng Việt với giao diện “Giờ Vàng — Cuốn sổ tay Tarot”, 9 bộ bài (Rider-Waite-Smith, Thoth, Marseille, Lenormand, Light Seer’s, Modern Witch, YOLO, Kittycorn, Moonlight Senshi), 6 kiểu trải bài và luận giải bằng AI qua Mèo Vàng.

## Tính năng chính

- **6 chế độ trải bài:** Một lá, Ba lá, Celtic Cross, Đối thoại cùng Mèo Vàng, Bàn trải tự do 2D, Reader Studio.
- **AI linh hoạt:** dùng **API key Gemini cá nhân** nếu có, hoặc **AI miễn phí qua Firebase AI Logic** (Gemini Developer API — gói Spark), tự động fallback khi lỗi/hết quota.
- **Thư viện 9 bộ bài:** tra cứu nghĩa xuôi/ngược, từ khóa, hỏi AI về từng lá.
- **Giao diện hiện đại:** theme Giờ Vàng / Đêm Sao / theo hệ thống, responsive mobile, accessibility, tối ưu ảnh WebP và lazy-load Firebase SDK.
- **Tính năng Ghibli:** Mèo Vàng tương tác, hiệu ứng xáo/nhặt bài, âm thanh Web Audio, nhật ký ghi chú.

## Công nghệ

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Framer Motion · Firebase AI Logic · Google Gemini API.

## Chạy local

```bash
npm install
npm run dev
```

Mở http://localhost:3000.

### AI miễn phí với Firebase (khuyến nghị)

1. Copy `.env.example` → `.env.local`.
2. Điền cấu hình Firebase Web App và App Check site key.
3. Làm theo hướng dẫn từng bước trong [`FIREBASE_SETUP.md`](./FIREBASE_SETUP.md).

Nếu chưa cấu hình Firebase, ứng dụng vẫn dùng được bằng cách nhập Gemini API key cá nhân trong **Cài đặt** (lưu `sessionStorage`).

### Biến môi trường

Xem đầy đủ trong [`.env.example`](./.env.example). Các biến chính:

- `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID`, `NEXT_PUBLIC_FIREBASE_APP_ID` (bắt buộc để bật AI miễn phí)
- `NEXT_PUBLIC_FIREBASE_APPCHECK_SITE_KEY` + `NEXT_PUBLIC_FIREBASE_APPCHECK_PROVIDER` (App Check)
- `NEXT_PUBLIC_FIREBASE_AI_MODEL` (mặc định `gemini-3.5-flash-lite`)

## Lệnh hữu ích

```bash
npm run build   # production build
npm run lint    # ESLint
```

## Cấu trúc thư mục

```
app/                  # Routes (App Router)
components/           # UI components, trải bài, Mèo Vàng, settings
components/ui/        # Button, Dialog và primitives
components/home/      # Trang chủ
lib/                  # Dữ liệu bài, AI provider, Firebase AI Logic, tiện ích
public/               # Ảnh bài (WebP), logo
FIREBASE_SETUP.md     # Hướng dẫn tích hợp Firebase AI Logic miễn phí
docs/                 # Kế hoạch hiện đại hóa giao diện
```

## Ghi chú

- Không có API route backend: API key cá nhân nằm trong `sessionStorage` của người dùng; Firebase AI Logic gọi trực tiếp từ trình duyệt và được bảo vệ bằng App Check.
- Hình ảnh Rider-Waite-Smith (1909) thuộc phạm vi công cộng; các bộ bài khác thuộc tác giả tương ứng.
