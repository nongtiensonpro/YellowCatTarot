# Kế hoạch Hiện đại hóa Giao diện — Tarot Mèo Vàng

> **Trạng thái:** Đề xuất · **Ngày:** 01/01/2027 · **Phạm vi:** Làm mới visual + UX, không thay đổi logic nghiệp vụ đang ổn định.
>
> **Định hướng xuyên suốt:** *“Giờ Vàng — Cuốn sổ tay Tarot”* — ấm áp, biên tập (editorial), thủ công (tactile), lá bài là nhân vật chính, Mèo Vàng là người bạn đồng hành.

---

## 1. Tóm tắt nhanh (TL;DR)

- **Hiện trạng:** Giao diện đang là “dark cosmic + neon gold + glassmorphism” trộn với bảng màu gỗ ấm riêng của Reader Studio, dùng emoji làm icon, chữ 9–10px, và **font hiển thị chưa từng được áp dụng** do map sai biến trong `globals.css` (Cinzel/Cinzel Decorative tải về nhưng không dùng). Hậu quả: trông giống mẫu landing page AI 2022, thiếu bản sắc Ghibli, khó đọc, nặng hiệu ứng.
- **Định hướng mới:** Chuyển sang **sổ tay Ghibli ấm áp theo phong cách editorial**:
  - **Giờ Vàng** (sáng, mặc định theo hệ thống): giấy kem, mực xanh rêu, mật ong, đất nung, mận khô.
  - **Đêm Sao** (tối): xanh thông sâu + vàng nến, không còn tím neon/glow.
  - Nền tảng 2 theme dùng chung semantic tokens; workspace trải bài giữ tông “ánh nến” trầm nhưng dùng token chung.
- **3 việc có ROI cao nhất:** (1) sửa font mapping, (2) thay emoji bằng icon set + token màu/typography mới, (3) xếp lại bố cục trên màn hình đầu (hero trang chủ, hub trải bài) để nội dung và CTA không bị chú mèo đẩy xuống dưới màn hình.
- **Ước tính:** MVP (Phase 0–3) **8–12 ngày**; toàn bộ gồm workspace nâng cao **13–20 ngày** làm việc tập trung cho 1 người. Không cần “big-bang rewrite”.

---

## 2. Cách khảo sát (tiết kiệm token/thời gian)

Không cần dựng index MCP cho quy mô này (41 file TS/TSX, ~17.000 dòng). Cách làm hiệu quả đã dùng:

| Bước | Công cụ | Kết quả |
|---|---|---|
| Bản đồ codebase | `read` + `grep`/ripgrep có mục tiêu | Nắm cấu trúc route, component, lib, không đọc toàn bộ file |
| Audit số liệu tự động | Script Node one-off đếm emoji, hex, font-size, `aria-*`, `use client` | Có bằng chứng định lượng bên dưới |
| Kiểm tra giao diện thật | Chạy `npm run dev` + browser tool: screenshot, console, `evaluate` đo vị trí phần tử, animation | Xác nhận lỗi font, bố cục, hiệu ứng; không đoán qua code |
| Nghiên cứu xu hướng | Web search (2026–2027) | Chốt hướng warm minimalism / editorial / tactile, tránh “AI sameness” |

> Ghi chú: `codebase-memory-mcp` không được cài trong session. Với dự án lớn hơn hoặc khi cần tra cứu xuyên file nhiều lần, có thể bổ sung MCP index; với quy mô hiện tại, script audit + ripgrep nhanh hơn và không tốn token đọc file lớn.

### Tham khảo xu hướng & cảm hứng

- **Warm minimalism / grounded minimalism:** giấy kem, đất, rêu, không gian thở, kiểu chữ có cá tính, tương phản đủ chuẩn — phù hợp thương hiệu “chữa lành”.
  - https://webservice.ma/en/blog/web-design-2026-the-rise-of-warm-minimalism
  - https://shaynesdesigns.com/blog/tactile-realism-vs-grounded-minimalism
- **Editorial + tactile craft chống “AI sameness”:** bố cục tạp chí, chất liệu giấy/mực, một điểm nhấn typography lớn, hạn chế gradient tím/xanh neon và glassmorphism tràn lan.
  - https://dee7studio.com/blog/web-design-trends-2026
  - https://secondseason.studio/posts/web-design-trends-2026
  - https://bubble.io/blog/web-design-trends
- **Tham chiếu ngành tarot:** editorial trang trọng, nghệ thuật lá bài là trung tâm, nền giấy sáng ít chi tiết gây nhiễu.
  - https://kkthrrn.space/work/arcana
  - https://rocket.new/templates/oracle-mystical-divination-landing-page-template
  - https://kite.ai/examples/website-redesigns/tarotpothica-33065718

**Bài học áp dụng:** giữ ấm áp/Ghibli bằng *chất liệu, màu, typography, minh họa*; không dùng scroll-jacking, không lạm dụng hiệu ứng, không thêm gradient AI-generic.

---

## 3. Chẩn đoán hiện trạng

### 3.1 Bằng chứng đo được

| Chỉ số | Giá trị | Hệ quả |
|---|---|---|
| Tổng code UI | 41 file TS/TSX, ~17.163 dòng | Đủ lớn để cần design system, không nên sửa thủ công từng class |
| Emoji trong mã nguồn | ~473 | Icon không đồng nhất, trông nghiệp dư, phụ thuộc font hệ điều hành |
| Text 9–11px (`text-[9px]`…) | 203 chỗ | Khó đọc, đặc biệt trên mobile; dưới ngưỡng accessibility |
| Màu hex hardcode | 534 | Palette trôi dạt (gold `#f4a261` vs `#d4af37`, nhiều nền tối khác nhau) |
| Font | 269 `font-sans`, 96 `font-lora`, 64 `font-cinzel` — **nhưng tất cả render ra Be Vietnam Pro** | Mất hoàn toàn phân cấp thị giác; Cinzel/Cinzel Decorative tải về nhưng trạng thái `unloaded` |
| Accessibility | 4 `aria-*`, **0** `role`, **0** `sr-only`, **0** `focus-visible`, 8 `div` có `onClick` | Modal chưa phải dialog, thiếu focus ring, thẻ bài không dùng được bằng bàn phím |
| Client components | Toàn bộ page là `'use client'` (chỉ `layout.tsx` + `loading.tsx` là server) | Không có metadata riêng từng trang (mọi trang cùng title), SEO & tải chậm |
| Hiệu ứng | Home có **60 animation** chạy cùng lúc; nhiều blur 130px, shimmer/pulse vô hạn | Tốn GPU/pin, rối mắt, không “sang” |
| Tài nguyên public | **178,5 MB**; 8 ảnh mặt sau 3,6–4,4 MB/ảnh; logo PNG ~1 MB; Lenormand 58,6 MB | Tải chậm, đặc biệt mobile; lãng phí băng thông |
| Bố cục màn hình đầu | Viewport 912×626: H1 trang chủ ở `top = 625px` (dưới màn hình); hub trải bài không thấy danh sách 6 kiểu trải | Người dùng phải cuộn mới thấy tiêu đề/CTA/lựa chọn chính |
| Typewriter AI | 25ms/ký tự + `scrollIntoView` mỗi ký tự | Bài luận giải 2.000 ký tự mất ~50 giây, trang tự cuộn liên tục, không bỏ qua được |
| Lỗi nội dung nhỏ | `/cards`: luôn ghi “/ 78 Lá” kể cả Lenormand 36 lá; mô tả deck khác RWS/Thoth bị rơi vào mô tả Marseille; footer hiển thị nguyên dấu `**` | Cần dọn trong lúc làm lại UI |

