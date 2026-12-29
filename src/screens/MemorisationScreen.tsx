import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import {
  HadithWithContext,
  MemorisationProgressRecord,
  UserPreferencesRecord,
} from '../types/hadith';
import * as db from '../db/hadithDb';
import { stripArabicDiacritics } from '../utils/arabicNormalizer';

type MemoriseLanguageMode = 'ARABIC' | 'ENGLISH' | 'BOTH';
type MemoriseMaskMode = 'HIDE_WORDS' | 'FIRST_LETTER' | 'HIDE_SECTIONS' | 'HIDE_ALL';

const LANGUAGE_MODES: Array<{ id: MemoriseLanguageMode; label: string }> = [
  { id: 'ARABIC', label: 'Arabic Only' },
  { id: 'ENGLISH', label: 'Translation Only' },
  { id: 'BOTH', label: 'Arabic & Translation' },
];

const MASK_MODES: Array<{ id: MemoriseMaskMode; label: string }> = [
  { id: 'HIDE_WORDS', label: 'Hide Words' },
  { id: 'FIRST_LETTER', label: 'First-Letter Cue' },
  { id: 'HIDE_SECTIONS', label: 'Hide Selected Sections' },
  { id: 'HIDE_ALL', label: 'Hide Entire Text' },
];

interface MemorisationScreenProps {
  initialHadithId: number | null;
  preferences: UserPreferencesRecord;
  onBackClick: () => void;
  onPickFromBookmarksClick: () => void;
  onRefreshLibrary: () => Promise<void>;
}

