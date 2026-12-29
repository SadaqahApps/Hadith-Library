import {
  BookmarkRecord,
  BookRecord,
  ChapterRecord,
  CollectionRecord,
  DEFAULT_PREFERENCES,
  FolderHadithRef,
  FolderWithCounts,
  HadithRecord,
  HadithSearchResult,
  HadithWithContext,
  ImportedCollectionPayload,
  ImportedHadithPayload,
  LibraryProgressStats,
  MemorisationProgressRecord,
  NoteRecord,
  NoteWithHadithSummary,
  QuizAttemptRecord,
  SearchFilter,
  StudyFolderRecord,
  UserPreferencesRecord,
} from '../types/hadith';
import { normalizeArabicForSearch, tokenizeSearchQuery } from '../utils/arabicNormalizer';

const DB_NAME = 'sadaqahapps_hadith_library_web';
const DB_VERSION = 1;

const STORES = {
  collections: 'collections',
  books: 'books',
  chapters: 'chapters',
  hadiths: 'hadiths',
  bookmarks: 'bookmarks',
  notes: 'notes',
  studyFolders: 'study_folders',
  folderRefs: 'folder_hadith_refs',
  memorisation: 'memorisation_progress',
  quizAttempts: 'quiz_attempts',
  preferences: 'user_preferences',
} as const;

let dbPromise: Promise<IDBDatabase> | null = null;

