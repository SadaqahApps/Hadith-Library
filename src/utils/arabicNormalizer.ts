const HARAKAT_REGEX = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g;
const TATWEEL_REGEX = /\u0640/g;
const NON_WORD_REGEX = /[^\p{L}\p{N}]+/gu;

export function stripArabicDiacritics(input: string): string {
  return input.replace(HARAKAT_REGEX, '').replace(TATWEEL_REGEX, '');
}

export function normalizeArabicForSearch(input: string): string {
  const stripped = stripArabicDiacritics(input);
  let out = '';
  for (const ch of stripped) {
    if (ch === 'أ' || ch === 'إ' || ch === 'آ' || ch === 'ٱ') {
      out += 'ا';
    } else if (ch === 'ى' || ch === 'ئ') {
      out += 'ي';
    } else if (ch === 'ة') {
      out += 'ه';
    } else if (ch === 'ؤ') {
      out += 'و';
    } else {
      out += ch;
    }
  }
  return out.trim();
}

export function tokenizeSearchQuery(rawQuery: string): string[] {
  const normalizedArabic = normalizeArabicForSearch(rawQuery);
  const tokens = [rawQuery, normalizedArabic]
    .flatMap((part) => part.split(NON_WORD_REGEX))
    .map((t) => t.trim().toLowerCase())
    .filter((t) => t.length >= 2);
  return Array.from(new Set(tokens));
}