### 3.2 Tám vấn đề trải nghiệm chính

1. **Bản sắc lệch pha:** thương hiệu là “Ghibli ấm áp, chữa lành”, nhưng UI lại lạnh, tối tím, neon, nhiều glow — cảm giác game/landing page hơn là cuốn sổ tay chiêm nghiệm.
2. **Lá bài không được ưu tiên:** tranh tarot là tài sản đẹp nhất nhưng bị cạnh tranh bởi sao trời, gradient, chữ gradient, emoji, khung kính, hiệu ứng.
3. **Typography thất bại:** font serif dự kiến không hoạt động; mọi thứ là sans đậm; heading in hoa giãn chữ + body 9–11px italic → khó quét, thiếu phân cấp.
4. **Icon emoji khắp nơi:** 473 emoji trong nút, nhãn, tiêu đề, card → trông không chuyên, lệch giữa các hệ điều hành.
5. **Thứ tự ưu tiên trên màn hình đầu sai:** chú mèo chiếm gần hết viewport; tiêu đề, CTA, danh sách trải bài bị đẩy xuống dưới; người dùng mới không biết bắt đầu ở đâu.
6. **Toolbar workspace quá tải:** Free/Reader Studio có hàng tá nút icon-only (nhiều nút chỉ có `title`), không nhãn, dễ bấm nhầm; Reader Studio ẩn hoàn toàn nav, thiếu lối thoát rõ ràng.
7. **Trải nghiệm đọc luận giải chưa xứng tầm:** typewriter chậm, auto-scroll, khung chat chen chúc, thiếu trạng thái loading/empty/error tử tế.
8. **Hiệu năng & accessibility:** 60 animation, ảnh nặng, toàn bộ client-render, thiếu semantic/keyboard/focus, chữ quá nhỏ.

### 3.3 Những gì đang tốt — PHẢI GIỮ

