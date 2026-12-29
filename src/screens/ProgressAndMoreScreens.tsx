import React, { useEffect, useState } from 'react';
import { ChevronRight, Info, Search, Settings } from 'lucide-react';
import { LibraryProgressStats, QuizAttemptRecord } from '../types/hadith';
import * as db from '../db/hadithDb';
import { SectionHeadingWithRosette } from '../components/GeometricDecorations';
import {
  BookmarkDuotoneIcon,
  MemoriseMindIcon,
  QuizRosetteIcon,
  StackedBooksIcon,
} from '../components/SadaqahIcons';

export const ProgressScreen: React.FC<{
  stats: LibraryProgressStats;
}> = ({ stats }) => {
  const [recentQuizzes, setRecentQuizzes] = useState<QuizAttemptRecord[]>([]);

  useEffect(() => {
    db.getRecentQuizAttempts().then(setRecentQuizzes);
  }, [stats.quizzesTakenCount]);

  return (
    <div className="min-h-screen pb-24 bg-[#F8F1E3] dark:bg-[#111914]">
      <header className="sticky top-0 z-30 bg-[#14422C] text-[#FFF9EF] shadow-sm">
        <div className="mx-auto max-w-5xl px-4 h-14 flex items-center">
          <h1 className="font-display-serif text-lg font-semibold">Learning Progress</h1>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-4 space-y-5">
        <div className="rounded-2xl border border-[#D4B46A] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] p-5 space-y-3">
          <SectionHeadingWithRosette title="Library & Study Summary" />
          <div className="divide-y divide-[#E6D9BE]/70 dark:divide-[#33493B]">
            <MetricRow label="Collections Installed" value={String(stats.totalCollectionsInstalled)} />
            <MetricRow label="Total Hadiths Available" value={String(stats.totalHadithsInstalled)} />
            <MetricRow label="Saved Bookmarks" value={String(stats.bookmarksCount)} />
            <MetricRow label="Personal Notes" value={String(stats.notesCount)} />
            <MetricRow label="Study Folders" value={String(stats.foldersCount)} />
            <MetricRow label="Hadiths Practised in Memorisation" value={String(stats.memorisedHadithsCount)} />
            <MetricRow label="Hadiths Marked Mastered" value={String(stats.masteredHadithsCount)} />
            <MetricRow label="Knowledge Quizzes Completed" value={String(stats.quizzesTakenCount)} />
            <MetricRow
              label="Average Quiz Accuracy"
              value={
                stats.quizzesTakenCount === 0
                  ? 'No quizzes yet'
                  : `${stats.averageQuizAccuracyPercent}%`
              }
            />
          </div>
        </div>

        <div className="space-y-3">
          <SectionHeadingWithRosette title="Recent Quiz History" />
          {recentQuizzes.length === 0 ? (
            <div className="rounded-xl border border-[#E6D9BE] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] p-4 text-sm text-[#4B554C] dark:text-[#B7C2B6]">
              You have not completed any Knowledge Quizzes yet. Start a quiz from Study Tools to track your retention.
            </div>
          ) : (
            <div className="space-y-2.5">
              {recentQuizzes.map((attempt) => {
                const pct =
                  attempt.totalQuestions > 0
                    ? Math.round((attempt.correctAnswers * 100) / attempt.totalQuestions)
                    : 0;
                return (
                  <div
                    key={attempt.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#E6D9BE] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] p-4"
                  >
                    <div>
                      <div className="font-semibold text-sm text-[#1D261F] dark:text-[#F2EAD7]">
                        {attempt.scopeTitle}
                      </div>
                      <div className="text-xs text-[#4B554C] dark:text-[#B7C2B6]">
                        {attempt.correctAnswers} of {attempt.totalQuestions} correct
                      </div>
                    </div>
                    <div className="font-display-serif text-base font-bold tabular-nums text-[#14422C] dark:text-[#D9B45A]">
                      {pct}%
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const MetricRow: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="flex items-center justify-between gap-4 py-2.5">
    <span className="text-sm text-[#4B554C] dark:text-[#B7C2B6]">{label}</span>
    <span className="text-sm font-semibold tabular-nums text-[#1D261F] dark:text-[#F2EAD7]">
      {value}
    </span>
  </div>
);

interface MoreScreenProps {
  onBookmarksClick: () => void;
  onMemoriseClick: () => void;
  onQuizClick: () => void;
  onAdvancedSearchClick: () => void;
  onCollectionsClick: () => void;
  onSettingsClick: () => void;
  onAboutClick: () => void;
}

export const MoreScreen: React.FC<MoreScreenProps> = ({
  onBookmarksClick,
  onMemoriseClick,
  onQuizClick,
  onAdvancedSearchClick,
  onCollectionsClick,
  onSettingsClick,
  onAboutClick,
}) => {
  return (
    <div className="min-h-screen pb-24 bg-[#F8F1E3] dark:bg-[#111914]">
      <header className="sticky top-0 z-30 bg-[#14422C] text-[#FFF9EF] shadow-sm">
        <div className="mx-auto max-w-5xl px-4 h-14 flex items-center">
          <h1 className="font-display-serif text-lg font-semibold">More & Study Tools</h1>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-4 space-y-4">
        <div className="rounded-2xl border border-[#E6D9BE] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] divide-y divide-[#E6D9BE] dark:divide-[#33493B] overflow-hidden">
          <MoreMenuRow
            title="Bookmarks & Notes"
            subtitle="Access saved hadith and reflections offline"
            onClick={onBookmarksClick}
            icon={<BookmarkDuotoneIcon size={22} color="#14422C" />}
          />
          <MoreMenuRow
            title="Memorisation Studio"
            subtitle="Hide words, first-letter cues & repeat practice"
            onClick={onMemoriseClick}
            icon={<MemoriseMindIcon size={22} color="#14422C" />}
          />
          <MoreMenuRow
            title="Knowledge Quiz"
            subtitle="Test recall strictly against installed records"
            onClick={onQuizClick}
            icon={<QuizRosetteIcon size={22} color="#14422C" />}
          />
          <MoreMenuRow
            title="Advanced Search"
            subtitle="Filter by Arabic, English, narrator, book & topic"
            onClick={onAdvancedSearchClick}
            icon={<Search className="w-5 h-5 text-[#14422C] dark:text-[#D9B45A]" />}
          />
          <MoreMenuRow
            title="Offline Collections & Datasets"
            subtitle="Manage installed datasets and provenance"
            onClick={onCollectionsClick}
            icon={<StackedBooksIcon size={22} color="#14422C" />}
          />
        </div>

        <div className="rounded-2xl border border-[#E6D9BE] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] divide-y divide-[#E6D9BE] dark:divide-[#33493B] overflow-hidden">
          <MoreMenuRow
            title="Reading & App Settings"
            subtitle="Fonts, diacritics, theme & layout preferences"
            onClick={onSettingsClick}
            icon={<Settings className="w-5 h-5 text-[#14422C] dark:text-[#D9B45A]" />}
          />
          <MoreMenuRow
            title="About SadaqahApps"
            subtitle="Authenticity policy & dataset licenses"
            onClick={onAboutClick}
            icon={<Info className="w-5 h-5 text-[#14422C] dark:text-[#D9B45A]" />}
          />
        </div>
      </div>
    </div>
  );
};

const MoreMenuRow: React.FC<{
  title: string;
  subtitle: string;
  onClick: () => void;
  icon: React.ReactNode;
}> = ({ title, subtitle, onClick, icon }) => (
  <button
    type="button"
    onClick={onClick}
    className="w-full flex items-center gap-3.5 px-4 py-3.5 text-left hover:bg-[#F8F1E3]/60 dark:hover:bg-[#18241D]/60 transition-colors cursor-pointer"
  >
    <span className="shrink-0 flex items-center justify-center w-6">{icon}</span>
    <span className="flex-1 min-w-0">
      <span className="block text-sm font-semibold text-[#1D261F] dark:text-[#F2EAD7]">{title}</span>
      <span className="block text-xs text-[#4B554C] dark:text-[#B7C2B6]">{subtitle}</span>
    </span>
    <ChevronRight className="w-5 h-5 text-[#4B554C] dark:text-[#B7C2B6] shrink-0" />
  </button>
);
