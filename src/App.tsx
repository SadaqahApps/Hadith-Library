/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useState } from 'react';
import {
  CollectionRecord,
  DEFAULT_PREFERENCES,
  HadithWithContext,
  LibraryProgressStats,
  UserPreferencesRecord,
} from './types/hadith';
import * as db from './db/hadithDb';
import { BottomNavBar, TopLevelTab } from './components/BottomNavBar';
import { HomeScreen } from './screens/HomeScreen';
import {
  BookChaptersScreen,
  CollectionDetailScreen,
  CollectionsScreen,
} from './screens/CollectionsScreen';
import { SearchScreen } from './screens/SearchScreen';
import { HadithDetailScreen } from './screens/HadithDetailScreen';
import { BookmarksAndNotesScreen } from './screens/BookmarksAndNotesScreen';
import { FoldersScreen } from './screens/FoldersScreen';
import { MemorisationScreen } from './screens/MemorisationScreen';
import { QuizScreen } from './screens/QuizScreen';
import { MoreScreen, ProgressScreen } from './screens/ProgressAndMoreScreens';
import { AboutScreen, SettingsScreen } from './screens/SettingsAndAboutScreens';

type Route =
  | { name: 'HOME' }
  | { name: 'COLLECTIONS' }
  | { name: 'FOLDERS' }
  | { name: 'PROGRESS' }
  | { name: 'MORE' }
  | { name: 'SEARCH'; query: string; advanced: boolean }
  | { name: 'COLLECTION_DETAIL'; collectionId: number }
  | { name: 'BOOK_CHAPTERS'; bookId: number }
  | { name: 'HADITH_DETAIL'; hadithId: number }
  | { name: 'BOOKMARKS' }
  | { name: 'MEMORISE'; hadithId: number | null }
  | { name: 'QUIZ' }
  | { name: 'SETTINGS' }
  | { name: 'ABOUT' };

const EMPTY_STATS: LibraryProgressStats = {
  totalHadithsInstalled: 0,
  totalCollectionsInstalled: 0,
  bookmarksCount: 0,
  notesCount: 0,
  foldersCount: 0,
  memorisedHadithsCount: 0,
  masteredHadithsCount: 0,
  quizzesTakenCount: 0,
  averageQuizAccuracyPercent: 0,
};

function isTopLevelRoute(route: Route): route is { name: TopLevelTab } {
  return (
    route.name === 'HOME' ||
    route.name === 'COLLECTIONS' ||
    route.name === 'FOLDERS' ||
    route.name === 'PROGRESS' ||
    route.name === 'MORE'
  );
}

