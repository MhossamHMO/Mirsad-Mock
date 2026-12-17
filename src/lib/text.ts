// Text helpers shared by the UI, the assistant and the checks.
import type { B, Lang } from '../data/types';

export const pick = (b: B, lang: Lang) => (lang === 'ar' ? b[1] : b[0]);
export const isArabic = (s: string) => /[؀-ۿ]/.test(s);

/** One form for both languages: digits, Arabic letter variants, diacritics, punctuation. For search only. */
export function normalise(s: string): string {
  return s
    .toLowerCase()
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/٫/g, '.')
    .replace(/[ً-ْـ]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[ؤ]/g, 'و')
    .replace(/[ئ]/g, 'ي')
    .replace(/[’']s(?![a-z])/g, '')
    .replace(/[’']/g, '')
    .replace(/[^\p{L}\p{N}.%$+\-/ ]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Every figure in a text, as a sorted unique list, so two language versions can be compared. */
export function figures(s: string): string[] {
  const t = s.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)).replace(/\*\*/g, '');
  const found = t.match(/\d[\d,]*(?:\.\d+)?/g) ?? [];
  return [...new Set(found.map((x) => String(parseFloat(x.replace(/,/g, '')))))].sort((a, b) => +a - +b);
}
/** Figures that appear in only one of the two language versions. */
export function mismatch(b: B): { en: string[]; ar: string[] } {
  const e = figures(b[0]);
  const a = figures(b[1]);
  return { en: e.filter((x) => !a.includes(x)), ar: a.filter((x) => !e.includes(x)) };
}
export const matches = (b: B) => { const m = mismatch(b); return !m.en.length && !m.ar.length; };

export const egp = (n: number): B => [`EGP ${n} bn`, `${n} ${Number.isInteger(n) && n >= 3 && n <= 10 ? 'مليارات' : 'مليار'} جنيه`];
export const egpRange = (r: [number, number]): B => [`EGP ${r[0]}–${r[1]} bn`, `${r[0]} إلى ${r[1]} مليار جنيه`];
export const clock = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
