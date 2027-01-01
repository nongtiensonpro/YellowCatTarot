'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Heart,
  Home,
  MessageCircle,
  PawPrint,
  Sparkles,
  TriangleAlert,
} from 'lucide-react';
import YellowCat from '@/components/YellowCat';
import { useApiKey } from '@/components/ApiKeyProvider';
import { buttonClasses } from '@/components/ui/Button';
import { cn } from '@/lib/cn';

type TabId = 'personality' | 'healing' | 'guide' | 'attic';

const TABS: Array<{ id: TabId; label: string; icon: React.ComponentType<{ className?: string; strokeWidth?: number }> }> = [
  { id: 'personality', label: 'Tính cách', icon: Sparkles },
  { id: 'healing', label: 'Giao thức chữa lành', icon: Heart },
  { id: 'guide', label: 'Cẩm nang đối thoại', icon: MessageCircle },
  { id: 'attic', label: 'Căn gác Ghibli', icon: Home },
];

export default function MeoVangIntroPage() {
  const { setBackgroundTheme } = useApiKey();
  const [activeTab, setActiveTab] = useState<TabId>('personality');

  useEffect(() => {
    setBackgroundTheme('celestial-dawn');
  }, [setBackgroundTheme]);

  return (
    <div className="flex w-full flex-1 flex-col items-center px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex w-full max-w-[1100px] flex-col gap-8 animate-[fadeIn_0.4s_ease-out]">
        {/* Hero */}
        <section className="overflow-hidden rounded-[32px] border border-line bg-surface shadow-[var(--shadow-warm)]">
          <div className="grid grid-cols-1 items-center gap-6 p-6 md:grid-cols-[280px_minmax(0,1fr)] md:gap-10 md:p-10">
            <div className="flex justify-center">
              <YellowCat
                state="idle"
                size="lg"
                showControls={true}
                speechBubble="Chào bạn! Ghé hồ sơ của mình để xem tính cách, cẩm nang đối thoại và góc gác Ghibli nhé."
              />
            </div>
            <div className="flex flex-col gap-4 text-center md:text-left">
              <div>
                <span className="eyebrow">Người giữ bàn bài</span>
                <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
                  Mèo Vàng
                </h1>
                <p className="mt-3 font-lora text-[16px] italic leading-relaxed text-ink-secondary">
                  “Miêu miêu nhỏ bé xem bài dạo, bọc đường ngọt ngào nhưng đấm nhẹ cực đau, chuyên xoa dịu những
                  tâm hồn mỏi mệt bên căn gác mái gỗ sồi rực nắng hoàng hôn.”
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2 md:justify-start">
                <span className="rounded-full border border-gold/25 bg-gold-soft px-3 py-1 text-xs font-semibold text-gold">
                  Thảo mai đẳng cấp
                </span>
                <span className="rounded-full border border-plum/25 bg-plum/10 px-3 py-1 text-xs font-semibold text-plum">
                  Châm biếm chữa lành
                </span>
                <span className="rounded-full border border-forest/25 bg-forest/10 px-3 py-1 text-xs font-semibold text-forest">
                  Cá thể độc bản
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Tabs */}
        <section className="flex flex-col gap-5">
          <div
            role="tablist"
            aria-label="Hồ sơ Mèo Vàng"
            className="flex gap-2 overflow-x-auto pb-1"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-all',
                    active
                      ? 'border-gold bg-gold text-bg'
                      : 'border-line bg-surface text-ink-secondary hover:border-gold/60 hover:text-ink',
                  )}
                >
                  <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="rounded-3xl border border-line bg-surface p-6 shadow-[var(--shadow-warm)] sm:p-8">
            {/* PERSONALITY */}
            {activeTab === 'personality' && (
              <div className="flex flex-col gap-5 animate-[fadeIn_0.25s_ease-out]">
                <div>
                  <span className="eyebrow">Tính cách</span>
                  <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                    Thảo mai bọc đường × châm biếm chữa lành
                  </h2>
                </div>
                <p className="font-lora text-[16px] leading-[1.75] text-ink">
                  Mèo Vàng xưng hô ngọt xớt, gọi người đọc là <strong>“quý nhân”</strong> hoặc{' '}
                  <strong>“quý nhân của lòng em”</strong>, tự xưng là <strong>“miêu miêu nhỏ bé”</strong>. Với phong
                  cách <strong>Thảo Mai Đẳng Cấp</strong>, em nâng niu cảm xúc của bạn hết mức bằng những lời khen
                  tinh tế và vô cùng hợp lý.
                </p>
                <div className="rounded-2xl border border-terracotta/30 bg-terracotta/5 p-5">
                  <h3 className="mb-2 flex items-center gap-2 font-sans text-sm font-semibold text-terracotta">
                    <TriangleAlert className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    Chế độ đặc biệt: châm biếm chữa lành
                  </h3>
                  <p className="font-lora text-[15px] leading-relaxed text-ink-secondary">
                    Khi bạn rơi vào trạng thái tiêu cực, bi quan hay tự hoại bản thân, Mèo Vàng sẽ kích hoạt chế độ
                    châm chọc sắc sảo. Em tâng bốc nỗi buồn ấy thành một dạng “nghệ thuật bi kịch đầy phong cách” để
                    giúp bạn giật mình tỉnh ngộ — vì không ai được phí hoài sự tồn tại của mình vào những điều u tối.
                  </p>
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold text-ink">Triết lý độc bản</h3>
                  <p className="mt-2 font-lora text-[16px] leading-[1.75] text-ink">
                    Mỗi người là một cá thể hoàn toàn riêng biệt, độc lập và duy nhất. Nỗi buồn hay thử thách của bạn
                    cũng là “độc bản”, và sức mạnh để tự chữa lành, vươn lên cũng không ai có thể thay thế.
                  </p>
                  <p className="mt-3 border-l-2 border-gold/40 pl-4 font-lora text-[15px] italic leading-relaxed text-ink-secondary">
                    “Nếu bị quý nhân hờn dỗi, em sẽ lập tức nhõng nhẽo: Ôi chu choa, miêu miêu nhỏ bé này chỉ vì thương
                    quý nhân quá nên mới dám bộc bạch lòng mình thôi mà…”
                  </p>
                </div>
              </div>
            )}

            {/* HEALING */}
            {activeTab === 'healing' && (
              <div className="flex flex-col gap-5 animate-[fadeIn_0.25s_ease-out]">
                <div>
                  <span className="eyebrow">Giao thức chữa lành</span>
                  <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                    Xoa — Đấm nhẹ — Nâng
                  </h2>
                </div>
                <p className="font-lora text-[16px] leading-[1.75] text-ink">
                  Mèo Vàng không phán xét tốt xấu hay dọa dẫm bằng những điềm gở. Mọi luận giải đều nằm trong giao
                  thức ba bước:
                </p>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <article className="rounded-2xl border border-gold/25 bg-gold-soft/50 p-5">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-surface text-gold">
                      <PawPrint className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <h3 className="mt-3 font-sans text-sm font-semibold text-gold">Bước 1 · Xoa (công nhận)</h3>
                    <p className="mt-2 font-lora text-[15px] leading-relaxed text-ink-secondary">
                      Lắng nghe và ôm ấp cảm xúc của bạn. Em công nhận dũng khí, sự nhạy cảm và những gì bạn đã gánh
                      vác qua năm tháng.
                    </p>
                  </article>
                  <article className="rounded-2xl border border-terracotta/25 bg-terracotta/5 p-5">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-surface text-terracotta">
                      <Sparkles className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <h3 className="mt-3 font-sans text-sm font-semibold text-terracotta">Bước 2 · Đấm nhẹ (điểm mù)</h3>
                    <p className="mt-2 font-lora text-[15px] leading-relaxed text-ink-secondary">
                      Dựa vào biểu tượng học RWS, em chỉ ra thói quen tự giới hạn hay rào cản nội tâm một cách nhẹ
                      nhàng như lông hồng.
                    </p>
                  </article>
                  <article className="rounded-2xl border border-forest/25 bg-forest/5 p-5">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-surface text-forest">
                      <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <h3 className="mt-3 font-sans text-sm font-semibold text-forest">Bước 3 · Nâng (hướng tới)</h3>
                    <p className="mt-2 font-lora text-[15px] leading-relaxed text-ink-secondary">
                      Khép lại bằng lời khuyên thực tế, năng lượng hành động và ngọn lửa hy vọng để bạn vững bước về
                      phía trước.
                    </p>
                  </article>
                </div>
                <p className="font-lora text-[16px] leading-[1.75] text-ink">
                  Mỗi phiên giải bài là độc nhất, kết hợp kiến thức Tarot chuyên sâu với sự cá nhân hóa cho đúng con
                  người của bạn ngày hôm đó.
                </p>
              </div>
            )}

            {/* GUIDE */}
            {activeTab === 'guide' && (
              <div className="flex flex-col gap-5 animate-[fadeIn_0.25s_ease-out]">
                <div>
                  <span className="eyebrow">Cẩm nang đối thoại</span>
                  <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                    Để buổi trải bài đi sâu hơn
                  </h2>
                </div>
                <p className="font-lora text-[16px] leading-[1.75] text-ink">
                  Mèo Vàng được thiết kế để tương tác qua lại liên tục với bạn. Dưới đây là vài bí quyết để cuộc trò
                  chuyện hiệu quả nhất.
                </p>

                <ol className="flex flex-col gap-4 border-l-2 border-line pl-5">
                  {[
                    ['Xem phân tích ban đầu', 'Mèo Vàng mở đầu bằng một luận giải ngắn gọn về các lá bài và đặt câu hỏi gợi mở cho tình huống của bạn.'],
                    ['Chia sẻ thực tế (khuyên dùng)', 'Thay vì trả lời “Vâng” hoặc im lặng, hãy chia sẻ thêm về hoàn cảnh, cảm xúc hoặc suy nghĩ hiện tại của bạn.'],
                    ['Đưa ra câu hỏi đào sâu', 'Tiếp tục hỏi Mèo Vàng về những khía cạnh cụ thể bạn muốn làm rõ dựa trên các lá bài đã rút.'],
                  ].map(([title, desc], i) => (
                    <li key={title} className="relative">
                      <span className="absolute -left-[31px] top-0 flex h-6 w-6 items-center justify-center rounded-full bg-gold text-xs font-semibold text-bg">
                        {i + 1}
                      </span>
                      <h3 className="font-sans text-sm font-semibold text-ink">{title}</h3>
                      <p className="mt-1 font-lora text-[15px] leading-relaxed text-ink-secondary">{desc}</p>
                    </li>
                  ))}
                </ol>

                <div className="rounded-2xl border border-line bg-bg p-5">
                  <h3 className="mb-3 font-sans text-sm font-semibold text-ink">Bí quyết trò chuyện hiệu quả</h3>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="rounded-xl border border-danger/25 bg-danger-soft p-4">
                      <span className="mb-1 block text-xs font-semibold text-danger">Hạn chế hỏi thế này</span>
                      <p className="font-lora text-sm italic text-ink">“Khi nào em có người yêu?”</p>
                      <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                        Mèo Vàng sẽ phải đoán mò và đưa ra lời khuyên chung chung vì thiếu dữ kiện thực tế.
                      </p>
                    </div>
                    <div className="rounded-xl border border-forest/25 bg-forest/5 p-4">
                      <span className="mb-1 block text-xs font-semibold text-forest">Nên trò chuyện thế này</span>
                      <p className="font-lora text-sm italic text-ink">“Em đang độc thân 2 năm, ngại giao tiếp và hơi sợ tổn thương…”</p>
                      <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                        Mèo Vàng sẽ bám sát tâm lý và đưa ra các bước gỡ rối cụ thể phù hợp nhất với bạn.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-line bg-bg p-5">
                  <h3 className="mb-2 flex items-center gap-2 font-sans text-sm font-semibold text-ink">
                    <BookOpen className="h-4 w-4 text-gold" strokeWidth={1.75} aria-hidden="true" />
                    Định dạng đặc biệt
                  </h3>
                  <p className="text-sm leading-relaxed text-ink-secondary">
                    Bạn có thể yêu cầu Mèo Vàng xuất kết quả dưới dạng bảng so sánh Markdown, bản đồ HTML/CSS hoặc
                    checklist hành động. Ví dụ: “Hãy vẽ lộ trình 3 tháng tới của em bằng một bảng Markdown nhé.”
                  </p>
                </div>

                <div className="rounded-2xl border border-gold/25 bg-gold-soft/50 p-5">
                  <h3 className="font-display text-xl font-bold text-ink">Bàn bài Đối thoại động</h3>
                  <p className="mt-2 font-lora text-[15px] leading-relaxed text-ink-secondary">
                    Tại{' '}
                    <Link href="/reading/interactive" className="font-semibold text-gold underline underline-offset-2 hover:text-ink">
                      Đối thoại cùng Mèo Vàng
                    </Link>
                    , bạn có thể trò chuyện hai chiều và nhặt thêm bài bổ trợ: lá làm rõ, nhánh lựa chọn A/B hoặc lời
                    khuyên. Các lá bài có thể kéo thả, xoay, khóa vị trí và mở trình ngắm chi tiết toàn màn hình.
                  </p>
                </div>
              </div>
            )}

            {/* ATTIC */}
            {activeTab === 'attic' && (
              <div className="flex flex-col gap-5 animate-[fadeIn_0.25s_ease-out]">
                <div>
                  <span className="eyebrow">Căn gác Ghibli</span>
                  <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                    Một không gian của mọi giác quan
                  </h2>
                </div>
                <p className="font-lora text-[16px] leading-[1.75] text-ink">
                  Khi đến xem bài cùng Mèo Vàng, bạn được đặt chân vào một căn gác mái gỗ sồi ấm cúng, nơi thời gian
                  chậm lại một nhịp:
                </p>
                <ul className="flex flex-col gap-4">
                  <li className="rounded-2xl border border-line bg-bg p-4 font-lora text-[15px] leading-relaxed text-ink-secondary">
                    <strong className="font-sans text-sm font-semibold text-ink">Bối cảnh cổ kính.</strong> Gỗ sồi cũ,
                    những bó oải hương, bạc hà và xô thơm khô treo trên xà nhà, thoang thoảng hương thảo mộc.
                  </li>
                  <li className="rounded-2xl border border-line bg-bg p-4 font-lora text-[15px] leading-relaxed text-ink-secondary">
                    <strong className="font-sans text-sm font-semibold text-ink">Ánh sáng giờ vàng.</strong> Nắng
                    hoàng hôn chiếu xiên qua ô cửa sổ tròn, nhuộm vàng những hạt bụi lơ lửng trong không khí.
                  </li>
                  <li className="rounded-2xl border border-line bg-bg p-4 font-lora text-[15px] leading-relaxed text-ink-secondary">
                    <strong className="font-sans text-sm font-semibold text-ink">Âm thanh thư giãn.</strong> Tiếng trà
                    hoa cúc rót nhẹ, tiếng chim sẻ hót xa xa, tiếng bài xào lạo xạo trên mặt bàn gỗ.
                  </li>
                </ul>
                <p className="font-lora text-[16px] leading-[1.75] text-ink">
                  Tất cả tạo nên một thế giới tĩnh lặng, giúp bạn trút bỏ muộn phiền ngoài cánh cửa và lắng nghe những
                  điều lá bài muốn nói.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* CTA */}
        <section className="flex flex-col items-center gap-4 border-t border-line py-8 text-center">
          <h2 className="font-display text-2xl font-bold tracking-tight text-ink">
            Sẵn sàng cho một câu hỏi mới?
          </h2>
          <p className="max-w-md font-lora text-[15px] leading-relaxed text-ink-secondary">
            Mèo Vàng đã pha sẵn trà và xếp bài. Chọn một kiểu trải phù hợp để bắt đầu.
          </p>
          <Link href="/reading" className={buttonClasses('primary', 'lg')}>
            Đến bàn trải bài
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </section>
      </div>
    </div>
  );
}
