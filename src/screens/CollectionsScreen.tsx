import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronRight, Plus, Trash2, Upload } from 'lucide-react';
import {
  BookRecord,
  ChapterRecord,
  CollectionRecord,
  HadithWithContext,
} from '../types/hadith';
import * as db from '../db/hadithDb';
import { OpenBookDuotoneIcon, StackedBooksIcon } from '../components/SadaqahIcons';

interface CollectionsScreenProps {
  collections: CollectionRecord[];
  onRefreshLibrary: () => Promise<void>;
  onOpenCollection: (collectionId: number) => void;
}

export const CollectionsScreen: React.FC<CollectionsScreenProps> = ({
  collections,
  onRefreshLibrary,
  onOpenCollection,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [showPasteModal, setShowPasteModal] = useState(false);
  const [pastedJson, setPastedJson] = useState('');
  const [pendingDelete, setPendingDelete] = useState<CollectionRecord | null>(null);

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsImporting(true);
    setStatusMessage(null);
    try {
      const text = await file.text();
      const res = await db.importCollectionFromJsonString(text);
      if (res.ok) {
        setStatusMessage(`Imported ${res.collectionName} (${res.hadithCount} hadiths) into offline storage.`);
        await onRefreshLibrary();
      } else {
        setStatusMessage(`Import failed: ${res.reason}`);
      }
    } finally {
      setIsImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handlePasteImport = async () => {
    if (!pastedJson.trim()) return;
    setIsImporting(true);
    const res = await db.importCollectionFromJsonString(pastedJson);
    setIsImporting(false);
    if (res.ok) {
      setStatusMessage(`Imported ${res.collectionName} (${res.hadithCount} hadiths) into offline storage.`);
      setPastedJson('');
      setShowPasteModal(false);
      await onRefreshLibrary();
    } else {
      setStatusMessage(`Import failed: ${res.reason}`);
    }
  };

  return (
    <div className="min-h-screen pb-24 bg-[#F8F1E3] dark:bg-[#111914]">
      <header className="sticky top-0 z-30 bg-[#14422C] text-[#FFF9EF] shadow-sm">
        <div className="mx-auto max-w-5xl px-4 h-14 flex items-center justify-between gap-3">
          <h1 className="font-display-serif text-lg font-semibold">Hadith Collections</h1>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowPasteModal(true)}
              className="rounded-lg border border-[#D9B45A]/70 px-3 py-1.5 text-xs font-semibold text-[#D9B45A] hover:bg-white/10 min-h-[38px] cursor-pointer whitespace-nowrap"
            >
              Paste JSON
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isImporting}
              aria-label="Import dataset JSON"
              className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-full bg-[#D9B45A]/20 text-[#D9B45A] hover:bg-[#D9B45A]/30 cursor-pointer"
            >
              <Plus className="w-5 h-5" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileSelected}
              className="hidden"
            />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-4 space-y-4">
        {statusMessage && (
          <div className="rounded-xl border border-[#D4B46A] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] px-4 py-3 text-sm text-[#1D261F] dark:text-[#F2EAD7]">
            {statusMessage}
          </div>
        )}

        {collections.length === 0 ? (
          <div className="rounded-2xl border border-[#D4B46A] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] p-6 text-center max-w-xl mx-auto space-y-3">
            <div className="flex justify-center">
              <StackedBooksIcon size={44} color="#14422C" />
            </div>
            <h2 className="font-display-serif text-lg font-semibold text-[#1D261F] dark:text-[#F2EAD7]">
              Library Database Empty
            </h2>
            <p className="text-sm leading-relaxed text-[#4B554C] dark:text-[#B7C2B6]">
              Only collections actually installed on your device are shown here. Import a sourced Hadith JSON dataset matching the Android schema (including <code className="text-xs">sourceAttribution</code> and <code className="text-xs">licenseInfo</code>) to browse offline.
            </p>
            <div className="flex flex-wrap justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-full bg-[#14422C] hover:bg-[#1E4D36] text-[#FFF9EF] px-5 py-2.5 text-sm font-semibold min-h-[44px] cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                <span>Select JSON File</span>
              </button>
              <button
                type="button"
                onClick={() => setShowPasteModal(true)}
                className="inline-flex items-center gap-2 rounded-full border border-[#14422C] dark:border-[#D9B45A] px-5 py-2.5 text-sm font-semibold text-[#14422C] dark:text-[#D9B45A] min-h-[44px] cursor-pointer"
              >
                <span>Paste JSON</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {collections.map((col) => (
              <div
                key={col.id}
                className="flex items-center gap-3 rounded-2xl border border-[#E6D9BE] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] p-4 hover:border-[#C8A24B] transition-colors"
              >
                <button
                  type="button"
                  onClick={() => onOpenCollection(col.id)}
                  className="flex-1 flex items-center gap-3.5 text-left min-w-0 cursor-pointer"
                >
                  <OpenBookDuotoneIcon size={30} primaryColor="#14422C" accentColor="#D9B45A" className="shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="font-display-serif text-base font-semibold text-[#1D261F] dark:text-[#F2EAD7] truncate">
                      {col.nameEnglish}
                    </div>
                    {col.nameArabic && (
                      <div className="font-arabic-naskh text-sm text-[#C8A24B]">{col.nameArabic}</div>
                    )}
                    <div className="text-xs text-[#4B554C] dark:text-[#B7C2B6] truncate mt-0.5">
                      {col.totalHadithCount} hadiths · {col.sourceAttribution}
                    </div>
                    <div className="text-[11px] text-[#6F786E] dark:text-[#93A396]">
                      License: {col.licenseInfo}
                    </div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setPendingDelete(col)}
                  aria-label={`Remove ${col.nameEnglish}`}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-[#8C332C] hover:bg-[#8C332C]/10 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenCollection(col.id)}
                  aria-label={`Open ${col.nameEnglish}`}
                  className="min-h-[44px] min-w-[36px] flex items-center justify-center text-[#4B554C] dark:text-[#B7C2B6] cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {showPasteModal && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl border border-[#D4B46A] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] p-5 space-y-3 shadow-xl">
            <h2 className="font-display-serif text-lg font-semibold text-[#1D261F] dark:text-[#F2EAD7]">
              Import Collection Dataset JSON
            </h2>
            <p className="text-xs text-[#4B554C] dark:text-[#B7C2B6]">
              Paste JSON conforming to <code className="font-mono">ImportedCollectionPayload</code> with <code className="font-mono">slug</code>, <code className="font-mono">nameEnglish</code>, <code className="font-mono">sourceAttribution</code>, <code className="font-mono">licenseInfo</code>, and <code className="font-mono">books</code>.
            </p>
            <textarea
              value={pastedJson}
              onChange={(e) => setPastedJson(e.target.value)}
              rows={8}
              placeholder='{"slug": "...", "nameEnglish": "...", "sourceAttribution": "...", "licenseInfo": "...", "books": [...]}'
              className="w-full rounded-xl border border-[#E6D9BE] dark:border-[#33493B] bg-[#F8F1E3] dark:bg-[#18241D] p-3 text-xs font-mono text-[#1D261F] dark:text-[#F2EAD7]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowPasteModal(false)}
                className="rounded-lg px-4 py-2 text-xs font-semibold text-[#4B554C] dark:text-[#B7C2B6] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handlePasteImport}
                disabled={isImporting}
                className="rounded-lg bg-[#14422C] text-[#FFF9EF] px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                {isImporting ? 'Importing...' : 'Import Dataset'}
              </button>
            </div>
          </div>
        </div>
      )}

      {pendingDelete && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#D4B46A] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] p-5 space-y-3 shadow-xl">
            <h2 className="font-display-serif text-lg font-semibold text-[#1D261F] dark:text-[#F2EAD7]">
              Remove {pendingDelete.nameEnglish}?
            </h2>
            <p className="text-sm text-[#4B554C] dark:text-[#B7C2B6]">
              This removes the installed collection and its {pendingDelete.totalHadithCount} indexed hadith records from local browser storage.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="rounded-lg px-4 py-2 text-xs font-semibold text-[#4B554C] dark:text-[#B7C2B6] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  await db.deleteCollectionCascade(pendingDelete.id);
                  setPendingDelete(null);
                  await onRefreshLibrary();
                }}
                className="rounded-lg bg-[#8C332C] text-white px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const CollectionDetailScreen: React.FC<{
  collection: CollectionRecord | null;
  onBackClick: () => void;
  onBookClick: (bookId: number) => void;
}> = ({ collection, onBackClick, onBookClick }) => {
  const [books, setBooks] = useState<BookRecord[]>([]);

  useEffect(() => {
    if (collection) {
      db.getBooksForCollection(collection.id).then(setBooks);
    }
  }, [collection]);

  return (
    <div className="min-h-screen bg-[#F8F1E3] dark:bg-[#111914] pb-10">
      <header className="sticky top-0 z-30 bg-[#14422C] text-[#FFF9EF] shadow-sm">
        <div className="mx-auto max-w-5xl px-4 h-14 flex items-center gap-3">
          <button
            type="button"
            onClick={onBackClick}
            className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-full hover:bg-white/10 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-display-serif text-lg font-semibold truncate">
            {collection?.nameEnglish ?? 'Collection'}
          </h1>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-4 space-y-4">
        {collection && (
          <div className="rounded-2xl border border-[#D4B46A] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] p-4 space-y-1">
            {collection.compiler && (
              <div className="text-sm font-medium text-[#1D261F] dark:text-[#F2EAD7]">
                Compiler: {collection.compiler}
              </div>
            )}
            {collection.description && (
              <p className="text-xs text-[#4B554C] dark:text-[#B7C2B6]">{collection.description}</p>
            )}
            <div className="text-xs text-[#6F786E] dark:text-[#93A396]">
              Source: {collection.sourceAttribution} ({collection.licenseInfo})
            </div>
          </div>
        )}

        <div className="space-y-2.5">
          {books.map((book) => (
            <button
              key={book.id}
              type="button"
              onClick={() => onBookClick(book.id)}
              className="w-full flex items-center gap-3.5 rounded-xl border border-[#E6D9BE] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] p-3.5 text-left hover:border-[#C8A24B] cursor-pointer"
            >
              <span className="shrink-0 rounded-lg bg-[#14422C] text-[#D9B45A] px-2.5 py-1.5 text-xs font-bold tabular-nums">
                {book.bookNumber}
              </span>
              <div className="flex-1 min-w-0">
                <div className="font-display-serif text-[15px] font-semibold text-[#1D261F] dark:text-[#F2EAD7] truncate">
                  {book.titleEnglish}
                </div>
                {book.titleArabic && (
                  <div className="font-arabic-naskh text-sm text-[#4B554C] dark:text-[#B7C2B6]">
                    {book.titleArabic}
                  </div>
                )}
              </div>
              <ChevronRight className="w-5 h-5 text-[#4B554C] dark:text-[#B7C2B6] shrink-0" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export const BookChaptersScreen: React.FC<{
  bookId: number;
  onBackClick: () => void;
  onHadithClick: (hadithId: number) => void;
}> = ({ bookId, onBackClick, onHadithClick }) => {
  const [chapters, setChapters] = useState<ChapterRecord[]>([]);
  const [selectedChapterId, setSelectedChapterId] = useState<number | null>(null);
  const [hadiths, setHadiths] = useState<HadithWithContext[]>([]);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const pageSize = 30;

  useEffect(() => {
    db.getChaptersForBook(bookId).then(setChapters);
  }, [bookId]);

  useEffect(() => {
    db.getHadithsForBookPaged(bookId, selectedChapterId, pageSize, 0).then((batch) => {
      setHadiths(batch);
      setOffset(batch.length);
      setHasMore(batch.length >= pageSize);
    });
  }, [bookId, selectedChapterId]);

  const loadMore = async () => {
    const next = await db.getHadithsForBookPaged(bookId, selectedChapterId, pageSize, offset);
    setHadiths((prev) => [...prev, ...next]);
    setOffset(offset + next.length);
    setHasMore(next.length >= pageSize);
  };

  return (
    <div className="min-h-screen bg-[#F8F1E3] dark:bg-[#111914] pb-10">
      <header className="sticky top-0 z-30 bg-[#14422C] text-[#FFF9EF] shadow-sm">
        <div className="mx-auto max-w-5xl px-4 h-14 flex items-center gap-3">
          <button
            type="button"
            onClick={onBackClick}
            className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-full hover:bg-white/10 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-display-serif text-lg font-semibold truncate">
            {hadiths[0]?.bookTitleEnglish ?? 'Book & Chapters'}
          </h1>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-4 space-y-4">
        {chapters.length > 0 && (
          <div className="flex gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSelectedChapterId(null)}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium border cursor-pointer ${
                selectedChapterId === null
                  ? 'bg-[#14422C] text-[#FFF9EF] border-[#14422C]'
                  : 'bg-[#FFF9EF] dark:bg-[#1F2E25] text-[#1D261F] dark:text-[#F2EAD7] border-[#E6D9BE] dark:border-[#33493B]'
              }`}
            >
              All Chapters
            </button>
            {chapters.map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => setSelectedChapterId(ch.id)}
                className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium border cursor-pointer ${
                  selectedChapterId === ch.id
                    ? 'bg-[#14422C] text-[#FFF9EF] border-[#14422C]'
                    : 'bg-[#FFF9EF] dark:bg-[#1F2E25] text-[#1D261F] dark:text-[#F2EAD7] border-[#E6D9BE] dark:border-[#33493B]'
                }`}
              >
                {ch.chapterNumber ? `${ch.chapterNumber}. ` : ''}
                {ch.titleEnglish}
              </button>
            ))}
          </div>
        )}

        <div className="space-y-3">
          {hadiths.map((h) => (
            <button
              key={h.id}
              type="button"
              onClick={() => onHadithClick(h.id)}
              className="w-full text-left rounded-xl border border-[#E6D9BE] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] p-4 space-y-2 hover:border-[#C8A24B] cursor-pointer"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#14422C] dark:text-[#D9B45A]">
                  Hadith {h.hadithNumber}
                </span>
                {h.grading && (
                  <span className="text-[#2B6A42] dark:text-[#98D1AE] font-medium">{h.grading}</span>
                )}
              </div>
              {h.arabicText && (
                <p
                  dir="rtl"
                  lang="ar"
                  className="font-arabic-naskh text-lg leading-relaxed text-[#181E19] dark:text-[#F2EAD7] line-clamp-3"
                >
                  {h.arabicText}
                </p>
              )}
              {h.englishText && (
                <p className="text-sm text-[#1D261F] dark:text-[#F2EAD7] line-clamp-4">{h.englishText}</p>
              )}
            </button>
          ))}

          {hasMore && (
            <button
              type="button"
              onClick={loadMore}
              className="w-full rounded-xl border border-[#14422C] dark:border-[#D9B45A] py-2.5 text-sm font-semibold text-[#14422C] dark:text-[#D9B45A] hover:bg-[#14422C]/10 cursor-pointer"
            >
              Load More Hadiths
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