- 9 bộ bài (RWS, Thoth, Marseille, Lenormand, Light Seer's, Modern Witch, YOLO, Kittycorn, Moonlight Senshi) cùng dữ liệu nghĩa xuôi/ngược phong phú.
- 6 chế độ trải bài (1 lá, 3 lá, Celtic Cross, Đối thoại động, Tự do, Reader Studio) — bộ tính năng rất mạnh, tạo lợi thế khác biệt.
- Nhân vật Mèo Vàng vẽ SVG + animation + mood memory + tương tác cho ăn: tài sản nhận diện quý, chỉ cần tiết chế kích thước/tần suất xuất hiện.
- Luận giải Gemini + follow-up chat + copy kết quả + lưu ghi chú phiên.
- Các “nghi lễ” xáo/nhặt bài (Wheel of Fate, Soot Sprite, Reflecting Pool, Falling Petals), âm thanh Ghibli, ghi chú Reader Studio.
- Toàn bộ route, query param `?deck=`, localStorage/sessionStorage keys, cấu trúc dữ liệu và logic AI đang ổn định → **không đổi**.

---

## 4. Định hướng thiết kế mới: “Giờ Vàng — Cuốn sổ tay Tarot”

### 4.1 Ý tưởng chủ đạo

Mường tượng một **cuốn sổ tay tarot đặt trên bàn gỗ cạnh cửa sổ buổi chiều muộn**: giấy kem ấm, mực xanh rêu, dấu đồng mật ong, tranh lá bài in nổi bật, một chú mèo vàng nhỏ ngồi bên cạnh. Khi trời tối, cuốn sổ chuyển sang **Đêm Sao**: xanh thông sâu, ánh nến vàng, sao thưa — tĩnh tại, không neon.

- **Editorial trước, trang trí sau:** 80% sự “đẹp” đến từ typography, khoảng trắng, tỷ lệ và chất liệu; hiệu ứng chỉ là gia vị.
- **Lá bài là nhân vật chính:** mọi nền, khung, chữ phải nhường sân cho tranh tarot.
- **Mèo Vàng là người bạn, không phải poster:** xuất hiện đúng lúc (chào, hướng dẫn, phản hồi), kích thước vừa phải, không chiếm màn hình đầu.
- **Ấm áp nhưng hiện đại:** không hoài cổ giả tạo; dùng grid hiện đại, spacing rộng, component sạch, motion có chủ đích.
- **Một hệ thống, nhiều không gian:** Giờ Vàng (khám phá/thư viện), Đêm Sao (đọc ban đêm), Ánh Nến (workspace trải bài) — tất cả từ cùng token.

### 4.2 Bảng màu & semantic tokens

Không dùng màu trực tiếp trong component; chỉ dùng token ngữ nghĩa. Palette chuyển từ “tím neon + cam” sang **xanh rêu / mật ong / đất nung / mận khô trên giấy kem**.

| Token | Giờ Vàng (light) | Đêm Sao (dark) | Vai trò |
|---|---|---|---|
| `--bg` | `#F7F1E6` | `#0F1B1E` | Nền trang |
| `--surface` | `#FFFBF3` | `#17292C` | Card, panel |
| `--surface-sunken` | `#EDE4D3` | `#0A1416` | Vùng lõm, input |
| `--ink` | `#1F2A24` | `#F4ECD9` | Chữ chính |
| `--ink-secondary` | `#596055` | `#C3BBA8` | Chữ phụ (≥ 4.5:1) |
| `--ink-muted` | `#6B6F60` | `#9BA093` | Meta, caption (≥ 12px) |
| `--accent` | `#3F6B55` | `#7FB094` | Moss: link, trạng thái, nhấn phụ |
| `--gold` | `#C9902E` | `#E0B45C` | Mật ong: CTA, sao, điểm nhấn |
| `--gold-bright` | `#E2A84B` | `#E8C176` | Nền nút chính (chữ mực đậm) |
| `--terracotta` | `#C0664A` | `#E08A6B` | Đất nung: suit Wands, cảnh báo nhẹ |
| `--plum` | `#6C4E6A` | `#B593B0` | Mận: yếu tố huyền bí, Cups/Swords |
| `--border` | `#DED2BC` | `#2C4242` | Viền hairline 1px |
| `--focus` | `#2F6F8F` | `#8CC7E0` | Focus ring 2px, offset 2px |
| `--success` / `--danger` | `#3F6B55` / `#B3402F` | `#7FB094` / `#E38B7A` | Trạng thái |

- **Workspace “Ánh Nến”** (Reader Studio, Free, board interactives): nền `#17110C` / `#1F1710`, chữ `#F3E5CC`, viền gỗ `#4A3421`, nhấn `#D9A441` — thay cho các hex hardcode `#e6c594`, `#d4af37`, `#24170e`.
- **Chất liệu:** nền giấy thêm 1 lớp noise SVG data-URI rất nhẹ (opacity 3–5%), không dùng ảnh nền nặng. Viền 1px mảnh thay cho glow; đổ bóng ấm, mềm, không màu neon.
- **Bán kính:** 8 / 12 / 18 / 24px; pill full cho chip. Hạn chế `rounded-3xl` tràn lan + card lồng card.
- **Quy tắc màu:** mỗi màn hình tối đa 1 màu nhấn nóng (gold hoặc terracotta); màu decorative không dùng cho chữ nhỏ; luôn kiểm tra tương phản AA (4.5:1 cho text thường, 3:1 cho text lớn/UI).

**Chiến lược chuyển đổi không đau:** giữ tên utility cũ (`bg-bg-deep`, `text-gold-primary`, `text-text-secondary`…) nhưng **alias sang token mới** trong `@theme inline`. Toàn bộ site đổi màu ngay lập tức mà chưa cần sửa 17.000 dòng; sau đó component mới dùng tên ngữ nghĩa (`bg-surface`, `text-ink`). Với 534 hex hardcode: chỉ xử lý theo trang/component khi làm lại trang đó, ưu tiên các file lõi (`Navigation`, `GhibliAnimatedBackground`, `TarotCard`, workspace).

### 4.3 Typography

**Sửa lỗi gốc trước tiên:** trong `app/globals.css`, các biến `--font-cinzel`, `--font-lora`, `--font-inter` đều đang trỏ về `--next-font-be-vietnam-pro`. Map lại đúng biến do `next/font` sinh ra và khai báo subset `vietnamese`.

| Vai trò | Font | Ghi chú |
|---|---|---|
| Display / Heading | **Playfair Display** (600–800, italic 600) | Hỗ trợ tiếng Việt; thay cho “Cinzel” đang lỗi. Có thể giữ Cinzel chỉ cho wordmark Latin nếu muốn, nhưng nên bỏ để giảm tải |
| Reading / Editorial body | **Lora** (400/500/600 + italic) | Dùng cho đoạn văn, luận giải AI, trích dẫn, tên lá bài |
| UI / Body | **Be Vietnam Pro** (400/500/600/700) | Nút, nhãn, form, meta; giữ vì đã hỗ trợ tiếng Việt tốt |

- Chỉ tải các weight thực sự dùng; preload 1 weight mỗi family; `display: swap`. Bỏ Cinzel/Cinzel Decorative (hiện không được dùng).
- **Thang chữ:** Display 56/44px (desktop/mobile), H1 40/32, H2 28/24, H3 20/18, body 16, reading 17–18, meta 13, eyebrow 12 uppercase (letter-spacing 0.08em). **Tối thiểu 12px**, không còn 9–10px; line-height body 1.6, reading 1.75.
- Heading tiếng Việt dùng sentence case (tránh ALL CAPS dài); chỉ eyebrow/badge dùng uppercase. Giảm italic toàn trang (hiện gần như mọi subtitle đều italic).
- `text-wrap: balance` cho heading; max-width 65–70ch cho đoạn đọc.

### 4.4 Icon & minh họa

- **Bỏ emoji khỏi UI chrome** (nút, nhãn, tiêu đề, card, tab, badge). Emoji chỉ có thể xuất hiện thưa trong lời thoại Mèo Vàng (tối đa 1/câu) hoặc bỏ hẳn để giọng văn tự duyên.
- Dùng **Lucide React** (`lucide-react`, tree-shakable, nét 1.5px) cho icon chung: `Settings`, `Moon`, `Sun`, `Search`, `Shuffle`, `RotateCcw`, `Copy`, `Check`, `X`, `ChevronDown`, `Undo2`, `Lock`, `Eye`, `Send`…
- Tự vẽ ~10 icon bộ bài theo nét mảnh đồng nhất: 4 chất (Gậy/Chén/Kiếm/Xu/Pentacle), trăng khuyết, sao, dấu chân mèo, lá bài — đặt trong `components/ui/icons/`.
- Nút icon-only bắt buộc có `aria-label` + tooltip (không chỉ dựa vào `title`).
- Mèo Vàng: giữ nguyên SVG/animation hiện có, chỉ **giảm kích thước hero**, làm khung đặt thoáng hơn, đổi màu nền xung quanh cho hợp palette mới; không viết lại logic animation trong đợt này.

### 4.5 Motion

- Thời lượng: micro 150–200ms, chuyển trang 250–350ms, ritual đặc biệt 400–700ms; easing `cubic-bezier(0.22, 1, 0.36, 1)`.
- **Bỏ** pulse/shimmer/glow vô hạn trên tiêu đề/nút/card; hover chỉ dùng khi `@media (hover: hover)`.
- Mỗi trang chỉ 1 “khoảnh khắc” chuyển động có chủ đích: fan bài mở ra ở hero, lật bài 3D khi rút, mèo chớp mắt/ngoáy đuôi, nến lung linh ở workspace.
- Tôn trọng cả `prefers-reduced-motion` của OS **và** setting `reduceMotion` hiện có; chỉ animate `transform`/`opacity`, tránh blur/filter lớn.
- Giảm từ **60 animation** trên home xuống mục tiêu **< 10** lúc idle.
- Framer Motion: dùng `LazyMotion` + `m` cho phần lớn hiệu ứng; giữ `AnimatePresence` cho modal/chuyển bước.

### 4.6 Layout & grid

- Container chuẩn: `max-width: 1200px`, padding ngang 16/24/32px; editorial reading column 65–70ch.
- Breakpoints kiểm thử: 360, 390, 768, 1024, 1280, 1440; không tràn ngang ở bất kỳ mức nào.
- Mobile-first thực sự: không dùng hover làm cách duy nhất để lộ thông tin; tap target ≥ 44×44px; bottom nav hoặc menu sheet; workspace dùng bottom sheet thay panel chen chúc.
- Khoảng trắng hào phóng; giảm mật độ card lồng card; mỗi section có nhịp tiêu đề rõ (eyebrow → heading → mô tả ngắn → nội dung).

### 4.7 Bộ component cần dựng (`components/ui/`)

`Button` (primary/secondary/ghost/danger, loading) · `IconButton` (tooltip + aria-label) · `Card`/`Panel` · `Badge`/`Chip` · `Input`/`Textarea`/`Select` · `Dialog` (focus trap, ESC, `role="dialog"`) · `Sheet` (mobile drawer) · `Tabs` · `Tooltip` · `Toast` · `Skeleton` · `EmptyState` · `Stepper` · `PageHeader`/`SectionHeading` · `ThemeToggle` · `SpreadDiagram` (SVG mini sơ đồ trải bài) · `TarotCard` (restyle) · `AppHeader`/`AppFooter` · `WorkspaceShell`.

Dùng `clsx` + `tailwind-merge` qua helper `cn()` (hoặc map class đơn giản) để tránh chuỗi className dài lặp lại. Không thêm UI kit nặng; giữ cá tính riêng.

---

## 5. Thiết kế lại từng khu vực

### 5.1 Global shell (Header / Footer / Theme / Settings)

- **Header** cao 64px, nền `surface/90` + blur nhẹ, hairline border dưới; sticky.
  - Trái: logo mèo tròn + wordmark **“Tarot Mèo Vàng”** (serif, sentence case) → về trang chủ.
  - Giữa: **Trải bài · Thư viện · Mèo Vàng** (bỏ “Trang chủ” khỏi menu vì logo đã là home); item active có gạch chân mật ong + `aria-current="page"`.
  - Phải: nút **ThemeToggle** (Sun/Moon) + nút **Cài đặt**. Khi đã kết nối API: chỉ hiện dot xanh nhỏ cạnh icon + tooltip “Đã kết nối AI”, không biến cả nút thành màu xanh nổi bật như hiện tại.
  - Mobile: logo + theme + settings trên header; **bottom nav 4 mục** (Trang chủ, Trải bài, Thư viện, Mèo Vàng) với icon + label, hoặc menu sheet nếu muốn giữ giao diện tối giản.
- **ThemeToggle:** 3 trạng thái *Theo hệ thống / Giờ Vàng / Đêm Sao*, lưu `localStorage` key mới `yct-theme`; script nhỏ trong `<head>` set `data-theme` trước khi paint để tránh nháy màu. Mặc định theo `prefers-color-scheme`.
- **Footer:** 1 dải mảnh: wordmark, câu tagline ngắn, credit ảnh/deck, link “Cài đặt”, năm hiện tại. Sửa lỗi hiển thị dấu `**`; bỏ đoạn text dài nhiều emoji.
- **Settings modal** → `Dialog` truy cập được (focus trap, ESC, click overlay đóng, trả focus về nút mở, `aria-labelledby`):
  - Tab **Kết nối AI:** input API key dạng password + nút hiện/ẩn; chọn model; nút “Kiểm tra kết nối” với trạng thái inline (`aria-live`); ghi chú rõ key chỉ lưu trong phiên (sessionStorage).
  - Tab **Trải nghiệm:** chọn mặt sau lá bài bằng thumbnail trực quan; theme xáo/nhặt bài; âm thanh; giảm chuyển động.
  - Tab **Giao diện:** theme sáng/tối/theo hệ thống (đồng bộ với ThemeToggle).
  - Giữ nguyên mọi key sessionStorage hiện có (`gemini_api_key`, `gemini_preferred_model`, `gemini_preferred_card_back`, `gemini_shuffle_theme`, `gemini_picking_theme`, `gemini_enable_sound`, `gemini_reduce_motion`).
- **Workspace full-screen:** `/reading/free`, `/reading/reader-studio` không ẩn nav “mất tích”; thay bằng top bar tối giản: nút **Thoát** (về hub), logo home, theme/settings/sound. Trong Reader Studio, nút thoát phải hiện ở cả màn hình setup lẫn bàn đọc.

### 5.2 Trang chủ `/`

**Mục tiêu:** trong 5 giây hiểu đây là gì, thấy CTA, thấy sản phẩm (lá bài + mèo), cảm nhận ấm áp; ở 1366×768 thấy đủ hero + CTA.

Wireframe (desktop):

```
┌──────────────────────────────────────────────────────────────┐
│ Header: logo · Trải bài · Thư viện · Mèo Vàng   ☾  ⚙       │
├──────────────────────────────────────────────────────────────┤
│  Eyebrow: TAROT & CHIÊM NGHIỆM                               │
│  H1 (serif lớn):      Tarot Mèo Vàng        [Mèo Vàng nhỏ]   │
│  “Một khoảng lặng nhỏ,                      trên bàn gỗ,     │
│   trước khi bạn hỏi vũ trụ.”                quạt 3 lá bài]   │
│  đoạn 1–2 dòng                              ╭ Lời Mèo Vàng ╮  │
│  [ Rút bài ngay ]  [ Khám phá thư viện ]    ╰──────────────╯  │
├──────────────────────────────────────────────────────────────┤
│  Bạn muốn bắt đầu thế nào?                                   │
│  ┌─ Một lá ─────┐ ┌─ Ba lá ──────┐ ┌─ Đối thoại ────┐        │
│  │ sơ đồ mini   │ │ sơ đồ mini   │ │ sơ đồ mini     │        │
│  │ ~1 phút      │ │ ~3 phút      │ │ chuyên sâu     │        │
│  └──────────────┘ └──────────────┘ └────────────────┘        │
│  Hàng phụ: Celtic Cross · Trải tự do · Reader Studio        │
├──────────────────────────────────────────────────────────────┤
│  Lá bài của ngày  (layout editorial 2 cột, có nút lật)       │
├──────────────────────────────────────────────────────────────┤
│  Khám phá 9 bộ bài (dải bìa deck cuộn ngang, không emoji)   │
├──────────────────────────────────────────────────────────────┤
│  Gặp Mèo Vàng (dẫn sang /meo-vang)                           │
└──────────────────────────────────────────────────────────────┘
```

- Hero: H1 cỡ lớn kiểu tạp chí, 2 dòng; Mèo Vàng nhỏ hơn (~280–320px, không chiếm quá 40% chiều cao viewport) đặt bên phải, có bàn gỗ, quạt bài; speech bubble là “note giấy” nhỏ, tự đổi 12s, có nút tạm dừng, không đẩy layout (min-height cố định), chữ 14–15px.
- CTA: “Rút bài ngay” (vàng mật ong, chữ mực) + “Khám phá thư viện” (outline).
- Gộp 6 feature card hiện tại thành **3 lối bắt đầu** (1 lá, 3 lá, Đối thoại) + 1 hàng phụ 3 chế độ khác (Celtic, Tự do, Reader Studio) với **SpreadDiagram** mini vẽ sơ đồ vị trí — vừa trực quan vừa tiết kiệm chữ.
- Daily card: giữ tính năng seeded random + lật bài; trình bày như trang nhật ký: ngày tháng, ảnh lá bài lớn, tiêu đề + trạng thái xuôi/ngược, keywords, đoạn nghĩa, link chi tiết. Bỏ glow và “CLICK ĐỂ LẬT BÀI” in hoa.
- Bỏ dấu sao `✦`/emoji trong tiêu đề; dùng đường kẻ mảnh + eyebrow.
- Thêm dải deck: 9 bìa deck + tên + số lá → link `/cards?deck=...`, hover nhẹ, lazy-load ảnh.

### 5.3 Hub trải bài `/reading`

- **Bỏ chú mèo chiếm nửa màn hình.** Header gọn: H1 “Trải bài” + 1 dòng mô tả. Mèo Vàng chỉ còn là gợi ý nhỏ dạng câu nói cạnh tiêu đề hoặc góc dưới (không bắt buộc).
- Grid 2 cột (desktop) / 1 cột (mobile), 6 thẻ chế độ; mỗi thẻ:
  - `SpreadDiagram` mini (1 / 3 / 10 / chat / tự do / bàn đọc)
  - Tên: **Một lá** · **Ba lá** · **Celtic Cross** · **Đối thoại cùng Mèo Vàng** · **Bàn trải tự do** · **Reader Studio**
  - 1 dòng mô tả ngắn (≤ 16 từ), thời lượng ước tính (“~1 phút”, “~5 phút”) hoặc nhãn “Nâng cao”.
  - Trạng thái: badge “Phổ biến” cho Ba lá, “Mới” cho Đối thoại/Reader Studio — không dùng “BETA · THỬ NGHIỆM 🧪” rườm rà.
- Tất cả 6 lựa chọn phải xuất hiện trong viewport đầu (desktop) hoặc chỉ cuộn rất nhẹ (mobile).
- Nếu chưa có API key: banner mảnh “Mèo Vàng cần kết nối Gemini để luận giải — Cài đặt” (không chặn rút bài).

### 5.4 Các trang rút bài: Single / Three-card / Celtic Cross

Dùng chung một `ReadingFlowLayout` với thanh bước: **1 Câu hỏi → 2 Chọn bài → 3 Luận giải**.

- **Bước 1 – Câu hỏi:** input/textarea câu hỏi ở ngay trên màn hình đầu (hiện tại nằm dưới khối mèo lớn), gợi ý câu hỏi mẫu dạng chip text; nút “Bắt đầu xáo bài”. Không bắt buộc nhập câu hỏi.
- **Bước 2 – Chọn bài:** giữ nguyên logic xáo/nhặt + theme hiệu ứng; khung bàn rộng rãi, hướng dẫn ngắn, nút hành động rõ; thẻ bài dùng `TarotCard` phong cách mới (viền giấy, shadow ấm, hover nhấc nhẹ). Three-card có nhãn Quá khứ / Hiện tại / Tương lai; Celtic có legend vị trí rõ và layout responsive (desktop giữ sơ đồ, mobile chuyển danh sách/scroll ngang có nhãn, không bóp chữ 9px).
- **Bước 3 – Luận giải:**
  - Cột trái (desktop): lá bài + tên VI/EN + trạng thái xuôi/ngược + keyword chip + nghĩa ngắn + “Ngắm toàn màn hình”.
  - Cột phải: CTA “Nhận luận giải từ Mèo Vàng”; khi có kết quả → `AIInterpretation` phiên bản editorial (mục 5.8).
  - Mobile: card → nghĩa → CTA → kết quả; thanh hành động sticky dưới cùng (“Rút lại”, “Hỏi tiếp”).
- Bỏ viền kính + gradient; dùng panel giấy/kem, heading serif; nút phụ dùng outline.
- `CardInspector`: giữ tính năng zoom/lật/prev-next + phím tắt; làm lại chrome tối giản, nút đóng rõ, bổ sung `role="dialog"`, focus trap, ESC, chặn scroll nền đúng cách, `aria-label`.

### 5.5 Đối thoại động `/reading/interactive`

- Desktop: 2 pane — **Hội thoại** (trái, 60%) + **Bàn bài** (phải, 40%, sticky); mobile: segmented control “Hội thoại / Bàn bài”.
- Tin nhắn Mèo Vàng/AI dùng typography đọc (Lora 16–17px), tin người dùng dạng bubble giấy; gợi ý câu hỏi dạng chip không emoji; trạng thái “Mèo Vàng đang suy nghĩ…” + skeleton thay vì chỉ xoay spinner.
- Nút cuối: “Nhặt bài mới”, “Tổng kết phiên”, “Lưu/Sao chép” gom vào thanh công cụ gọn; composer dính đáy khung chat, `Enter` gửi / `Shift+Enter` xuống dòng (kiểm tra logic hiện có, chỉ thêm affordance UI nếu chưa có).
- Cuộn tự động chỉ khi người dùng đang ở gần cuối; có nút “Xuống cuối”.

### 5.6 Bàn trải tự do `/reading/free` & Reader Studio `/reading/reader-studio`

**Nguyên tắc:** giữ nguyên toàn bộ khả năng kéo/thả/xoay/khóa/ghi chú/quản lý bàn; chỉ tổ chức lại chrome và token màu.

- **WorkspaceShell** dùng tông “Ánh Nến” (tối ấm, gỗ, nến) thống nhất cho cả hai trang.
- Top bar 2 tầng:
  - Tầng 1: `Thoát` (arrow-left + chữ) · tên chế độ/bàn · tab bàn (`Bàn 1`, `Bàn 2`, `+`) · phải: theme âm thanh, settings.
  - Tầng 2 (toolbar): nút chính có nhãn **“Rút nhanh 1 lá”**, **“Trộn & mở bàn”**; các nhóm công cụ: *Chọn/Mẩu* (nhặt bài, thêm vòng), *Chỉnh sửa* (hoàn tác, làm lại, khóa, lật, xoay, xóa), *Xem* (sơ đồ bài, zoom, fit, nhãn, ẩn/hiện menu), *Ghi chép* (nhật ký, chi tiết). Nhóm dạng segmented control; nút icon có tooltip + `aria-label`; ở desktop ≥1280px có thể hiện label ngắn dưới/dạng pill; mobile gom vào “More” sheet.
  - Bỏ kiểu 2 hàng icon-only không nhãn như hiện tại; nút nguy hiểm (xóa bàn) tách xa nút thường, có xác nhận.
- **Panel bên phải** (Nhật ký / Chi tiết lá / Ghi chú): drawer 340–380px có tab, đóng mở được, ghi nhớ trạng thái; mobile thành bottom sheet 75% chiều cao. Typography ≥14px; textarea ghi chú cao hơn, placeholder thân thiện.
- **Empty state bàn trống:** minh họa nét mảnh + 3 gợi ý thao tác nhanh (“Rút nhanh 1 lá”, “Chọn sơ đồ có sẵn”, “Nhặt bài nổi”).
- **Reader Studio setup:** form câu hỏi + chọn sơ đồ (2 cột grid, không scrollbar bé 8px; mỗi option có sơ đồ mini + số lá); CTA vàng mật ong toàn chiều rộng; nút “Quay lại” rõ. Bàn đọc giữ fan bài, âm thanh, grimoire — thay icon emoji bằng icon nét mảnh; ô nhập/ghi chú dùng font UI; màu gỗ/nến lấy từ token.
- **Zoom/scale bar, sơ đồ bài, nút ẩn menu:** dùng popover/sheet riêng, có nhãn; không chiếm ngang toolbar.

### 5.7 Thư viện bài `/cards` & chi tiết lá bài `/cards/[slug]`

**Thư viện:**
- Header gọn: H1 “Thư viện” + dòng mô tả lấy từ `deckProvider.info.descriptionVi` (sửa lỗi mọi deck khác đang hiện mô tả Marseille).
- Bộ lọc gom vào **1 thanh sticky** (trên desktop) / 2 hàng gọn (mobile):
  - Chọn deck: combobox có thumbnail + tên + số lá (hoặc hàng pill cuộn ngang có số lá, không emoji). Giữ đồng bộ URL `?deck=`.
  - Segmented: Tất cả / Đại bí ẩn / Tiểu bí ẩn.
  - Chips chất bài (chỉ hiện khi chọn Tiểu bí ẩn): Gậy / Chén / Kiếm / Xu (icon nét mảnh + màu suit).
  - Ô tìm kiếm có icon kính lúp + nút xóa; đếm kết quả đúng theo deck: **“36 / 36 lá”** với Lenormand, “78 / 78” với các deck 78.
- Grid: 2 cột (360–480px) → 3 (tablet) → 4–5 (desktop); thẻ bài hiển thị ảnh tỷ lệ chuẩn + tên VI (serif) + tên EN (meta), hover nhấc nhẹ, focus ring; lazy-load ảnh dưới màn hình; `content-visibility` cho thẻ ngoài viewport nếu cần.
- Empty state khi tìm không ra: “Không tìm thấy lá bài nào” + nút “Xóa bộ lọc”.

**Chi tiết lá bài:**
- Layout editorial 2 cột (desktop): trái là ảnh lá bài lớn sticky kèm điều khiển “Lật xuôi/ngược”, “Xem toàn màn hình”, tên bộ bài; phải là tiêu đề lá bài (serif lớn), meta (Arcana/Chất/Số), keyword chip, các mục **Tổng quan · Xuôi · Ngược · Lời khuyên** (dạng section có tiêu đề hoặc tabs gọn, không nhồi tab nhỏ 9px), hành động “Ngắm toàn màn hình”, “Hỏi Mèo Vàng về lá này”.
- Phần hỏi AI: form gọn với input câu hỏi (tùy chọn) + nút gửi; kết quả hiển thị bằng `AIInterpretation` mới; nếu chưa có API key → inline prompt mở Settings.
- Với deck không có `deepDetail` đầy đủ: không hiển thị các đoạn văn template chung chung (“Năng lượng chiều xuôi…”); chỉ hiển thị dữ liệu thật có sẵn (nghĩa xuôi/ngược, keywords) và ghi chú “Bộ bài này chưa có luận giải chuyên sâu từng mục”.
- Điều hướng lá trước/sau ở cuối trang + breadcrumb “Thư viện / RWS / The Fool”.
- **Kỹ thuật:** chuyển trang detail sang Server Component (dữ liệu từ `lib/*` tĩnh), chỉ tách island client cho ảnh lật/AI/inspector. Thêm `generateMetadata` theo từng lá (title + description từ nghĩa lá bài) và `generateStaticParams` cho các slug RWS (và các deck có cùng slug) để tăng SEO/tốc độ.

### 5.8 `AIInterpretation` — trải nghiệm đọc luận giải

- Bố cục bài viết: max-width 68ch, font Lora 17px, line-height 1.75; heading trong markdown dùng Playfair; bảng/danh sách có style rõ ràng; blockquote viền mật ong mảnh.
- **Bỏ typewriter 25ms/ký tự + auto-scroll mỗi ký tự.** Thay bằng: hiển thị ngay nội dung (hoặc reveal từng đoạn 150–200ms một lần, có nút “Hiện ngay”), `aria-live="polite"` thông báo khi có kết quả; loading dùng skeleton + câu “Mèo Vàng đang đọc bài…”. Nếu muốn cảm giác streaming thật, cân nhắc Gemini streaming ở phase sau (không bắt buộc để không đụng logic AI).
- Thanh công cụ kết quả: Sao chép (có toast “Đã sao chép”), Hỏi tiếp, Rút lại, Lưu phiên (nếu có). Bỏ header nhắc lại “Hàng ngàn vì sao…” rườm rà; giữ tiêu đề ngắn.
- Follow-up chat: khung hội thoại rõ ràng, bong bóng giấy, chip gợi ý không emoji, composer sticky trong panel; nút thu gọn; lỗi có nút thử lại + link Settings nếu thiếu key.
- Markdown: kiểm tra `components/Markdown.tsx` để style đồng bộ typography mới.

### 5.9 Hồ sơ Mèo Vàng `/meo-vang`

- Biến thành **trang nhật ký nhân vật**: hero 2 cột (Mèo Vàng + giới thiệu ngắn + thanh thân thiết/cấp độ), sau đó các mục dạng “trang sổ” với heading serif + icon nét mảnh: Tính cách · Giao thức chữa lành · Cẩm nang đối thoại · Căn gác Ghibli.
- Giữ nguyên logic cho ăn/thân thiết/mood/audio/localStorage; chỉ đổi trình bày: nút “Cho ăn” chính, “Bật/Tắt nhạc” phụ có icon loa; bỏ emoji khỏi h4; tag `#...` giữ nhưng style chip giấy dịu (màu ngữ nghĩa theo nhóm); câu thoại của mèo dùng Lora, khung giấy.
- CTA cuối trang “Đến bàn trải bài” dạng nút chính.

### 5.10 Trạng thái & phản hồi

- **Loading:** skeleton giấy cho card/grid; spinner tối giản cho thao tác ngắn.
- **Empty:** minh họa nhỏ + 1 câu + 1 hành động.
- **Error:** inline panel màu đất nung nhạt, nêu nguyên nhân ngắn + nút “Thử lại” / “Mở cài đặt”.
- **Toast:** góc dưới phải (desktop) / trên bottom nav (mobile), tự ẩn 2.5s, `aria-live="polite"`; dùng cho sao chép, lưu, xóa bàn, kiểm tra key.
- Không dùng `alert()`, không chặn cuộn trang không cần thiết.

---

## 6. Accessibility & Responsive

**Mục tiêu:** đạt WCAG 2.2 AA cho các luồng chính; không chỉ là “đẹp hơn”.

- [ ] `focus-visible` ring 2px màu `--focus`, offset 2px, áp dụng toàn cục; không `outline: none` thiếu thay thế.
- [ ] Skip link “Bỏ qua đến nội dung chính”; landmark `header/nav/main/footer`; mỗi trang 1 `h1`, phân cấp heading đúng.
- [ ] `TarotCard`: nếu interactive → `role="button"`, `tabIndex=0`, `aria-label` (“Lật lá The Fool…”), Enter/Space; hoặc bọc trong `<button>`.
- [ ] Dialog/Inspector/Sheet: `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, focus trap, ESC, trả focus; khoá scroll nền.
- [ ] Chữ tối thiểu 12px; body 15–16px; loại bỏ 203 chỗ 9–11px; line-height đủ; không căn giữa đoạn dài > 2 dòng.
- [ ] Tương phản ≥ 4.5:1 cho text thường và ≥ 3:1 cho UI; kiểm tra cả hai theme (đặc biệt chữ trắng mờ trên nền tối và gold trên kem).
- [ ] Form: `label` thật, mô tả lỗi liên kết `aria-describedby`; trạng thái loading/disabled rõ; nút submit có loading.
- [ ] `aria-live` cho kết quả AI, lỗi, toast, trạng thái kiểm tra key.
- [ ] Tap target ≥ 44px; bottom nav tránh safe-area (`env(safe-area-inset-bottom)`); hover không phải lối duy nhất để thao tác.
- [ ] Tôn trọng `prefers-reduced-motion` + setting người dùng; thêm `data-reduce-motion` trên `<html>` khi bật.
- [ ] Bỏ `select-none` khỏi vùng nội dung đọc/giải thích (hiện nhiều trang cấm bôi đen và chép, gây khó chịu); chỉ giữ ở bàn kéo thả.
- [ ] Kiểm tra zoom 200%, bàn phím toàn luồng rút bài → xem kết quả → đóng modal; thứ tự tab hợp lý.
- [ ] Responsive ở 360/390/768/1024/1280/1440, không overflow ngang; test landscape mobile cho bàn bài.

---

## 7. Hiệu năng & kỹ thuật

| Hạng mục | Hiện tại | Hành động |
|---|---|---|
| Font | Cinzel/Cinzel Decorative tải nhưng không dùng; mọi thứ fallback Be Vietnam Pro | Sửa mapping biến trong `@theme`, chuyển sang Playfair Display + Lora + Be Vietnam Pro, chỉ load weight cần, subset `vietnamese`, preload 1 weight/family |
| Ảnh mặt sau lá bài | 8 JPEG 3,6–4,4 MB | Resize cạnh dài ~1200–1600px, chuyển WebP/AVIF chất lượng ~78–82, mục tiêu ≤ 200–350 KB/ảnh; dùng ảnh nhỏ cho thumbnail trong Settings; hiển thị bằng `next/image` với `sizes` đúng |
| Logo | PNG 1,06 MB | Xuất SVG hoặc WebP/PNG 256px ≤ 30 KB; `next/image` width/height cố định |
| Ảnh các bộ bài | Lenormand 58,6 MB, Thoth 22,1 MB, Marseille 14,3 MB | Đợt riêng: chuyển toàn bộ sang WebP cạnh dài ~1000–1200px; lazy-load deck không active; chỉ preload ảnh hero/above-the-fold |
| Next Image config | `qualities: [95]` | Đổi sang `[75, 82, 90]`; giữ TTL cache; xem `next.config.ts` |
| Background hiệu ứng | 52+ phần tử random + blur 130px + fixed; home 60 animation | Viết lại `GhibliAnimatedBackground` nhẹ: nền gradient CSS, sao bằng SVG/pattern, 3–5 đốm sáng animate transform/opacity, optional grain; tôn trọng reduced motion; giảm còn < 10 animation idle |
| Client components | Mọi page là client | Chuyển Home, Reading hub, Cards gallery shell, Card detail sang Server Component; tách island client (DailyCard, Filter, AI, Inspector, Cat). Thêm `generateMetadata` cho từng route; `generateStaticParams` cho card detail |
| Dead code | Script `console.warn` cho THREE trong `layout.tsx`; theme reset `setBackgroundTheme('mystic-night')` rải rác | Xoá script chèn console; gom quản lý theme (ThemeProvider), giữ API tương thích trong lúc chuyển đổi |
| JS bundle | Framer Motion + YellowCat SVG lớn | `LazyMotion` + `m`; lazy-load YellowCat ở hero nếu cần; tránh import cả icon set |
| CSS | `globals.css` 8,5 KB + class inline lặp | Chia tokens/base/utilities; `@utility` cho pattern dùng chung; tránh gradient/glow lặp |
| Metadata/SEO | Mọi trang cùng title/desc từ root layout | Metadata riêng cho `/reading`, `/cards`, `/meo-vang`, card detail, `openGraph`; canonical nếu deploy domain thật |
| Next 16 | — | Trước khi sửa code, đọc tài liệu local `node_modules/next/dist/docs/` theo quy ước `AGENTS.md`; giữ nguyên convention `params: Promise` đang dùng |

**Ngân sách hiệu năng đề xuất (mobile 4G, Lighthouse):** LCP < 2,5s · CLS < 0,1 · INP < 200ms · JS ban đầu giảm ≥ 30% so với baseline · Accessibility ≥ 95 · không console error. *(Đo baseline trước Phase 0 bằng browser trace/build để so sánh.)*

**Cấu trúc thư mục đề xuất (bổ sung, không phá cấu trúc hiện có):**

```
app/globals.css                 # tokens 2 theme + base + utilities
components/ui/                  # Button, Dialog, Tabs, Tooltip, Toast, Skeleton, ...
components/ui/icons/            # suit + motif icons tự vẽ
components/layout/              # AppHeader, AppFooter, ThemeToggle
components/reading/             # ReadingFlowLayout, SpreadDiagram, Stepper
components/ThemeProvider.tsx    # theme 3 trạng thái, script no-FOUC
lib/cn.ts                       # clsx + tailwind-merge
```

**Mẫu token (định hướng kỹ thuật, cần kiểm chứng với Tailwind v4 trong dự án):**

```css
@theme inline {
  --font-display: var(--next-font-playfair);
  --font-serif: var(--next-font-lora);
  --font-sans: var(--next-font-be-vietnam);

  /* Alias tạm để class cũ đổi theo token mới ngay lập tức */
  --color-bg-deep: var(--bg);
  --color-bg-surface: var(--surface);
  --color-gold-primary: var(--gold);
  --color-gold-light: var(--gold-bright);
  --color-text-primary: var(--ink);
  --color-text-secondary: var(--ink-secondary);
}

:root, [data-theme="light"] { color-scheme: light; --bg: #F7F1E6; /* ... */ }
[data-theme="dark"] { color-scheme: dark; --bg: #0F1B1E; /* ... */ }
body { background: var(--bg); color: var(--ink); }
```

---

## 8. Lộ trình triển khai

Thứ tự tối ưu: **giá trị người dùng thấy ngay → nền tảng dùng lại → khu vực nâng cao**. Mỗi phase là một nhóm PR nhỏ, có ảnh chụp trước/sau; không gộp sửa logic.

### Phase 0 — Nền móng & Quick wins (1–2 ngày)

- [ ] Sửa font mapping trong `globals.css` + `layout.tsx`; chuyển sang Playfair Display / Lora / Be Vietnam Pro (subset vietnamese); xoá Cinzel/Cinzel Decorative.
- [ ] Token màu light/dark + `@theme inline` aliases; `ThemeProvider` + `ThemeToggle` + script chống nháy; giữ nguyên `ApiKeyProvider`.
- [ ] Xoá script `console.warn` THREE; dọn CSS không dùng; thêm focus-visible ring, skip link, `color-scheme`.
- [ ] Nén logo PNG; tối ưu 8 ảnh mặt sau lá bài; cập nhật `next.config.ts` qualities.
- [ ] Cài `lucide-react`, `clsx`, `tailwind-merge`; dựng `Button`, `IconButton`, `Badge`, `Dialog`, `Input` nền tảng + `cn()`.
- **Exit:** build/lint pass; heading hiển thị đúng serif; đổi theme không nháy; logo/ảnh mặt sau nhẹ hơn rõ rệt; component nền tảng dùng được.

### Phase 1 — Shell, Trang chủ, Hub trải bài (2–3 ngày)

- [ ] Header/footer mới, mobile bottom nav, theme toggle, settings entry; cập nhật `template.tsx` transition nhẹ.
- [ ] Trang chủ editorial: hero mới (chữ + mèo nhỏ + card fan), 3 lối bắt đầu, daily card, dải 9 bộ bài, teaser Mèo Vàng.
- [ ] Hub `/reading`: grid 6 chế độ + `SpreadDiagram`, bỏ mèo khổng lồ, thêm banner thiếu API key.
- [ ] Viết lại `GhibliAnimatedBackground` nhẹ (hoặc thay bằng nền CSS/SVG).
- **Exit:** 1366×768 thấy H1 + CTA ngay; 390×844 không tràn ngang, CTA dễ bấm; hub thấy đủ lựa chọn; home < 10 animation idle; ảnh hero không layout shift.

### Phase 2 — Thư viện & Chi tiết lá bài (2–3 ngày)

- [ ] `/cards`: thanh lọc sticky (deck combobox/pill + arcana + suit + search), sửa mô tả deck và đếm số lá theo `totalCards`, grid responsive, empty state.
- [ ] `/cards/[slug]`: layout editorial 2 cột, section nghĩa, ẩn nội dung template cho deck thiếu dữ liệu, prev/next, breadcrumb; restyle `CardInspector` + dialog accessible; TarotCard keyboard.
- [ ] Chuyển detail sang Server Component + `generateMetadata` + `generateStaticParams` cho slug phổ biến; giữ island AI/lật ảnh/inspector.
- **Exit:** 9 deck hiển thị đúng tên/mô tả/số lá; tìm kiếm + bộ lọc giữ URL; trang chi tiết có title/description riêng; keyboard mở/đóng inspector được.

### Phase 3 — Luồng rút bài & Luận giải (3–4 ngày)

- [ ] `ReadingFlowLayout` + `Stepper`; làm lại Single, Three-card, Celtic Cross theo bố cục mới; input câu hỏi above-the-fold; giữ nguyên toàn bộ logic xáo/nhặt/flip.
- [ ] `AIInterpretation` bản editorial: bỏ typewriter chậm/auto-scroll, loading skeleton, copy toast, follow-up chat gọn, markdown typography; `aria-live`.
- [ ] `CardInspector` dùng chung; thống nhất nút/CTA; responsive mobile.
- **Exit:** luồng 1 lá/3 lá/Celtic hoạt động đầy đủ có/không API key; kết quả AI hiện ngay, không tự cuộn; toàn bộ luồng dùng được bằng bàn phím; mobile không vỡ bố cục.

> **MVP nên ship sau Phase 3** — đã bao phủ hành trình chính (Trang chủ → Trải bài → Kết quả → Thư viện).

### Phase 4 — Đối thoại, Bàn tự do, Reader Studio (3–5 ngày)

- [ ] `/reading/interactive`: 2 pane desktop / tab mobile, composer, message style, suggestion chips, trạng thái suy nghĩ.
- [ ] `WorkspaceShell` tông Ánh Nến cho Free + Reader Studio; gom toolbar theo nhóm, thêm nhãn/tooltip, bỏ icon-only mơ hồ; panel thành drawer/sheet; empty state.
- [ ] Reader Studio setup screen: form + grid sơ đồ dễ đọc, có nút thoát; bàn đọc giữ nguyên fan/âm thanh/grimoire, thay emoji bằng icon, token hoá màu hardcode.
- **Exit:** mọi chức năng cũ (kéo thả, xoay, khóa, ghi chú, nhiều bàn, âm thanh, sơ đồ, xuất clipboard) vẫn hoạt động; thao tác chính có nhãn rõ; mobile dùng được.

### Phase 5 — Hồ sơ Mèo Vàng, Settings, Trạng thái & QA (2–3 ngày)

- [ ] `/meo-vang`: bố cục nhật ký nhân vật, giữ logic thân thiết/cho ăn/mood/audio.
- [ ] `ApiKeyModal` → `Dialog` có tab (Kết nối AI / Trải nghiệm / Giao diện), accessible hoàn chỉnh, giữ nguyên key lưu trữ.
- [ ] Toast/Empty/Error/Skeleton đồng bộ; rà soát emoji còn sót trong UI chrome; sửa copy (footer `**`, nhãn lộn xộn, “quý nhân” lạm dụng).
- [ ] QA cuối: responsive matrix, bàn phím, contrast, reduced motion, console error, ảnh chụp before/after, đo lại hiệu năng (baseline vs sau).
- **Exit:** checklist mục 6 & 9 đạt; không regression chức năng; Lighthouse Accessibility ≥ 95; LCP/CLS/INP đạt ngân sách; không còn trang nào dùng palette tím neon cũ.

**Tổng:** 13–20 ngày làm việc tập trung (1 người). Có thể rút ngắn bằng cách ship MVP sau Phase 3 và đưa Phase 4–5 thành đợt sau. Song song hoá được Phase 2 và Phase 3 nếu có 2 người (nhưng vẫn nên chốt design system ở Phase 0 trước).

---

## 9. Quy tắc an toàn — không phá thứ đang chạy tốt

1. **Không đổi logic:** xáo/nhặt bài, entropy, kéo thả/xoay/khóa, Gemini prompts/fallback model, sessionStorage/localStorage keys, route, query params, data deck. Chỉ thay JSX/CSS/component trình bày.
2. **Không “big-bang”:** giữ aliases token cũ → mới; refactor theo phase/trang; mỗi PR nhỏ có ảnh chụp + checklist test tay.
3. **Không sửa `lib/gemini*.ts`** trừ khi thêm tùy chọn streaming ở phase sau (không bắt buộc).
4. **Không viết lại `YellowCat.tsx`** (2.035 dòng, 88 animation refs): chỉ bọc/scale/đổi bố cục; đổi màu SVG (150 hex) để sau nếu cần.
5. **Tôn trọng Next 16:** đọc `node_modules/next/dist/docs/` trước khi đổi Server/Client component, metadata, `params` Promise; chạy `npm run build` sau mỗi phase.
6. **Giữ tương thích dữ liệu người dùng:** API key vẫn ở `sessionStorage`; preference cũ vẫn đọc được; key theme mới thêm chứ không thay thế.
7. **Không thêm dependency nặng:** chỉ cân nhắc `lucide-react`, `clsx`, `tailwind-merge`; không cài UI kit lớn, không thêm animation library mới.
8. **Kiểm tra hồi quy thủ công bắt buộc:** rút 1 lá (có/không key), 3 lá, Celtic, Interactive nhặt bài, Free kéo/thả/ghi chú, Reader Studio mở bàn/ghi chú, thư viện đổi 9 deck + tìm kiếm, settings lưu/kiểm tra key, mobile 390px.

---

## 10. Đo lường thành công

| Chỉ số | Hiện tại (baseline) | Mục tiêu |
|---|---|---|
| Font hiển thị đúng | 0% (tất cả Be Vietnam Pro) | Playfair/Lora/Be Vietnam Pro đúng vai trò |
| Emoji trong UI chrome | ~473 | 0 (chỉ có thể còn trong lời thoại mèo) |
| Text < 12px | 203 chỗ | 0 |
| Màu hex hardcode | 534 | Giảm ≥ 70% ở các file đã refactor; component mới 100% token |
| `aria-*` / `role` / focus-visible | 4 / 0 / 0 | Đầy đủ cho luồng chính; 0 clickable div không semantic |
| Animation idle ở Home | 60 | < 10 |
| Ảnh mặt sau / logo | 3,6–4,4 MB / 1,06 MB | ≤ 350 KB / ≤ 30 KB |
| Trang có metadata riêng | 0 | Tất cả route chính + card detail |
| Above-the-fold | H1/CTA/hub dưới màn hình đầu | H1 + CTA + lựa chọn trải bài hiện ngay (desktop 1366×768) |
| Thời gian đọc kết quả AI | Typewriter ~25ms/ký tự | Hiện ngay / reveal < 1s, không auto-scroll |
| Lighthouse Accessibility | Chưa đo (dự kiến thấp) | ≥ 95 desktop, ≥ 90 mobile |
| LCP / CLS / INP (mobile 4G) | Đo trước Phase 0 | < 2,5s / < 0,1 / < 200ms |

**Definition of Done cho từng phase:** `npm run lint` + `npm run build` pass; không lỗi console mới; ảnh chụp before/after ở desktop + mobile; checklist chức năng của phase đạt; không đổi hành vi API key/AI/lưu trữ.

---

## 11. Việc nên làm ngay (đề xuất bắt đầu)

1. **Chốt hướng thiết kế** “Giờ Vàng — Cuốn sổ tay Tarot” (và các token màu/typography trong mục 4).
2. **Làm Phase 0 trong 1 ngày đầu** để có ngay cú nhảy thị giác: sửa font mapping + token/theme + icon set + nén ảnh logo/mặt sau.
3. **Dựng 1 mockup tĩnh** (trang chủ + hub trải bài + 1 trang kết quả) trước khi refactor hàng loạt để duyệt bằng mắt; sau đó triển khai theo phase.

### Câu hỏi cần chốt trước khi code (có thể quyết nhanh)

- Theme mặc định: **theo hệ thống** (đề xuất) hay luôn Giờ Vàng?
- Có giữ brand wordmark “TAROT MÈO VÀNG” in hoa bằng Cinzel (chỉ chữ Latin) hay chuyển hoàn toàn sang Playfair Display? *(Đề xuất: bỏ Cinzel, dùng Playfair để giảm tải và đồng bộ tiếng Việt.)*
- Có muốn giữ tông tối “Ánh Nến” riêng cho Reader Studio/Free như một không gian nghi lễ (đề xuất) hay áp dụng theme sáng/tối toàn cục cho cả workspace?
- Ưu tiên ship MVP sau Phase 3 hay làm trọn gói đến Phase 5 rồi mới release?
