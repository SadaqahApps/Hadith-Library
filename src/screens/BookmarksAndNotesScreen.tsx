import React, { useEffect, useState } from 'react';
import { ArrowLeft, Pencil, Search, Trash2 } from 'lucide-react';
import { HadithWithContext, NoteWithHadithSummary } from '../types/hadith';
import * as db from '../db/hadithDb';

interface BookmarksAndNotesScreenProps {
  onBackClick: () => void;
  onHadithClick: (hadithId: number) => void;
  onRefreshLibrary: () => Promise<void>;
}

export const BookmarksAndNotesScreen: React.FC<BookmarksAndNotesScreenProps> = ({
  onBackClick,
  onHadithClick,
  onRefreshLibrary,
}) => {
  const [tab, setTab] = useState<'BOOKMARKS' | 'NOTES'>('BOOKMARKS');
  const [filterQuery, setFilterQuery] = useState('');
  const [bookmarks, setBookmarks] = useState<HadithWithContext[]>([]);
  const [notes, setNotes] = useState<NoteWithHadithSummary[]>([]);

  const [editingNote, setEditingNote] = useState<NoteWithHadithSummary | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');

  const loadData = async () => {
    const [bms, ns] = await Promise.all([
      db.getBookmarkedHadiths(filterQuery),
      db.getAllNotesWithSummary(filterQuery),
    ]);
    setBookmarks(bms);
    setNotes(ns);
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterQuery]);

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
          <h1 className="font-display-serif text-lg font-semibold">Bookmarks & Study Notes</h1>
        </div>
      </header>

      <div className="bg-[#FFF9EF] dark:bg-[#1F2E25] border-b border-[#E6D9BE] dark:border-[#33493B]">
        <div className="mx-auto max-w-5xl grid grid-cols-2">
          <button
            type="button"
            onClick={() => setTab('BOOKMARKS')}
            className={`py-3 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
              tab === 'BOOKMARKS'
                ? 'border-[#14422C] text-[#14422C] dark:border-[#D9B45A] dark:text-[#D9B45A]'
                : 'border-transparent text-[#4B554C] dark:text-[#B7C2B6]'
            }`}
          >
            Bookmarks ({bookmarks.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('NOTES')}
            className={`py-3 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
              tab === 'NOTES'
                ? 'border-[#14422C] text-[#14422C] dark:border-[#D9B45A] dark:text-[#D9B45A]'
                : 'border-transparent text-[#4B554C] dark:text-[#B7C2B6]'
            }`}
          >
            Notes ({notes.length})
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-4 space-y-4">
        <div className="flex items-center gap-2 rounded-xl border border-[#E6D9BE] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] px-3.5 h-11">
          <Search className="w-4 h-4 text-[#4B554C] dark:text-[#B7C2B6]" />
          <input
            type="text"
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            placeholder="Search saved bookmarks & notes..."
            className="flex-1 bg-transparent text-sm text-[#1D261F] dark:text-[#F2EAD7] focus:outline-none"
          />
        </div>

        {tab === 'BOOKMARKS' ? (
          bookmarks.length === 0 ? (
            <div className="rounded-xl border border-[#E6D9BE] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] p-5">
              <h2 className="font-display-serif text-base font-semibold text-[#1D261F] dark:text-[#F2EAD7]">
                No Bookmarked Hadiths
              </h2>
              <p className="mt-1 text-sm text-[#4B554C] dark:text-[#B7C2B6]">
                Bookmark any hadith while reading to access it offline here. Removing a bookmark preserves your notes.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {bookmarks.map((h) => (
                <div
                  key={h.id}
                  className="rounded-xl border border-[#E6D9BE] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] p-4 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => onHadithClick(h.id)}
                      className="text-xs font-semibold text-[#14422C] dark:text-[#D9B45A] cursor-pointer"
                    >
                      {h.collectionNameEnglish} #{h.hadithNumber}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await db.setBookmarked(h.id, false);
                        await loadData();
                        await onRefreshLibrary();
                      }}
                      aria-label="Remove bookmark"
                      className="p-2 text-[#8C332C] hover:bg-[#8C332C]/10 rounded cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => onHadithClick(h.id)}
                    className="w-full text-left space-y-1.5 cursor-pointer"
                  >
                    {h.arabicText && (
                      <p dir="rtl" lang="ar" className="font-arabic-naskh text-base text-[#181E19] dark:text-[#F2EAD7] line-clamp-2">
                        {h.arabicText}
                      </p>
                    )}
                    {h.englishText && (
                      <p className="text-sm text-[#1D261F] dark:text-[#F2EAD7] line-clamp-3">{h.englishText}</p>
                    )}
                  </button>
                </div>
              ))}
            </div>
          )
        ) : notes.length === 0 ? (
          <div className="rounded-xl border border-[#E6D9BE] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] p-5">
            <h2 className="font-display-serif text-base font-semibold text-[#1D261F] dark:text-[#F2EAD7]">
              No Personal Study Notes
            </h2>
            <p className="mt-1 text-sm text-[#4B554C] dark:text-[#B7C2B6]">
              Add personal reflections and benefits inside any Hadith Reader screen.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {notes.map((n) => (
              <div
                key={n.noteId}
                className="flex items-start gap-2 rounded-xl border border-[#E6D9BE] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] p-4"
              >
                <button
                  type="button"
                  onClick={() => onHadithClick(n.hadithId)}
                  className="flex-1 text-left space-y-1 cursor-pointer"
                >
                  <div className="text-sm font-semibold text-[#1D261F] dark:text-[#F2EAD7]">{n.title}</div>
                  <div className="text-xs text-[#C8A24B]">
                    {n.collectionName} #{n.hadithNumber}
                  </div>
                  <p className="text-sm text-[#4B554C] dark:text-[#B7C2B6] line-clamp-4">{n.content}</p>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingNote(n);
                    setEditTitle(n.title);
                    setEditContent(n.content);
                  }}
                  aria-label="Edit note"
                  className="p-2 text-[#4B554C] dark:text-[#B7C2B6] hover:text-[#14422C] cursor-pointer"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await db.deleteNote(n.noteId);
                    await loadData();
                    await onRefreshLibrary();
                  }}
                  aria-label="Delete note"
                  className="p-2 text-[#8C332C] hover:bg-[#8C332C]/10 rounded cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {editingNote && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#D4B46A] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] p-5 space-y-3 shadow-xl">
            <h2 className="font-display-serif text-lg font-semibold text-[#1D261F] dark:text-[#F2EAD7]">
              Edit Study Note
            </h2>
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              placeholder="Title"
              className="w-full rounded-lg border border-[#E6D9BE] dark:border-[#33493B] bg-[#F8F1E3] dark:bg-[#18241D] px-3 py-2 text-sm text-[#1D261F] dark:text-[#F2EAD7]"
            />
            <textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              rows={4}
              placeholder="Note Content"
              className="w-full rounded-lg border border-[#E6D9BE] dark:border-[#33493B] bg-[#F8F1E3] dark:bg-[#18241D] px-3 py-2 text-sm text-[#1D261F] dark:text-[#F2EAD7]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingNote(null)}
                className="rounded-lg px-4 py-2 text-xs font-semibold text-[#4B554C] dark:text-[#B7C2B6] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (!editContent.trim()) return;
                  await db.saveNote(editingNote.hadithId, editTitle, editContent, editingNote.noteId);
                  setEditingNote(null);
                  await loadData();
                  await onRefreshLibrary();
                }}
                className="rounded-lg bg-[#14422C] text-[#FFF9EF] px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
