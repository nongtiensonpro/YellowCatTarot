/**
 * Tên file mặt sau lá bài đã được tối ưu sang WebP.
 * Giá trị lưu trong sessionStorage từ phiên bản cũ (tên .jpeg/.jpg) vẫn được ánh xạ
 * để người dùng cũ không bị vỡ ảnh.
 */
export const CARD_BACK_FILES = [
  'Waite–Smith_Tarot_Roses_and_Lilies_cropped.webp',
  'Backofthecard1.webp',
  'Backofthecard2.webp',
  'Backofthecard3.webp',
  'Backofthecard4.webp',
  'Backofthecard5.webp',
  'Backofthecard7.webp',
  'Backofthecard8.webp',
  'Backofthecard9.webp',
] as const;

export const DEFAULT_CARD_BACK_FILE = 'Waite–Smith_Tarot_Roses_and_Lilies_cropped.webp';

const LEGACY_TO_WEBP: Record<string, string> = {
  'Waite–Smith_Tarot_Roses_and_Lilies_cropped.jpg': 'Waite–Smith_Tarot_Roses_and_Lilies_cropped.webp',
  'Backofthecard1.jpeg': 'Backofthecard1.webp',
  'Backofthecard2.jpeg': 'Backofthecard2.webp',
  'Backofthecard3.jpeg': 'Backofthecard3.webp',
  'Backofthecard4.jpeg': 'Backofthecard4.webp',
  'Backofthecard5.jpeg': 'Backofthecard5.webp',
  'Backofthecard7.jpeg': 'Backofthecard7.webp',
  'Backofthecard8.jpeg': 'Backofthecard8.webp',
  'Backofthecard9.jpeg': 'Backofthecard9.webp',
};

export function resolveCardBackFile(name: string): string {
  if (LEGACY_TO_WEBP[name]) return LEGACY_TO_WEBP[name];
  if (name.endsWith('.jpeg') || name.endsWith('.jpg')) {
    const candidate = `${name.replace(/\.[^.]+$/, '')}.webp`;
    if ((CARD_BACK_FILES as readonly string[]).includes(candidate)) return candidate;
  }
  return name;
}
