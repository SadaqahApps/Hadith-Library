import React from 'react';
import { ChevronRight, Share2, Star } from 'lucide-react';
import {
  CollectionRecord,
  HadithWithContext,
  LibraryProgressStats,
  UserPreferencesRecord,
} from '../types/hadith';
import { stripArabicDiacritics } from '../utils/arabicNormalizer';
import { LibraryHeroEnvironment } from '../components/LibraryHeroEnvironment';
import { DuaFooterBanner, RosetteDivider, SectionHeadingWithRosette } from '../components/GeometricDecorations';
import {
  BookmarkDuotoneIcon,
  FolderDuotoneIcon,
  MemoriseMindIcon,
  MosqueWatermarkSvg,
  OpenBookDuotoneIcon,
  QuizRosetteIcon,
  StackedBooksIcon,
} from '../components/SadaqahIcons';

interface HomeScreenProps {
  searchQuery: string;
  onSearchQueryChange: (q: string) => void;
  onSearchSubmit: () => void;
  onAdvancedFilterClick: () => void;
  onSettingsClick: () => void;
  hadithOfTheDay: HadithWithContext | null;
  collections: CollectionRecord[];
  progressStats: LibraryProgressStats;
  preferences: UserPreferencesRecord;
  onReadHadithClick: (id: number) => void;
  onSeeAllCollectionsClick: () => void;
  onCollectionClick: (id: number) => void;
  onImportDatasetClick: () => void;
  onBookmarksClick: () => void;
  onFoldersClick: () => void;
  onMemoriseClick: () => void;
  onQuizClick: () => void;
  onProgressDetailClick: () => void;
  onShareToast: (msg: string) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  searchQuery,
  onSearchQueryChange,
  onSearchSubmit,
  onAdvancedFilterClick,
  onSettingsClick,
  hadithOfTheDay,
  collections,
  progressStats,
  preferences,
  onReadHadithClick,
  onSeeAllCollectionsClick,
  onCollectionClick,
  onImportDatasetClick,
  onBookmarksClick,
  onFoldersClick,
  onMemoriseClick,
  onQuizClick,
  onProgressDetailClick,
  onShareToast,
}) => {
  const arabicFontClass =
    preferences.arabicFontChoice === 'CLEAN_MODERN'
      ? 'font-arabic-modern'
      : preferences.arabicFontChoice === 'MANUSCRIPT'
      ? 'font-arabic-manuscript'
      : 'font-arabic-naskh';

  const handleShareHadith = async (h: HadithWithContext) => {
    const shareText = [
      h.arabicText,
      h.englishText,
      `${h.collectionNameEnglish} #${h.hadithNumber} · ${h.bookTitleEnglish}`,
    ]
      .filter(Boolean)
      .join('\n\n');

    if (navigator.share) {
      try {
        await navigator.share({ title: `${h.collectionNameEnglish} #${h.hadithNumber}`, text: shareText });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareText);
      onShareToast('Hadith copied to clipboard for sharing.');
    } catch {
      onShareToast('Unable to access clipboard in this browser.');
    }
  };

  return (
    <div className="min-h-screen pb-24 bg-[#F8F1E3] dark:bg-[#111914] transition-colors">
      <LibraryHeroEnvironment
        searchQuery={searchQuery}
        onSearchQueryChange={onSearchQueryChange}
        onSearchSubmit={onSearchSubmit}
        onAdvancedFilterClick={onAdvancedFilterClick}
        onSettingsClick={onSettingsClick}
      >
        {/* Hadith of the Day Parchment Card */}
        <div className="relative pt-3.5">
          <div className="relative rounded-2xl border border-[#D4B46A] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] px-5 sm:px-7 pt-7 pb-5 shadow-[0_8px_24px_rgba(20,30,22,0.08)] overflow-hidden">
            <MosqueWatermarkSvg className="pointer-events-none absolute -bottom-1 left-2 w-24 h-20 text-[#C8A24B]/12 dark:text-[#D9B45A]/10" />

            {hadithOfTheDay === null ? (
              <div className="relative z-10 text-center max-w-xl mx-auto">
                <h2 className="font-display-serif text-lg font-semibold text-[#1D261F] dark:text-[#F2EAD7]">
                  No Hadith Dataset Installed Yet
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#4B554C] dark:text-[#B7C2B6]">
                  To preserve authenticity, SadaqahApps does not display fabricated or placeholder hadiths. Import a verified offline collection dataset to begin studying.
                </p>
                <button
                  type="button"
                  onClick={onImportDatasetClick}
                  className="mt-4 w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#14422C] hover:bg-[#1E4D36] text-[#FFF9EF] text-sm font-semibold px-6 py-2.5 min-h-[44px] transition-colors cursor-pointer"
                >
                  <OpenBookDuotoneIcon size={18} primaryColor="#D9B45A" accentColor="#14422C" />
                  <span>Import Verified Dataset</span>
                </button>
              </div>
            ) : (
              <div className="relative z-10 text-center max-w-2xl mx-auto">
                {hadithOfTheDay.arabicText && (
                  <p
                    dir="rtl"
                    lang="ar"
                    className={`${arabicFontClass} text-[#181E19] dark:text-[#F2EAD7] leading-[1.85] line-clamp-4`}
                    style={{ fontSize: `${Math.min(Math.max(preferences.arabicFontSizeSp, 18), 26)}px` }}
                  >
                    {preferences.showArabicDiacritics
                      ? hadithOfTheDay.arabicText
                      : stripArabicDiacritics(hadithOfTheDay.arabicText)}
                  </p>
                )}

                {hadithOfTheDay.englishText && (
                  <p className="mt-2.5 font-display-serif text-[15px] leading-relaxed text-[#1D261F] dark:text-[#F2EAD7] line-clamp-4">
                    {hadithOfTheDay.englishText}
                  </p>
                )}

                <RosetteDivider className="my-3 max-w-xs mx-auto" />

                <p className="text-[13px] font-medium text-[#4D594E] dark:text-[#B7C2B6]">
                  <span>{hadithOfTheDay.collectionNameEnglish}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{hadithOfTheDay.bookTitleEnglish}</span>
                </p>

                {hadithOfTheDay.grading && (
                  <p className="mt-1 text-xs font-medium text-[#2B6A42] dark:text-[#98D1AE]">
                    {hadithOfTheDay.grading}
                    {hadithOfTheDay.gradingScholar ? ` (${hadithOfTheDay.gradingScholar})` : ''}
                  </p>
                )}

                <div className="mt-4 flex items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onReadHadithClick(hadithOfTheDay.id)}
                    className="flex-1 sm:flex-none sm:min-w-[230px] inline-flex items-center justify-center gap-2 rounded-full bg-[#14422C] hover:bg-[#1E4D36] text-[#FFF9EF] text-sm font-semibold px-6 h-11 transition-colors cursor-pointer"
                  >
                    <OpenBookDuotoneIcon size={18} primaryColor="#FFF9EF" accentColor="#14422C" />
                    <span>Read Hadith</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleShareHadith(hadithOfTheDay)}
                    aria-label="Share Hadith"
                    className="h-11 w-11 shrink-0 inline-flex items-center justify-center rounded-full border border-[#D4B46A] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#18241D] text-[#14422C] dark:text-[#D9B45A] hover:bg-[#F8F1E3] transition-colors cursor-pointer"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Centered Forest Green "Hadith of the Day" Badge */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 rounded-full bg-[#14422C] border border-[#D9B45A] px-4 py-1 shadow-sm">
            <Star className="w-3.5 h-3.5 fill-[#D9B45A] text-[#D9B45A]" />
            <span className="font-display-serif text-xs sm:text-[13px] font-semibold text-[#FFF9EF] whitespace-nowrap">
              Hadith of the Day
            </span>
          </div>
        </div>
      </LibraryHeroEnvironment>

      {/* Main Scrollable Home Sections */}
      <div className="mx-auto max-w-5xl px-4 sm:px-6 pt-4 space-y-6">
        {/* Explore Collections */}
        <section className="space-y-3">
          <SectionHeadingWithRosette
            title="Explore Collections"
            trailing={
              <button
                type="button"
                onClick={onSeeAllCollectionsClick}
                className="inline-flex items-center gap-1 text-sm font-medium text-[#1D261F] dark:text-[#F2EAD7] hover:text-[#14422C] dark:hover:text-[#D9B45A] min-h-[40px] px-1 cursor-pointer"
              >
                <span>See All</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            }
          />

          {collections.length === 0 ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-[#E6D9BE] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] p-4 shadow-[0_1px_6px_rgba(20,30,22,0.04)]">
              <div className="flex items-center gap-3">
                <StackedBooksIcon size={32} color="#14422C" className="shrink-0" />
                <div>
                  <h3 className="text-sm font-semibold text-[#1D261F] dark:text-[#F2EAD7]">
                    No collections imported
                  </h3>
                  <p className="text-xs text-[#4D594E] dark:text-[#B7C2B6]">
                    Import Bukhari, Muslim, or other verified JSON datasets for offline reading.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onImportDatasetClick}
                className="self-start sm:self-center rounded-lg border border-[#14422C] dark:border-[#D9B45A] px-4 py-2 text-xs font-semibold text-[#14422C] dark:text-[#D9B45A] hover:bg-[#14422C]/10 transition-colors min-h-[40px] cursor-pointer whitespace-nowrap"
              >
                Import Dataset
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {collections.map((col, idx) => {
                const isPrimary = idx % 2 === 0;
                return (
                  <button
                    key={col.id}
                    type="button"
                    onClick={() => onCollectionClick(col.id)}
                    className={`relative overflow-hidden rounded-xl p-3.5 text-left min-h-[96px] flex flex-col justify-between shadow-sm transition-transform active:scale-[0.99] cursor-pointer ${
                      isPrimary
                        ? 'bg-gradient-to-br from-[#14422C] to-[#1E4D36] text-[#FFF9EF]'
                        : 'bg-gradient-to-br from-[#2B5439] to-[#3A6848] text-[#FFF9EF]'
                    }`}
                  >
                    <MosqueWatermarkSvg className="pointer-events-none absolute -bottom-1 left-1 w-14 h-11 text-black/15" />
                    <div className="relative z-10 flex justify-center">
                      <OpenBookDuotoneIcon size={24} primaryColor="#D9B45A" accentColor="#14422C" />
                    </div>
                    <div className="relative z-10 flex items-end justify-between gap-1 mt-2">
                      <span className="font-display-serif text-sm font-semibold leading-tight line-clamp-2">
                        {col.nameEnglish}
                      </span>
                      <ChevronRight className="w-4 h-4 shrink-0 opacity-85" />
                    </div>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={onSeeAllCollectionsClick}
                className="rounded-xl border border-[#E6D9BE] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#18241D] p-3.5 text-left min-h-[96px] flex flex-col justify-between shadow-[0_1px_6px_rgba(20,30,22,0.04)] hover:border-[#C8A24B] transition-colors cursor-pointer"
              >
                <div className="flex justify-center">
                  <StackedBooksIcon size={26} color="#14422C" />
                </div>
                <div className="flex items-end justify-between gap-1 mt-2">
                  <span className="font-display-serif text-sm font-semibold text-[#1D261F] dark:text-[#F2EAD7] leading-tight">
                    Other Collections
                  </span>
                  <ChevronRight className="w-4 h-4 shrink-0 text-[#4D594E] dark:text-[#B7C2B6]" />
                </div>
              </button>
            </div>
          )}
        </section>

        {/* Your Study Tools (4 clean warm ivory cards with forest green & antique gold accents) */}
        <section className="space-y-3">
          <SectionHeadingWithRosette title="Your Study Tools" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <StudyToolTile
              title="Bookmarks & Notes"
              bgClass="bg-[#FFF9EF] dark:bg-[#1F2E25]"
              onClick={onBookmarksClick}
              icon={<BookmarkDuotoneIcon size={26} color="#14422C" />}
            />
            <StudyToolTile
              title="Study Folders"
              bgClass="bg-[#FFF9EF] dark:bg-[#18241D]"
              onClick={onFoldersClick}
              icon={<FolderDuotoneIcon size={26} color="#14422C" />}
            />
            <StudyToolTile
              title="Memorise (Hide Words)"
              bgClass="bg-[#FFF9EF] dark:bg-[#1F2E25]"
              onClick={onMemoriseClick}
              icon={<MemoriseMindIcon size={26} color="#14422C" />}
            />
            <StudyToolTile
              title="Knowledge Quiz"
              bgClass="bg-[#FFF9EF] dark:bg-[#18241D]"
              onClick={onQuizClick}
              icon={<QuizRosetteIcon size={26} color="#14422C" />}
            />
          </div>
        </section>

        {/* Learning Progress (live IndexedDB counts) */}
        <section
          onClick={onProgressDetailClick}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') onProgressDetailClick();
          }}
          className="rounded-2xl border border-[#E6D9BE] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] p-4 space-y-3 cursor-pointer hover:border-[#C8A24B] shadow-[0_1px_6px_rgba(20,30,22,0.04)] transition-colors"
        >
          <SectionHeadingWithRosette
            title="Learning Progress"
            trailing={<ChevronRight className="w-5 h-5 text-[#4D594E] dark:text-[#B7C2B6]" />}
          />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <StatCell label="Hadith Installed" value={progressStats.totalHadithsInstalled} />
            <StatCell label="Bookmarks" value={progressStats.bookmarksCount} />
            <StatCell label="Study Folders" value={progressStats.foldersCount} />
            <StatCell label="Memorised" value={progressStats.memorisedHadithsCount} />
          </div>
        </section>

        <DuaFooterBanner />
      </div>
    </div>
  );
};

const StudyToolTile: React.FC<{
  title: string;
  bgClass: string;
  onClick: () => void;
  icon: React.ReactNode;
}> = ({ title, bgClass, onClick, icon }) => (
  <button
    type="button"
    onClick={onClick}
    className={`${bgClass} rounded-xl border border-[#E6D9BE] dark:border-[#33493B] p-3.5 min-h-[96px] flex flex-col items-center justify-between gap-2 text-center shadow-[0_1px_6px_rgba(20,30,22,0.04)] hover:border-[#C8A24B] transition-colors cursor-pointer`}
  >
    <div>{icon}</div>
    <span className="text-xs font-medium text-[#1D261F] dark:text-[#F2EAD7] leading-snug">
      {title}
    </span>
  </button>
);

const StatCell: React.FC<{ label: string; value: number }> = ({ label, value }) => (
  <div className="rounded-lg border border-[#E6D9BE] dark:border-[#33493B] bg-[#F8F1E3] dark:bg-[#18241D] py-2.5 px-2 text-center">
    <div className="font-display-serif text-lg font-bold tabular-nums text-[#14422C] dark:text-[#D9B45A]">
      {value}
    </div>
    <div className="text-[11px] text-[#4D594E] dark:text-[#B7C2B6] truncate">{label}</div>
  </div>
);