function openDatabase(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORES.collections)) {
        const s = db.createObjectStore(STORES.collections, { keyPath: 'id', autoIncrement: true });
        s.createIndex('slug', 'slug', { unique: true });
      }
      if (!db.objectStoreNames.contains(STORES.books)) {
        const s = db.createObjectStore(STORES.books, { keyPath: 'id', autoIncrement: true });
        s.createIndex('collectionId', 'collectionId', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORES.chapters)) {
        const s = db.createObjectStore(STORES.chapters, { keyPath: 'id', autoIncrement: true });
        s.createIndex('bookId', 'bookId', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORES.hadiths)) {
        const s = db.createObjectStore(STORES.hadiths, { keyPath: 'id', autoIncrement: true });
        s.createIndex('collectionId', 'collectionId', { unique: false });
        s.createIndex('bookId', 'bookId', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORES.bookmarks)) {
        db.createObjectStore(STORES.bookmarks, { keyPath: 'hadithId' });
      }
      if (!db.objectStoreNames.contains(STORES.notes)) {
        const s = db.createObjectStore(STORES.notes, { keyPath: 'id', autoIncrement: true });
        s.createIndex('hadithId', 'hadithId', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORES.studyFolders)) {
        const s = db.createObjectStore(STORES.studyFolders, { keyPath: 'id', autoIncrement: true });
        s.createIndex('parentFolderId', 'parentFolderId', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORES.folderRefs)) {
        const s = db.createObjectStore(STORES.folderRefs, { keyPath: 'key' });
        s.createIndex('folderId', 'folderId', { unique: false });
        s.createIndex('hadithId', 'hadithId', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORES.memorisation)) {
        db.createObjectStore(STORES.memorisation, { keyPath: 'hadithId' });
      }
      if (!db.objectStoreNames.contains(STORES.quizAttempts)) {
        db.createObjectStore(STORES.quizAttempts, { keyPath: 'id', autoIncrement: true });
      }
      if (!db.objectStoreNames.contains(STORES.preferences)) {
        db.createObjectStore(STORES.preferences, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

function reqToPromise<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function getAllFromStore<T>(storeName: string): Promise<T[]> {
  const db = await openDatabase();
  const tx = db.transaction(storeName, 'readonly');
  return reqToPromise(tx.objectStore(storeName).getAll());
}

async function putInStore<T>(storeName: string, value: T): Promise<IDBValidKey> {
  const db = await openDatabase();
  const tx = db.transaction(storeName, 'readwrite');
  return reqToPromise(tx.objectStore(storeName).put(value));
}

async function addInStore<T>(storeName: string, value: T): Promise<IDBValidKey> {
  const db = await openDatabase();
  const tx = db.transaction(storeName, 'readwrite');
  return reqToPromise(tx.objectStore(storeName).add(value));
}

async function deleteFromStore(storeName: string, key: IDBValidKey): Promise<void> {
  const db = await openDatabase();
  const tx = db.transaction(storeName, 'readwrite');
  await reqToPromise(tx.objectStore(storeName).delete(key));
}

export async function getPreferences(): Promise<UserPreferencesRecord> {
  const db = await openDatabase();
  const tx = db.transaction(STORES.preferences, 'readonly');
  const existing = await reqToPromise(tx.objectStore(STORES.preferences).get(1));
  return existing ?? DEFAULT_PREFERENCES;
}

export async function savePreferences(prefs: UserPreferencesRecord): Promise<void> {
  await putInStore(STORES.preferences, { ...prefs, id: 1 });
}

export async function getAllCollections(): Promise<CollectionRecord[]> {
  const list = await getAllFromStore<CollectionRecord>(STORES.collections);
  return list.sort((a, b) => a.id - b.id);
}

export async function getBooksForCollection(collectionId: number): Promise<BookRecord[]> {
  const all = await getAllFromStore<BookRecord>(STORES.books);
  return all.filter((b) => b.collectionId === collectionId).sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function getChaptersForBook(bookId: number): Promise<ChapterRecord[]> {
  const all = await getAllFromStore<ChapterRecord>(STORES.chapters);
  return all.filter((c) => c.bookId === bookId).sort((a, b) => a.sortOrder - b.sortOrder);
}

async function hydrateHadiths(hadiths: HadithRecord[]): Promise<HadithWithContext[]> {
  if (hadiths.length === 0) return [];
  const [collections, books, chapters, bookmarks] = await Promise.all([
    getAllFromStore<CollectionRecord>(STORES.collections),
    getAllFromStore<BookRecord>(STORES.books),
    getAllFromStore<ChapterRecord>(STORES.chapters),
    getAllFromStore<BookmarkRecord>(STORES.bookmarks),
  ]);
  const colMap = new Map(collections.map((c) => [c.id, c]));
  const bookMap = new Map(books.map((b) => [b.id, b]));
  const chapMap = new Map(chapters.map((ch) => [ch.id, ch]));
  const bmSet = new Set(bookmarks.map((bm) => bm.hadithId));

  return hadiths.map((h) => {
    const col = colMap.get(h.collectionId);
    const bk = bookMap.get(h.bookId);
    const ch = h.chapterId ? chapMap.get(h.chapterId) : undefined;
    return {
      id: h.id,
      collectionId: h.collectionId,
      collectionNameEnglish: col?.nameEnglish ?? 'Unknown Collection',
      collectionNameArabic: col?.nameArabic,
      bookId: h.bookId,
      bookNumber: bk?.bookNumber ?? '',
      bookTitleEnglish: bk?.titleEnglish ?? 'Book',
      chapterId: h.chapterId,
      chapterNumber: ch?.chapterNumber,
      chapterTitleEnglish: ch?.titleEnglish,
      hadithNumber: h.hadithNumber,
      collectionReference: h.collectionReference,
      arabicText: h.arabicText,
      englishText: h.englishText,
      narrator: h.narrator,
      topics: h.topics,
      grading: h.grading,
      gradingScholar: h.gradingScholar,
      sourceProvenance: h.sourceProvenance,
      isBookmarked: bmSet.has(h.id),
    };
  });
}

export async function getHadithById(hadithId: number): Promise<HadithWithContext | null> {
  const db = await openDatabase();
  const tx = db.transaction(STORES.hadiths, 'readonly');
  const h = (await reqToPromise(tx.objectStore(STORES.hadiths).get(hadithId))) as HadithRecord | undefined;
  if (!h) return null;
  const hydrated = await hydrateHadiths([h]);
  return hydrated[0] ?? null;
}

export async function getHadithOfTheDay(): Promise<HadithWithContext | null> {
  const all = await getAllFromStore<HadithRecord>(STORES.hadiths);
  if (all.length === 0) return null;
  const epochDays = Math.floor(Date.now() / 86_400_000);
  const idx = ((epochDays % all.length) + all.length) % all.length;
  const hydrated = await hydrateHadiths([all[idx]]);
  return hydrated[0] ?? null;
}

export async function getHadithsForBookPaged(
  bookId: number,
  chapterId: number | null,
  limit = 40,
  offset = 0
): Promise<HadithWithContext[]> {
  const all = await getAllFromStore<HadithRecord>(STORES.hadiths);
  const filtered = all
    .filter((h) => h.bookId === bookId && (chapterId === null || h.chapterId === chapterId))
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .slice(offset, offset + limit);
  return hydrateHadiths(filtered);
}

export async function getDistinctTopics(): Promise<string[]> {
  const all = await getAllFromStore<HadithRecord>(STORES.hadiths);
  const set = new Set<string>();
  for (const h of all) {
    if (!h.topics) continue;
    for (const t of h.topics.split(',')) {
      const clean = t.trim();
      if (clean) set.add(clean);
    }
  }
  return Array.from(set).sort();
}

export async function searchHadiths(
  filter: SearchFilter,
  limit = 40,
  offset = 0
): Promise<HadithSearchResult[]> {
  const all = await getAllFromStore<HadithRecord>(STORES.hadiths);
  const raw = filter.query.trim();
  const rawLower = raw.toLowerCase();
  const normArabicQuery = normalizeArabicForSearch(raw);
  const narratorLower = filter.narratorQuery.trim().toLowerCase();
  const topicLower = filter.topicQuery.trim().toLowerCase();

  const scoped = all.filter((h) => {
    if (filter.collectionId !== null && h.collectionId !== filter.collectionId) return false;
    if (filter.bookId !== null && h.bookId !== filter.bookId) return false;
    if (narratorLower && !(h.narrator ?? '').toLowerCase().includes(narratorLower)) return false;
    if (topicLower && !(h.topics ?? '').toLowerCase().includes(topicLower)) return false;
    return true;
  });

  const exactRecords: HadithRecord[] = [];
  const exactIdSet = new Set<number>();

  for (const h of scoped) {
    const isExact =
      raw === '' ||
      h.hadithNumber === raw ||
      (h.collectionReference ?? '').toLowerCase().includes(rawLower) ||
      (h.englishText ?? '').toLowerCase().includes(rawLower) ||
      (h.arabicText ?? '').includes(raw) ||
      (normArabicQuery !== '' && (h.arabicTextNormalized ?? '').includes(normArabicQuery)) ||
      (h.narrator ?? '').toLowerCase().includes(rawLower);

    if (isExact) {
      exactRecords.push(h);
      exactIdSet.add(h.id);
    }
  }

  const approxRecords: HadithRecord[] = [];
  if (!filter.exactPhraseOnly && raw !== '') {
    const tokens = tokenizeSearchQuery(raw);
    if (tokens.length > 0) {
      for (const h of scoped) {
        if (exactIdSet.has(h.id)) continue;
        const haystack = [
          h.hadithNumber,
          h.collectionReference ?? '',
          h.englishText ?? '',
          h.arabicText ?? '',
          h.arabicTextNormalized ?? '',
          h.narrator ?? '',
          h.topics ?? '',
        ]
          .join(' ')
          .toLowerCase();
        if (tokens.some((tok) => haystack.includes(tok))) {
          approxRecords.push(h);
        }
      }
    }
  }

  const combined: Array<{ record: HadithRecord; matchType: 'EXACT' | 'APPROXIMATE' }> = [
    ...exactRecords.map((record) => ({ record, matchType: 'EXACT' as const })),
    ...approxRecords.map((record) => ({ record, matchType: 'APPROXIMATE' as const })),
  ];

  const sliced = combined.slice(offset, offset + limit);
  const hydrated = await hydrateHadiths(sliced.map((s) => s.record));
  return hydrated.map((h, i) => ({ hadith: h, matchType: sliced[i].matchType }));
}

// --- Bookmarks & Notes ---
export async function setBookmarked(hadithId: number, bookmarked: boolean): Promise<void> {
  if (bookmarked) {
    await putInStore<BookmarkRecord>(STORES.bookmarks, {
      hadithId,
      createdAtEpochMs: Date.now(),
    });
  } else {
    // Removing bookmark never removes notes or hadith
    await deleteFromStore(STORES.bookmarks, hadithId);
  }
}

export async function getBookmarkedHadiths(filterQuery = ''): Promise<HadithWithContext[]> {
  const [bookmarks, allHadiths] = await Promise.all([
    getAllFromStore<BookmarkRecord>(STORES.bookmarks),
    getAllFromStore<HadithRecord>(STORES.hadiths),
  ]);
  const map = new Map(allHadiths.map((h) => [h.id, h]));
  const ordered = bookmarks
    .sort((a, b) => b.createdAtEpochMs - a.createdAtEpochMs)
    .map((b) => map.get(b.hadithId))
    .filter((h): h is HadithRecord => Boolean(h));

  const hydrated = await hydrateHadiths(ordered);
  const q = filterQuery.trim().toLowerCase();
  if (!q) return hydrated;
  return hydrated.filter(
    (h) =>
      (h.englishText ?? '').toLowerCase().includes(q) ||
      (h.arabicText ?? '').includes(filterQuery.trim()) ||
      (h.narrator ?? '').toLowerCase().includes(q) ||
      h.hadithNumber === filterQuery.trim()
  );
}

export async function getNotesForHadith(hadithId: number): Promise<NoteRecord[]> {
  const all = await getAllFromStore<NoteRecord>(STORES.notes);
  return all
    .filter((n) => n.hadithId === hadithId)
    .sort((a, b) => b.updatedAtEpochMs - a.updatedAtEpochMs);
}

export async function getAllNotesWithSummary(filterQuery = ''): Promise<NoteWithHadithSummary[]> {
  const [notes, hadiths, collections] = await Promise.all([
    getAllFromStore<NoteRecord>(STORES.notes),
    getAllFromStore<HadithRecord>(STORES.hadiths),
    getAllFromStore<CollectionRecord>(STORES.collections),
  ]);
  const hMap = new Map(hadiths.map((h) => [h.id, h]));
  const cMap = new Map(collections.map((c) => [c.id, c]));
  const q = filterQuery.trim().toLowerCase();

  return notes
    .filter((n) => !q || n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q))
    .sort((a, b) => b.updatedAtEpochMs - a.updatedAtEpochMs)
    .map((n) => {
      const h = hMap.get(n.hadithId);
      const c = h ? cMap.get(h.collectionId) : undefined;
      return {
        noteId: n.id,
        hadithId: n.hadithId,
        title: n.title,
        content: n.content,
        updatedAtEpochMs: n.updatedAtEpochMs,
        hadithNumber: h?.hadithNumber ?? '',
        collectionName: c?.nameEnglish ?? 'Library',
      };
    });
}

export async function saveNote(hadithId: number, title: string, content: string, noteId = 0): Promise<void> {
  const now = Date.now();
  const cleanTitle = title.trim() || 'Study Note';
  const cleanContent = content.trim();
  if (noteId > 0) {
    const all = await getAllFromStore<NoteRecord>(STORES.notes);
    const prev = all.find((n) => n.id === noteId);
    await putInStore<NoteRecord>(STORES.notes, {
      id: noteId,
      hadithId,
      title: cleanTitle,
      content: cleanContent,
      createdAtEpochMs: prev?.createdAtEpochMs ?? now,
      updatedAtEpochMs: now,
    });
  } else {
    await addInStore(STORES.notes, {
      hadithId,
      title: cleanTitle,
      content: cleanContent,
      createdAtEpochMs: now,
      updatedAtEpochMs: now,
    });
  }
}

export async function deleteNote(noteId: number): Promise<void> {
  await deleteFromStore(STORES.notes, noteId);
}

// --- Study Folders & Subfolders ---
export async function getAllFolders(): Promise<StudyFolderRecord[]> {
  const all = await getAllFromStore<StudyFolderRecord>(STORES.studyFolders);
  return all.sort((a, b) => a.name.localeCompare(b.name));
}

export async function getChildFolders(parentFolderId: number | null): Promise<FolderWithCounts[]> {
  const [folders, refs] = await Promise.all([
    getAllFromStore<StudyFolderRecord>(STORES.studyFolders),
    getAllFromStore<FolderHadithRef>(STORES.folderRefs),
  ]);
  return folders
    .filter((f) => f.parentFolderId === parentFolderId)
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((f) => ({
      id: f.id,
      parentFolderId: f.parentFolderId,
      name: f.name,
      description: f.description,
      subfolderCount: folders.filter((sf) => sf.parentFolderId === f.id).length,
      hadithCount: refs.filter((r) => r.folderId === f.id).length,
    }));
}

export async function createFolder(name: string, description: string, parentFolderId: number | null): Promise<number> {
  const now = Date.now();
  const key = await addInStore(STORES.studyFolders, {
    parentFolderId,
    name: name.trim(),
    description: description.trim(),
    createdAtEpochMs: now,
    updatedAtEpochMs: now,
  });
  return Number(key);
}

export async function renameFolder(folderId: number, newName: string, newDescription: string): Promise<void> {
  const all = await getAllFolders();
  const target = all.find((f) => f.id === folderId);
  if (!target) return;
  await putInStore<StudyFolderRecord>(STORES.studyFolders, {
    ...target,
    name: newName.trim(),
    description: newDescription.trim(),
    updatedAtEpochMs: Date.now(),
  });
}

export async function moveFolder(folderId: number, newParentFolderId: number | null): Promise<void> {
  if (folderId === newParentFolderId) return;
  const all = await getAllFolders();
  const map = new Map(all.map((f) => [f.id, f]));
  let cursor = newParentFolderId;
  while (cursor !== null) {
    if (cursor === folderId) return;
    cursor = map.get(cursor)?.parentFolderId ?? null;
  }
  const target = map.get(folderId);
  if (!target) return;
  await putInStore<StudyFolderRecord>(STORES.studyFolders, {
    ...target,
    parentFolderId: newParentFolderId,
    updatedAtEpochMs: Date.now(),
  });
}

export async function deleteFolderCascade(folderId: number): Promise<void> {
  const [folders, refs] = await Promise.all([
    getAllFolders(),
    getAllFromStore<FolderHadithRef>(STORES.folderRefs),
  ]);
  const toDelete = new Set<number>([folderId]);
  let expanded = true;
  while (expanded) {
    expanded = false;
    for (const f of folders) {
      if (f.parentFolderId !== null && toDelete.has(f.parentFolderId) && !toDelete.has(f.id)) {
        toDelete.add(f.id);
        expanded = true;
      }
    }
  }
  for (const id of toDelete) {
    await deleteFromStore(STORES.studyFolders, id);
  }
  for (const r of refs) {
    if (toDelete.has(r.folderId)) {
      await deleteFromStore(STORES.folderRefs, r.key);
    }
  }
}

export async function getFolderIdsForHadith(hadithId: number): Promise<number[]> {
  const refs = await getAllFromStore<FolderHadithRef>(STORES.folderRefs);
  return refs.filter((r) => r.hadithId === hadithId).map((r) => r.folderId);
}

export async function getHadithsInFolder(folderId: number, filterQuery = ''): Promise<HadithWithContext[]> {
  const [refs, allHadiths] = await Promise.all([
    getAllFromStore<FolderHadithRef>(STORES.folderRefs),
    getAllFromStore<HadithRecord>(STORES.hadiths),
  ]);
  const hMap = new Map(allHadiths.map((h) => [h.id, h]));
  const ordered = refs
    .filter((r) => r.folderId === folderId)
    .sort((a, b) => b.addedAtEpochMs - a.addedAtEpochMs)
    .map((r) => hMap.get(r.hadithId))
    .filter((h): h is HadithRecord => Boolean(h));

  const hydrated = await hydrateHadiths(ordered);
  const q = filterQuery.trim().toLowerCase();
  if (!q) return hydrated;
  return hydrated.filter(
    (h) =>
      (h.englishText ?? '').toLowerCase().includes(q) ||
      (h.arabicText ?? '').includes(filterQuery.trim()) ||
      (h.narrator ?? '').toLowerCase().includes(q) ||
      h.hadithNumber === filterQuery.trim()
  );
}

export async function addHadithToFolder(folderId: number, hadithId: number): Promise<void> {
  await putInStore<FolderHadithRef>(STORES.folderRefs, {
    key: `${folderId}_${hadithId}`,
    folderId,
    hadithId,
    addedAtEpochMs: Date.now(),
  });
}

export async function removeHadithFromFolder(folderId: number, hadithId: number): Promise<void> {
  await deleteFromStore(STORES.folderRefs, `${folderId}_${hadithId}`);
}

export async function moveHadithBetweenFolders(
  hadithId: number,
  fromFolderId: number,
  toFolderId: number
): Promise<void> {
  if (fromFolderId === toFolderId) return;
  await addHadithToFolder(toFolderId, hadithId);
  await removeHadithFromFolder(fromFolderId, hadithId);
}

// --- Memorisation & Quiz ---
export async function getMemorisationProgress(hadithId: number): Promise<MemorisationProgressRecord | null> {
  const db = await openDatabase();
  const tx = db.transaction(STORES.memorisation, 'readonly');
  return (await reqToPromise(tx.objectStore(STORES.memorisation).get(hadithId))) ?? null;
}

export async function saveMemorisationProgress(record: MemorisationProgressRecord): Promise<void> {
  await putInStore(STORES.memorisation, record);
}

export async function getHadithsForQuiz(options: {
  collectionId?: number | null;
  bookId?: number | null;
  chapterId?: number | null;
  topic?: string;
  folderId?: number | null;
  bookmarksOnly?: boolean;
  limit?: number;
}): Promise<HadithWithContext[]> {
  const limit = options.limit ?? 25;
  let list: HadithWithContext[];
  if (options.bookmarksOnly) {
    list = await getBookmarkedHadiths();
  } else if (options.folderId != null) {
    list = await getHadithsInFolder(options.folderId);
  } else {
    const all = await getAllFromStore<HadithRecord>(STORES.hadiths);
    const topicLower = (options.topic ?? '').trim().toLowerCase();
    const filtered = all.filter((h) => {
      if (options.collectionId != null && h.collectionId !== options.collectionId) return false;
      if (options.bookId != null && h.bookId !== options.bookId) return false;
      if (options.chapterId != null && h.chapterId !== options.chapterId) return false;
      if (topicLower && !(h.topics ?? '').toLowerCase().includes(topicLower)) return false;
      return true;
    });
    list = await hydrateHadiths(filtered);
  }
  return list.sort(() => Math.random() - 0.5).slice(0, limit);
}

export async function recordQuizAttempt(
  scopeTitle: string,
  totalQuestions: number,
  correctAnswers: number
): Promise<void> {
  await addInStore(STORES.quizAttempts, {
    scopeTitle,
    totalQuestions,
    correctAnswers,
    completedAtEpochMs: Date.now(),
  });
}

export async function getRecentQuizAttempts(): Promise<QuizAttemptRecord[]> {
  const all = await getAllFromStore<QuizAttemptRecord>(STORES.quizAttempts);
  return all.sort((a, b) => b.completedAtEpochMs - a.completedAtEpochMs).slice(0, 25);
}

export async function getLibraryProgressStats(): Promise<LibraryProgressStats> {
  const [collections, hadiths, bookmarks, notes, folders, memorised, quizzes] = await Promise.all([
    getAllFromStore<CollectionRecord>(STORES.collections),
    getAllFromStore<HadithRecord>(STORES.hadiths),
    getAllFromStore<BookmarkRecord>(STORES.bookmarks),
    getAllFromStore<NoteRecord>(STORES.notes),
    getAllFromStore<StudyFolderRecord>(STORES.studyFolders),
    getAllFromStore<MemorisationProgressRecord>(STORES.memorisation),
    getRecentQuizAttempts(),
  ]);
  const totalQ = quizzes.reduce((acc, q) => acc + q.totalQuestions, 0);
  const totalC = quizzes.reduce((acc, q) => acc + q.correctAnswers, 0);
  const avg = totalQ > 0 ? Math.round((totalC / totalQ) * 100) : 0;

  return {
    totalHadithsInstalled: hadiths.length,
    totalCollectionsInstalled: collections.length,
    bookmarksCount: bookmarks.length,
    notesCount: notes.length,
    foldersCount: folders.length,
    memorisedHadithsCount: memorised.length,
    masteredHadithsCount: memorised.filter((m) => m.isMastered).length,
    quizzesTakenCount: quizzes.length,
    averageQuizAccuracyPercent: avg,
  };
}

// --- Offline Verified Dataset Importer & Removal ---
export async function deleteCollectionCascade(collectionId: number): Promise<void> {
  const [books, chapters, hadiths] = await Promise.all([
    getAllFromStore<BookRecord>(STORES.books),
    getAllFromStore<ChapterRecord>(STORES.chapters),
    getAllFromStore<HadithRecord>(STORES.hadiths),
  ]);
  await deleteFromStore(STORES.collections, collectionId);
  for (const b of books.filter((x) => x.collectionId === collectionId)) {
    await deleteFromStore(STORES.books, b.id);
  }
  for (const c of chapters.filter((x) => x.collectionId === collectionId)) {
    await deleteFromStore(STORES.chapters, c.id);
  }
  for (const h of hadiths.filter((x) => x.collectionId === collectionId)) {
    await deleteFromStore(STORES.hadiths, h.id);
  }
}

export async function importCollectionFromJsonString(
  rawJson: string
): Promise<{ ok: true; collectionName: string; hadithCount: number } | { ok: false; reason: string }> {
  try {
    const payload = JSON.parse(rawJson) as ImportedCollectionPayload;
    if (!payload.slug?.trim() || !payload.nameEnglish?.trim()) {
      return { ok: false, reason: 'Dataset is missing required collection metadata (slug or nameEnglish).' };
    }
    if (!payload.sourceAttribution?.trim() || !payload.licenseInfo?.trim()) {
      return {
        ok: false,
        reason: 'Dataset must include sourceAttribution and licenseInfo for scholarly provenance.',
      };
    }
    if (!Array.isArray(payload.books)) {
      return { ok: false, reason: 'Dataset must include a books array.' };
    }

    // Replace existing collection with same slug cleanly if re-importing
    const existingCols = await getAllCollections();
    const match = existingCols.find((c) => c.slug === payload.slug.trim());
    if (match) {
      await deleteCollectionCascade(match.id);
    }

    const totalCount = payload.books.reduce(
      (sum, b) => sum + (b.hadiths?.length ?? 0) + (b.chapters?.reduce((cs, ch) => cs + (ch.hadiths?.length ?? 0), 0) ?? 0),
      0
    );

    const collectionId = Number(
      await addInStore(STORES.collections, {
        slug: payload.slug.trim(),
        nameEnglish: payload.nameEnglish.trim(),
        nameArabic: payload.nameArabic?.trim(),
        compiler: payload.compiler?.trim(),
        description: payload.description?.trim(),
        sourceAttribution: payload.sourceAttribution.trim(),
        licenseInfo: payload.licenseInfo.trim(),
        totalHadithCount: totalCount,
        importedAtEpochMs: Date.now(),
      })
    );

    let sortOrder = 0;
    const db = await openDatabase();

    for (let bIdx = 0; bIdx < payload.books.length; bIdx++) {
      const bPayload = payload.books[bIdx];
      const bookId = Number(
        await addInStore(STORES.books, {
          collectionId,
          bookNumber: String(bPayload.bookNumber ?? bIdx + 1).trim(),
          titleEnglish: bPayload.titleEnglish.trim(),
          titleArabic: bPayload.titleArabic?.trim(),
          sortOrder: bIdx,
        })
      );

      const recordsToWrite: Array<Omit<HadithRecord, 'id'>> = [];

      for (const h of bPayload.hadiths ?? []) {
        recordsToWrite.push(buildHadithRecord(collectionId, bookId, undefined, h, payload.sourceAttribution, sortOrder++));
      }

      for (let cIdx = 0; cIdx < (bPayload.chapters ?? []).length; cIdx++) {
        const chPayload = bPayload.chapters![cIdx];
        const chapterId = Number(
          await addInStore(STORES.chapters, {
            collectionId,
            bookId,
            chapterNumber: chPayload.chapterNumber?.trim(),
            titleEnglish: chPayload.titleEnglish.trim(),
            titleArabic: chPayload.titleArabic?.trim(),
            sortOrder: cIdx,
          })
        );
        for (const h of chPayload.hadiths ?? []) {
          recordsToWrite.push(
            buildHadithRecord(collectionId, bookId, chapterId, h, payload.sourceAttribution, sortOrder++)
          );
        }
      }

      if (recordsToWrite.length > 0) {
        await new Promise<void>((resolve, reject) => {
          const tx = db.transaction(STORES.hadiths, 'readwrite');
          const store = tx.objectStore(STORES.hadiths);
          for (const rec of recordsToWrite) store.add(rec);
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });
      }
    }

    return { ok: true, collectionName: payload.nameEnglish.trim(), hadithCount: totalCount };
  } catch (err) {
    return { ok: false, reason: err instanceof Error ? err.message : 'Invalid JSON dataset.' };
  }
}

function buildHadithRecord(
  collectionId: number,
  bookId: number,
  chapterId: number | undefined,
  payload: ImportedHadithPayload,
  provenance: string,
  sortOrder: number
): Omit<HadithRecord, 'id'> {
  const rawArabic = payload.arabicText?.trim() || undefined;
  const cleanGrading = payload.grading?.trim() || undefined;
  const cleanScholar = cleanGrading ? payload.gradingScholar?.trim() || undefined : undefined;
  return {
    collectionId,
    bookId,
    chapterId,
    hadithNumber: String(payload.hadithNumber ?? '').trim(),
    collectionReference: payload.collectionReference?.trim() || undefined,
    arabicText: rawArabic,
    arabicTextNormalized: rawArabic ? normalizeArabicForSearch(rawArabic) : undefined,
    englishText: payload.englishText?.trim() || undefined,
    narrator: payload.narrator?.trim() || undefined,
    topics: payload.topics?.trim() || undefined,
    grading: cleanGrading,
    gradingScholar: cleanScholar,
    sourceProvenance: provenance.trim(),
    sortOrder,
  };
}
