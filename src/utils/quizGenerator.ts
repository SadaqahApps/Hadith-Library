import { HadithWithContext } from '../types/hadith';

export interface GeneratedQuizQuestion {
  prompt: string;
  excerpt: string;
  options: string[];
  correctOption: string;
  sourceCitation: string;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function buildVerifiedQuizQuestions(pool: HadithWithContext[]): GeneratedQuizQuestion[] {
  if (pool.length < 2) return [];
  const questions: GeneratedQuizQuestion[] = [];

  const narrators = Array.from(
    new Set(pool.map((h) => h.narrator?.trim()).filter((n): n is string => Boolean(n)))
  );
  const collections = Array.from(new Set(pool.map((h) => h.collectionNameEnglish)));
  const references = Array.from(new Set(pool.map((h) => `${h.collectionNameEnglish} #${h.hadithNumber}`)));
  const translations = Array.from(
    new Set(
      pool
        .map((h) => h.englishText?.trim().slice(0, 140))
        .filter((t): t is string => Boolean(t))
    )
  );

  pool.forEach((h, idx) => {
    const citation = `${h.collectionNameEnglish} #${h.hadithNumber} (${h.bookTitleEnglish})`;
    const excerpt = h.englishText?.slice(0, 220) || h.arabicText?.slice(0, 160);
    if (!excerpt) return;

    const tryMissingPhrase = (): GeneratedQuizQuestion | null => {
      const text = h.englishText?.trim();
      if (!text) return null;
      const words = text.split(/\s+/).filter(Boolean);
      if (words.length < 8) return null;
      const start = Math.floor(words.length / 2) - 1;
      const phrase = words.slice(start, start + 3).join(' ');
      const masked = text.replace(phrase, '[ ______ ]');
      const distractors = shuffle(
        Array.from(
          new Set(
            pool
              .filter((o) => o.id !== h.id)
              .map((o) => {
                const ow = o.englishText?.trim().split(/\s+/).filter(Boolean);
                if (!ow || ow.length < 6) return null;
                const mid = Math.floor(ow.length / 2);
                return ow.slice(mid, mid + 3).join(' ');
              })
              .filter((p): p is string => Boolean(p && p !== phrase))
          )
        )
      ).slice(0, 3);
      if (distractors.length === 0) return null;
      return {
        prompt: 'Complete the missing phrase from this hadith:',
        excerpt: masked.slice(0, 240),
        options: shuffle([...distractors, phrase]),
        correctOption: phrase,
        sourceCitation: citation,
      };
    };

    const tryTranslationMatch = (): GeneratedQuizQuestion | null => {
      const arabic = h.arabicText?.trim();
      const correctEng = h.englishText?.trim().slice(0, 140);
      if (!arabic || !correctEng) return null;
      const distractors = shuffle(translations.filter((t) => t !== correctEng)).slice(0, 3);
      if (distractors.length === 0) return null;
      return {
        prompt: 'Select the matching translation for this Arabic hadith:',
        excerpt: arabic.slice(0, 200),
        options: shuffle([...distractors, correctEng]),
        correctOption: correctEng,
        sourceCitation: citation,
      };
    };

    const tryNarrator = (): GeneratedQuizQuestion | null => {
      const narrator = h.narrator?.trim();
      if (!narrator || narrators.length < 2) return null;
      const distractors = shuffle(narrators.filter((n) => n !== narrator)).slice(0, 3);
      return {
        prompt: 'Who narrated this hadith according to the installed record?',
        excerpt,
        options: shuffle([...distractors, narrator]),
        correctOption: narrator,
        sourceCitation: citation,
      };
    };

    const tryCollection = (): GeneratedQuizQuestion | null => {
      if (collections.length < 2) return null;
      const distractors = shuffle(collections.filter((c) => c !== h.collectionNameEnglish)).slice(0, 3);
      return {
        prompt: 'Which collection contains this hadith record?',
        excerpt,
        options: shuffle([...distractors, h.collectionNameEnglish]),
        correctOption: h.collectionNameEnglish,
        sourceCitation: citation,
      };
    };

    const tryReference = (): GeneratedQuizQuestion | null => {
      if (references.length < 2) return null;
      const correctRef = `${h.collectionNameEnglish} #${h.hadithNumber}`;
      const distractors = shuffle(references.filter((r) => r !== correctRef)).slice(0, 3);
      return {
        prompt: 'Match this hadith excerpt to its verified reference:',
        excerpt,
        options: shuffle([...distractors, correctRef]),
        correctOption: correctRef,
        sourceCitation: citation,
      };
    };

    const builders = [tryMissingPhrase, tryTranslationMatch, tryNarrator, tryCollection, tryReference];
    const primary = builders[idx % 5]();
    const chosen = primary ?? tryNarrator() ?? tryMissingPhrase() ?? tryCollection() ?? tryReference();
    if (chosen) questions.push(chosen);
  });

  return questions.slice(0, 10);
}