export const MemorisationScreen: React.FC<MemorisationScreenProps> = ({
  initialHadithId,
  preferences,
  onBackClick,
  onPickFromBookmarksClick,
  onRefreshLibrary,
}) => {
  const [activeHadithId, setActiveHadithId] = useState<number | null>(initialHadithId);
  const [hadith, setHadith] = useState<HadithWithContext | null>(null);
  const [savedProgress, setSavedProgress] = useState<MemorisationProgressRecord | null>(null);
  const [bookmarks, setBookmarks] = useState<HadithWithContext[]>([]);
  const [showSwitchModal, setShowSwitchModal] = useState(false);

  const [languageMode, setLanguageMode] = useState<MemoriseLanguageMode>('BOTH');
  const [maskMode, setMaskMode] = useState<MemoriseMaskMode>('HIDE_WORDS');
  const [difficulty, setDifficulty] = useState<number>(0.4);
  const [sessionReps, setSessionReps] = useState<number>(0);
  const [revealedKeys, setRevealedKeys] = useState<Record<string, boolean>>({});
  const [hiddenSections, setHiddenSections] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const bms = await db.getBookmarkedHadiths();
      if (cancelled) return;
      setBookmarks(bms);
      if (activeHadithId === null) {
        const fallback = bms[0] ?? (await db.getHadithOfTheDay());
        if (!cancelled && fallback) {
          setActiveHadithId(fallback.id);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [activeHadithId]);

  useEffect(() => {
    if (activeHadithId === null) {
      setHadith(null);
      setSavedProgress(null);
      return;
    }
    let cancelled = false;
    (async () => {
      const [h, prog] = await Promise.all([
        db.getHadithById(activeHadithId),
        db.getMemorisationProgress(activeHadithId),
      ]);
      if (cancelled) return;
      setHadith(h);
      setSavedProgress(prog);
    })();
    return () => {
      cancelled = true;
    };
  }, [activeHadithId]);

  useEffect(() => {
    setRevealedKeys({});
    setHiddenSections({});
  }, [activeHadithId, maskMode, difficulty]);

  const arabicFontClass =
    preferences.arabicFontChoice === 'CLEAN_MODERN'
      ? 'font-arabic-modern'
      : preferences.arabicFontChoice === 'MANUSCRIPT'
      ? 'font-arabic-manuscript'
      : 'font-arabic-naskh';

  const totalReps = (savedProgress?.repetitionsCompleted ?? 0) + sessionReps;

  const handleRepeatReview = async () => {
    if (!hadith) return;
    setRevealedKeys({});
    setHiddenSections({});
    setSessionReps((r) => r + 1);
    const updated: MemorisationProgressRecord = {
      hadithId: hadith.id,
      studyLanguageMode: languageMode,
      difficultyPercent: Math.round(difficulty * 100),
      repetitionsCompleted: (savedProgress?.repetitionsCompleted ?? 0) + 1,
      isMastered: savedProgress?.isMastered ?? false,
      lastPractisedEpochMs: Date.now(),
    };
    await db.saveMemorisationProgress(updated);
    setSavedProgress(updated);
    await onRefreshLibrary();
  };

  const handleToggleMastered = async () => {
    if (!hadith) return;
    const nextMastered = !(savedProgress?.isMastered ?? false);
    const updated: MemorisationProgressRecord = {
      hadithId: hadith.id,
      studyLanguageMode: languageMode,
      difficultyPercent: Math.round(difficulty * 100),
      repetitionsCompleted: Math.max(savedProgress?.repetitionsCompleted ?? 0, 1),
      isMastered: nextMastered,
      lastPractisedEpochMs: Date.now(),
    };
    await db.saveMemorisationProgress(updated);
    setSavedProgress(updated);
    await onRefreshLibrary();
  };

  const arabicDisplayText = useMemo(() => {
    if (!hadith?.arabicText) return null;
    return preferences.showArabicDiacritics
      ? hadith.arabicText
      : stripArabicDiacritics(hadith.arabicText);
  }, [hadith?.arabicText, preferences.showArabicDiacritics]);

  return (
    <div className="min-h-screen bg-[#F8F1E3] dark:bg-[#111914] pb-12">
      <header className="sticky top-0 z-30 bg-[#14422C] text-[#FFF9EF] shadow-sm">
        <div className="mx-auto max-w-5xl px-4 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBackClick}
              aria-label="Back"
              className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-full hover:bg-white/10 cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="font-display-serif text-lg font-semibold truncate">
              Memorisation Studio
            </h1>
          </div>

          {bookmarks.length > 0 && (
            <button
              type="button"
              onClick={() => setShowSwitchModal(true)}
              className="rounded-lg px-3 py-1.5 text-xs font-semibold text-[#D9B45A] hover:bg-white/10 min-h-[38px] cursor-pointer"
            >
              Switch
            </button>
          )}
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-4 space-y-4">
        {!hadith ? (
          <div className="rounded-2xl border border-[#D4B46A] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] p-6 space-y-3 max-w-xl mx-auto">
            <h2 className="font-display-serif text-lg font-semibold text-[#1D261F] dark:text-[#F2EAD7]">
              Select a Hadith to Memorise
            </h2>
            <p className="text-sm text-[#4B554C] dark:text-[#B7C2B6]">
              Open any hadith from a collection or bookmark and tap Memorise, or import a verified dataset first.
            </p>
            <button
              type="button"
              onClick={onPickFromBookmarksClick}
              className="rounded-lg border border-[#14422C] dark:border-[#D9B45A] px-4 py-2 text-xs font-semibold text-[#14422C] dark:text-[#D9B45A] min-h-[40px] cursor-pointer"
            >
              View Bookmarks
            </button>
          </div>
        ) : (
          <>
            <p className="text-xs sm:text-sm font-semibold text-[#14422C] dark:text-[#D9B45A]">
              {hadith.collectionNameEnglish} #{hadith.hadithNumber} · {hadith.bookTitleEnglish}
            </p>

            {/* Practice & Concealment Controls */}
            <div className="rounded-2xl border border-[#E6D9BE] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] p-4 space-y-3.5">
              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-[#1D261F] dark:text-[#F2EAD7]">Practice Mode</div>
                <div className="flex flex-wrap gap-1.5">
                  {LANGUAGE_MODES.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setLanguageMode(m.id)}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium border cursor-pointer ${
                        languageMode === m.id
                          ? 'bg-[#14422C] text-[#FFF9EF] border-[#14422C]'
                          : 'bg-[#F8F1E3] dark:bg-[#18241D] text-[#1D261F] dark:text-[#F2EAD7] border-[#E6D9BE] dark:border-[#33493B]'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-[#1D261F] dark:text-[#F2EAD7]">
                  Concealment Method
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {MASK_MODES.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMaskMode(m.id)}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium border cursor-pointer ${
                        maskMode === m.id
                          ? 'bg-[#14422C] text-[#FFF9EF] border-[#14422C]'
                          : 'bg-[#F8F1E3] dark:bg-[#18241D] text-[#1D261F] dark:text-[#F2EAD7] border-[#E6D9BE] dark:border-[#33493B]'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {maskMode === 'HIDE_WORDS' && (
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs text-[#4B554C] dark:text-[#B7C2B6]">
                    <span>Difficulty (Hidden Words)</span>
                    <span className="font-semibold tabular-nums text-[#14422C] dark:text-[#D9B45A]">
                      {Math.round(difficulty * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.15}
                    max={0.9}
                    step={0.05}
                    value={difficulty}
                    onChange={(e) => setDifficulty(Number(e.target.value))}
                    className="w-full accent-[#14422C]"
                  />
                </div>
              )}
            </div>

            {/* Arabic Practice Card */}
            {(languageMode === 'ARABIC' || languageMode === 'BOTH') && arabicDisplayText && (
              maskMode === 'HIDE_SECTIONS' ? (
                <SectionToggleCard
                  heading="Arabic Sections (Tap any section to hide or reveal)"
                  sourceText={arabicDisplayText}
                  isRtl={true}
                  fontClass={arabicFontClass}
                  keyPrefix="sec_ar"
                  hiddenSections={hiddenSections}
                  onToggle={(key) =>
                    setHiddenSections((prev) => ({ ...prev, [key]: !prev[key] }))
                  }
                />
              ) : (
                <MemorisableTextCard
                  heading="Arabic Text (Tap hidden tokens to reveal)"
                  sourceText={arabicDisplayText}
                  isRtl={true}
                  fontClass={arabicFontClass}
                  maskMode={maskMode}
                  difficulty={difficulty}
                  keyPrefix="ar"
                  revealedMap={revealedKeys}
                  onRevealToken={(key) =>
                    setRevealedKeys((prev) => ({ ...prev, [key]: true }))
                  }
                  onRevealAll={(count) => {
                    const next: Record<string, boolean> = { ...revealedKeys };
                    for (let i = 0; i < count; i++) next[`ar_${i}`] = true;
                    setRevealedKeys(next);
                  }}
                />
              )
            )}

            {/* English Practice Card */}
            {(languageMode === 'ENGLISH' || languageMode === 'BOTH') && hadith.englishText && (
              maskMode === 'HIDE_SECTIONS' ? (
                <SectionToggleCard
                  heading="Translation Sections (Tap any section to hide or reveal)"
                  sourceText={hadith.englishText}
                  isRtl={false}
                  fontClass="font-display-serif"
                  keyPrefix="sec_en"
                  hiddenSections={hiddenSections}
                  onToggle={(key) =>
                    setHiddenSections((prev) => ({ ...prev, [key]: !prev[key] }))
                  }
                />
              ) : (
                <MemorisableTextCard
                  heading="English Translation (Tap hidden tokens to reveal)"
                  sourceText={hadith.englishText}
                  isRtl={false}
                  fontClass="font-display-serif"
                  maskMode={maskMode}
                  difficulty={difficulty}
                  keyPrefix="en"
                  revealedMap={revealedKeys}
                  onRevealToken={(key) =>
                    setRevealedKeys((prev) => ({ ...prev, [key]: true }))
                  }
                  onRevealAll={(count) => {
                    const next: Record<string, boolean> = { ...revealedKeys };
                    for (let i = 0; i < count; i++) next[`en_${i}`] = true;
                    setRevealedKeys(next);
                  }}
                />
              )
            )}

            {/* Repeat & Mastery Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={handleRepeatReview}
                className="rounded-xl border border-[#14422C] dark:border-[#D9B45A] bg-[#FFF9EF] dark:bg-[#1F2E25] py-3 px-4 text-sm font-semibold text-[#14422C] dark:text-[#D9B45A] hover:bg-[#14422C]/10 min-h-[44px] tabular-nums cursor-pointer"
              >
                Repeat Review ({totalReps})
              </button>

              <button
                type="button"
                onClick={handleToggleMastered}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#14422C] hover:bg-[#1E4D36] text-[#FFF9EF] py-3 px-4 text-sm font-semibold min-h-[44px] cursor-pointer"
              >
                {savedProgress?.isMastered && <Check className="w-4 h-4 text-[#D9B45A]" />}
                <span>{savedProgress?.isMastered ? 'Mastered' : 'Mark Mastered'}</span>
              </button>
            </div>
          </>
        )}
      </div>

      {showSwitchModal && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#D4B46A] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] p-5 space-y-3 shadow-xl">
            <h2 className="font-display-serif text-lg font-semibold text-[#1D261F] dark:text-[#F2EAD7]">
              Switch Memorisation Hadith
            </h2>
            <div className="max-h-64 overflow-y-auto space-y-1.5">
              {bookmarks.map((bm) => (
                <button
                  key={bm.id}
                  type="button"
                  onClick={() => {
                    setActiveHadithId(bm.id);
                    setSessionReps(0);
                    setShowSwitchModal(false);
                  }}
                  className="w-full text-left rounded-lg border border-[#E6D9BE] dark:border-[#33493B] bg-[#F8F1E3] dark:bg-[#18241D] px-3 py-2.5 text-sm text-[#1D261F] dark:text-[#F2EAD7] hover:border-[#C8A24B] cursor-pointer"
                >
                  <div className="font-semibold text-[#14422C] dark:text-[#D9B45A]">
                    {bm.collectionNameEnglish} #{bm.hadithNumber}
                  </div>
                  {bm.englishText && (
                    <div className="text-xs text-[#4B554C] dark:text-[#B7C2B6] truncate">
                      {bm.englishText}
                    </div>
                  )}
                </button>
              ))}
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowSwitchModal(false)}
                className="rounded-lg bg-[#14422C] text-[#FFF9EF] px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const SectionToggleCard: React.FC<{
  heading: string;
  sourceText: string;
  isRtl: boolean;
  fontClass: string;
  keyPrefix: string;
  hiddenSections: Record<string, boolean>;
  onToggle: (key: string) => void;
}> = ({ heading, sourceText, isRtl, fontClass, keyPrefix, hiddenSections, onToggle }) => {
  const clauses = useMemo(() => {
    const split = sourceText.split(/(?<=[.!؟،,;:])\s+/).filter((s) => s.trim().length > 0);
    if (split.length >= 2) return split;
    const words = sourceText.split(/\s+/).filter(Boolean);
    const chunkSize = Math.max(4, Math.floor(words.length / 3));
    const chunks: string[] = [];
    for (let i = 0; i < words.length; i += chunkSize) {
      chunks.push(words.slice(i, i + chunkSize).join(' '));
    }
    return chunks;
  }, [sourceText]);

  return (
    <div className="rounded-2xl border border-[#D4B46A] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] p-4 space-y-3">
      <div className="text-xs text-[#4B554C] dark:text-[#B7C2B6]">{heading}</div>
      <div dir={isRtl ? 'rtl' : 'ltr'} className="space-y-2">
        {clauses.map((clause, idx) => {
          const key = `${keyPrefix}_${idx}`;
          const isHidden = Boolean(hiddenSections[key]);
          return (
            <button
              key={key}
              type="button"
              onClick={() => onToggle(key)}
              className={`w-full text-start rounded-xl border p-3 transition-colors cursor-pointer ${
                isHidden
                  ? 'bg-[#F1F6F1] dark:bg-[#18241D] border-[#14422C] dark:border-[#D9B45A] text-[#14422C] dark:text-[#D9B45A]'
                  : 'bg-[#F8F1E3] dark:bg-[#18241D] border-[#E6D9BE] dark:border-[#33493B] text-[#1D261F] dark:text-[#F2EAD7]'
              }`}
            >
              <span
                className={`${fontClass} ${
                  isHidden
                    ? 'text-sm font-sans font-medium'
                    : isRtl
                    ? 'text-lg leading-relaxed'
                    : 'text-[15px] leading-relaxed'
                }`}
              >
                {isHidden ? `Section ${idx + 1} hidden — tap to reveal` : clause}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

const MemorisableTextCard: React.FC<{
  heading: string;
  sourceText: string;
  isRtl: boolean;
  fontClass: string;
  maskMode: MemoriseMaskMode;
  difficulty: number;
  keyPrefix: string;
  revealedMap: Record<string, boolean>;
  onRevealToken: (key: string) => void;
  onRevealAll: (count: number) => void;
}> = ({
  heading,
  sourceText,
  isRtl,
  fontClass,
  maskMode,
  difficulty,
  keyPrefix,
  revealedMap,
  onRevealToken,
  onRevealAll,
}) => {
  const words = useMemo(() => sourceText.split(/\s+/).filter(Boolean), [sourceText]);

  return (
    <div className="rounded-2xl border border-[#D4B46A] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-[#4B554C] dark:text-[#B7C2B6]">{heading}</span>
        <button
          type="button"
          onClick={() => onRevealAll(words.length)}
          className="text-xs font-semibold text-[#14422C] dark:text-[#D9B45A] hover:underline cursor-pointer whitespace-nowrap"
        >
          Reveal All
        </button>
      </div>

      <div dir={isRtl ? 'rtl' : 'ltr'} className="flex flex-wrap gap-1.5 leading-relaxed">
        {words.map((word, index) => {
          const tokenKey = `${keyPrefix}_${index}`;
          const isManuallyRevealed = Boolean(revealedMap[tokenKey]);

          let baseMask = false;
          if (maskMode === 'HIDE_ALL' || maskMode === 'FIRST_LETTER') {
            baseMask = true;
          } else if (maskMode === 'HIDE_WORDS') {
            const step = ((index * 37 + 13) % 100) / 100;
            baseMask = step < difficulty;
          }

          const shouldMask = baseMask && !isManuallyRevealed;
          const rendered = !shouldMask
            ? word
            : maskMode === 'FIRST_LETTER' && word.length > 0
            ? `${Array.from(word)[0]}•••`
            : '•••••';

          if (!shouldMask) {
            return (
              <span
                key={tokenKey}
                className={`${fontClass} ${
                  isRtl ? 'text-xl' : 'text-[15.5px]'
                } text-[#1D261F] dark:text-[#F2EAD7] px-0.5 py-0.5`}
              >
                {rendered}
              </span>
            );
          }

          return (
            <button
              key={tokenKey}
              type="button"
              onClick={() => onRevealToken(tokenKey)}
              className={`${fontClass} ${
                isRtl ? 'text-xl' : 'text-[15.5px]'
              } rounded-md border border-[#14422C]/40 dark:border-[#D9B45A]/50 bg-[#F1F6F1] dark:bg-[#18241D] text-[#14422C] dark:text-[#D9B45A] px-2 py-0.5 cursor-pointer hover:border-[#14422C]`}
            >
              {rendered}
            </button>
          );
        })}
      </div>
    </div>
  );
};
