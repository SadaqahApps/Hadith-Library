export type ArabicFontChoice = 'CLASSIC_NASKH' | 'CLEAN_MODERN' | 'MANUSCRIPT';
export type ThemePreference = 'LIGHT' | 'DARK' | 'SYSTEM';
export type ReadingLayout = 'STACKED' | 'COMPACT';

export interface CollectionRecord {
  id: number;
  slug: string;
  nameEnglish: string;
  nameArabic?: string;
  compiler?: string;
  description?: string;
  sourceAttribution: string;
  licenseInfo: string;
  totalHadithCount: number;
  importedAtEpochMs: number;
}

export interface BookRecord {
  id: number;
  collectionId: number;
  bookNumber: string;
  titleEnglish: string;
  titleArabic?: string;
  sortOrder: number;
}

export interface ChapterRecord {
  id: number;
  collectionId: number;
  bookId: number;
  chapterNumber?: string;
  titleEnglish: string;
  titleArabic?: string;
  sortOrder: number;
}

export interface HadithRecord {
  id: number;
  collectionId: number;
  bookId: number;
  chapterId?: number;
  hadithNumber: string;
  collectionReference?: string;
  arabicText?: string;
  arabicTextNormalized?: string;
  englishText?: string;
  narrator?: string;
  topics?: string;
  grading?: string;
  gradingScholar?: string;
  sourceProvenance?: string;
  sortOrder: number;
}

export interface HadithWithContext {
  id: number;
  collectionId: number;
  collectionNameEnglish: string;
  collectionNameArabic?: string;
  bookId: number;
  bookNumber: string;
  bookTitleEnglish: string;
  chapterId?: number;
  chapterNumber?: string;
  chapterTitleEnglish?: string;
  hadithNumber: string;
  collectionReference?: string;
  arabicText?: string;
  englishText?: string;
  narrator?: string;
  topics?: string;
  grading?: string;
  gradingScholar?: string;
  sourceProvenance?: string;
  isBookmarked: boolean;
}

export type SearchMatchType = 'EXACT' | 'APPROXIMATE';

export interface HadithSearchResult {
  hadith: HadithWithContext;
  matchType: SearchMatchType;
}

export interface SearchFilter {
  query: string;
  collectionId: number | null;
  bookId: number | null;
  narratorQuery: string;
  topicQuery: string;
  exactPhraseOnly: boolean;
}

export interface BookmarkRecord {
  hadithId: number;
  createdAtEpochMs: number;
}

export interface NoteRecord {
  id: number;
  hadithId: number;
  title: string;
  content: string;
  createdAtEpochMs: number;
  updatedAtEpochMs: number;
}

export interface NoteWithHadithSummary {
  noteId: number;
  hadithId: number;
  title: string;
  content: string;
  updatedAtEpochMs: number;
  hadithNumber: string;
  collectionName: string;
}

export interface StudyFolderRecord {
  id: number;
  parentFolderId: number | null;
  name: string;
  description: string;
  createdAtEpochMs: number;
  updatedAtEpochMs: number;
}

export interface FolderWithCounts {
  id: number;
  parentFolderId: number | null;
  name: string;
  description: string;
  subfolderCount: number;
  hadithCount: number;
}

export interface FolderHadithRef {
  key: string; // `${folderId}_${hadithId}`
  folderId: number;
  hadithId: number;
  addedAtEpochMs: number;
}

export interface MemorisationProgressRecord {
  hadithId: number;
  studyLanguageMode: 'ARABIC' | 'ENGLISH' | 'BOTH';
  difficultyPercent: number;
  repetitionsCompleted: number;
  isMastered: boolean;
  lastPractisedEpochMs: number;
}

export interface QuizAttemptRecord {
  id: number;
  scopeTitle: string;
  totalQuestions: number;
  correctAnswers: number;
  completedAtEpochMs: number;
}

export interface UserPreferencesRecord {
  id: number;
  arabicFontSizeSp: number;
  englishFontSizeSp: number;
  arabicFontChoice: ArabicFontChoice;
  themePreference: ThemePreference;
  showArabicDiacritics: boolean;
  readingLayout: ReadingLayout;
}

export interface LibraryProgressStats {
  totalHadithsInstalled: number;
  totalCollectionsInstalled: number;
  bookmarksCount: number;
  notesCount: number;
  foldersCount: number;
  memorisedHadithsCount: number;
  masteredHadithsCount: number;
  quizzesTakenCount: number;
  averageQuizAccuracyPercent: number;
}

export interface ImportedHadithPayload {
  hadithNumber: string;
  collectionReference?: string;
  arabicText?: string;
  englishText?: string;
  narrator?: string;
  topics?: string;
  grading?: string;
  gradingScholar?: string;
}

export interface ImportedChapterPayload {
  chapterNumber?: string;
  titleEnglish: string;
  titleArabic?: string;
  hadiths?: ImportedHadithPayload[];
}

export interface ImportedBookPayload {
  bookNumber: string;
  titleEnglish: string;
  titleArabic?: string;
  chapters?: ImportedChapterPayload[];
  hadiths?: ImportedHadithPayload[];
}

export interface ImportedCollectionPayload {
  slug: string;
  nameEnglish: string;
  nameArabic?: string;
  compiler?: string;
  description?: string;
  sourceAttribution: string;
  licenseInfo: string;
  books: ImportedBookPayload[];
}

export const DEFAULT_PREFERENCES: UserPreferencesRecord = {
  id: 1,
  arabicFontSizeSp: 22,
  englishFontSizeSp: 15.5,
  arabicFontChoice: 'CLASSIC_NASKH',
  themePreference: 'LIGHT',
  showArabicDiacritics: true,
  readingLayout: 'STACKED',
};