export default function App() {
  const [stack, setStack] = useState<Route[]>([{ name: 'HOME' }]);
  const currentRoute = stack[stack.length - 1];

  const [homeSearchQuery, setHomeSearchQuery] = useState('');
  const [collections, setCollections] = useState<CollectionRecord[]>([]);
  const [progressStats, setProgressStats] = useState<LibraryProgressStats>(EMPTY_STATS);
  const [hadithOfTheDay, setHadithOfTheDay] = useState<HadithWithContext | null>(null);
  const [preferences, setPreferences] = useState<UserPreferencesRecord>(DEFAULT_PREFERENCES);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 3000);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const refreshLibrary = useCallback(async () => {
    const [cols, stats, daily, prefs] = await Promise.all([
      db.getAllCollections(),
      db.getLibraryProgressStats(),
      db.getHadithOfTheDay(),
      db.getPreferences(),
    ]);
    setCollections(cols);
    setProgressStats(stats);
    setHadithOfTheDay(daily);
    setPreferences(prefs);
  }, []);

  useEffect(() => {
    void refreshLibrary();
  }, [refreshLibrary]);

  // Apply light / dark / system appearance cleanly via .dark root class
  useEffect(() => {
    const applyTheme = () => {
      const prefersDark =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-color-scheme: dark)').matches;
      const shouldUseDark =
        preferences.themePreference === 'DARK' ||
        (preferences.themePreference === 'SYSTEM' && prefersDark);
      document.documentElement.classList.toggle('dark', shouldUseDark);
    };

    applyTheme();
    if (preferences.themePreference !== 'SYSTEM') return;

    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const listener = () => applyTheme();
    mq.addEventListener('change', listener);
    return () => mq.removeEventListener('change', listener);
  }, [preferences.themePreference]);

  const handleUpdatePreferences = async (next: UserPreferencesRecord) => {
    setPreferences(next);
    await db.savePreferences(next);
  };

  const navigate = (route: Route) => {
    setStack((prev) => [...prev, route]);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const popBack = () => {
    setStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const selectTopTab = (tab: TopLevelTab) => {
    setStack([{ name: tab }]);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const showBottomBar = isTopLevelRoute(currentRoute);

  return (
    <div className="min-h-screen bg-[#F8F1E3] dark:bg-[#111914] text-[#1D261F] dark:text-[#F2EAD7]">
      {currentRoute.name === 'HOME' && (
        <HomeScreen
          searchQuery={homeSearchQuery}
          onSearchQueryChange={setHomeSearchQuery}
          onSearchSubmit={() =>
            navigate({ name: 'SEARCH', query: homeSearchQuery, advanced: false })
          }
          onAdvancedFilterClick={() =>
            navigate({ name: 'SEARCH', query: homeSearchQuery, advanced: true })
          }
          onSettingsClick={() => navigate({ name: 'SETTINGS' })}
          hadithOfTheDay={hadithOfTheDay}
          collections={collections}
          progressStats={progressStats}
          preferences={preferences}
          onReadHadithClick={(id) => navigate({ name: 'HADITH_DETAIL', hadithId: id })}
          onSeeAllCollectionsClick={() => selectTopTab('COLLECTIONS')}
          onCollectionClick={(id) =>
            navigate({ name: 'COLLECTION_DETAIL', collectionId: id })
          }
          onImportDatasetClick={() => selectTopTab('COLLECTIONS')}
          onBookmarksClick={() => navigate({ name: 'BOOKMARKS' })}
          onFoldersClick={() => selectTopTab('FOLDERS')}
          onMemoriseClick={() =>
            navigate({ name: 'MEMORISE', hadithId: hadithOfTheDay?.id ?? null })
          }
          onQuizClick={() => navigate({ name: 'QUIZ' })}
          onProgressDetailClick={() => selectTopTab('PROGRESS')}
          onShareToast={showToast}
        />
      )}

      {currentRoute.name === 'COLLECTIONS' && (
        <CollectionsScreen
          collections={collections}
          onRefreshLibrary={refreshLibrary}
          onOpenCollection={(collectionId) =>
            navigate({ name: 'COLLECTION_DETAIL', collectionId })
          }
        />
      )}

      {currentRoute.name === 'FOLDERS' && (
        <FoldersScreen
          onHadithClick={(hadithId) => navigate({ name: 'HADITH_DETAIL', hadithId })}
          onRefreshLibrary={refreshLibrary}
        />
      )}

      {currentRoute.name === 'PROGRESS' && <ProgressScreen stats={progressStats} />}

      {currentRoute.name === 'MORE' && (
        <MoreScreen
          onBookmarksClick={() => navigate({ name: 'BOOKMARKS' })}
          onMemoriseClick={() => navigate({ name: 'MEMORISE', hadithId: null })}
          onQuizClick={() => navigate({ name: 'QUIZ' })}
          onAdvancedSearchClick={() =>
            navigate({ name: 'SEARCH', query: '', advanced: true })
          }
          onCollectionsClick={() => selectTopTab('COLLECTIONS')}
          onSettingsClick={() => navigate({ name: 'SETTINGS' })}
          onAboutClick={() => navigate({ name: 'ABOUT' })}
        />
      )}

      {currentRoute.name === 'SEARCH' && (
        <SearchScreen
          initialQuery={currentRoute.query}
          openAdvancedInitially={currentRoute.advanced}
          collections={collections}
          onBackClick={popBack}
          onHadithClick={(hadithId) => navigate({ name: 'HADITH_DETAIL', hadithId })}
        />
      )}

      {currentRoute.name === 'COLLECTION_DETAIL' && (
        <CollectionDetailScreen
          collection={
            collections.find((c) => c.id === currentRoute.collectionId) ?? null
          }
          onBackClick={popBack}
          onBookClick={(bookId) => navigate({ name: 'BOOK_CHAPTERS', bookId })}
        />
      )}

      {currentRoute.name === 'BOOK_CHAPTERS' && (
        <BookChaptersScreen
          bookId={currentRoute.bookId}
          onBackClick={popBack}
          onHadithClick={(hadithId) => navigate({ name: 'HADITH_DETAIL', hadithId })}
        />
      )}

      {currentRoute.name === 'HADITH_DETAIL' && (
        <HadithDetailScreen
          hadithId={currentRoute.hadithId}
          preferences={preferences}
          onBackClick={popBack}
          onMemoriseClick={(id) => navigate({ name: 'MEMORISE', hadithId: id })}
          onRefreshLibrary={refreshLibrary}
          onToast={showToast}
        />
      )}

      {currentRoute.name === 'BOOKMARKS' && (
        <BookmarksAndNotesScreen
          onBackClick={popBack}
          onHadithClick={(hadithId) => navigate({ name: 'HADITH_DETAIL', hadithId })}
          onRefreshLibrary={refreshLibrary}
        />
      )}

      {currentRoute.name === 'MEMORISE' && (
        <MemorisationScreen
          initialHadithId={currentRoute.hadithId}
          preferences={preferences}
          onBackClick={popBack}
          onPickFromBookmarksClick={() => navigate({ name: 'BOOKMARKS' })}
          onRefreshLibrary={refreshLibrary}
        />
      )}

      {currentRoute.name === 'QUIZ' && (
        <QuizScreen
          collections={collections}
          onBackClick={popBack}
          onRefreshLibrary={refreshLibrary}
        />
      )}

      {currentRoute.name === 'SETTINGS' && (
        <SettingsScreen
          preferences={preferences}
          onUpdatePreferences={handleUpdatePreferences}
          onBackClick={popBack}
          onManageDatasetsClick={() => selectTopTab('COLLECTIONS')}
          onAboutClick={() => navigate({ name: 'ABOUT' })}
        />
      )}

      {currentRoute.name === 'ABOUT' && (
        <AboutScreen collections={collections} onBackClick={popBack} />
      )}

      {showBottomBar && (
        <BottomNavBar
          selectedTab={currentRoute.name}
          onTabSelected={selectTopTab}
        />
      )}

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 rounded-full bg-[#14422C] text-[#FFF9EF] border border-[#D9B45A] px-5 py-2.5 text-xs font-medium shadow-lg"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
