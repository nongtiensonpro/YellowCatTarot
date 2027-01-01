import type { Metadata } from "next";
import { Playfair_Display, Lora, Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ApiKeyProvider } from "@/components/ApiKeyProvider";
import Navigation from "@/components/Navigation";
import GhibliAnimatedBackground from "@/components/GhibliAnimatedBackground";

const playfair = Playfair_Display({
  subsets: ["latin", "vietnamese"],
  variable: "--next-font-playfair",
  weight: ["500", "600", "700", "800"],
  style: ["normal", "italic"],
  display: "swap",
});

const lora = Lora({
  subsets: ["latin", "vietnamese"],
  variable: "--next-font-lora",
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  variable: "--next-font-be-vietnam",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Tarot Mèo Vàng — Khám Phá Thông Điệp Vũ Trụ",
    template: "%s · Tarot Mèo Vàng",
  },
  description:
    "Trang web rút bài Tarot Rider-Waite-Smith kinh điển, đồng hành cùng chú Mèo Vàng ấm áp phong cách Studio Ghibli và sự luận giải thông thái từ Google Gemini AI.",
  keywords: [
    "tarot",
    "mèo vàng",
    "tarot mèo vàng",
    "rút bài tarot",
    "tarot tiếng việt",
    "studio ghibli",
    "rider-waite-smith",
    "gemini ai",
  ],
  authors: [{ name: "Mèo Vàng" }],
  openGraph: {
    title: "Tarot Mèo Vàng — Khám Phá Thông Điệp Vũ Trụ",
    description:
      "Trang web rút bài Tarot Rider-Waite-Smith kinh điển, đồng hành cùng chú Mèo Vàng ấm áp phong cách Studio Ghibli.",
    type: "website",
  },
};

const THEME_INIT_SCRIPT = `
(function () {
  try {
    var pref = localStorage.getItem('yct-theme') || 'system';
    var dark = pref === 'dark' || (pref === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    var root = document.documentElement;
    root.dataset.theme = dark ? 'dark' : 'light';
    root.dataset.themePref = pref;
    root.style.colorScheme = dark ? 'dark' : 'light';
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      suppressHydrationWarning
      className={`${playfair.variable} ${lora.variable} ${beVietnamPro.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col bg-bg text-ink font-sans">
        <ThemeProvider>
          <ApiKeyProvider>
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-gold focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-bg focus:shadow-lg"
            >
              Bỏ qua đến nội dung chính
            </a>
            <GhibliAnimatedBackground />
            <Navigation />
            <main id="main-content" className="relative z-10 flex flex-1 flex-col">
              {children}
            </main>
          </ApiKeyProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
