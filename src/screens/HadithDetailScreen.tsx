import React, { useEffect, useState } from 'react';
import { ArrowLeft, Copy, Pencil, Plus, Share2, Trash2 } from 'lucide-react';
import {
  HadithWithContext,
  NoteRecord,
  StudyFolderRecord,
  UserPreferencesRecord,
} from '../types/hadith';
import * as db from '../db/hadithDb';
import { stripArabicDiacritics } from '../utils/arabicNormalizer';
import { RosetteDivider } from '../components/GeometricDecorations';
import {
  BookmarkDuotoneIcon,
  FolderDuotoneIcon,
  MemoriseMindIcon,
} from '../components/SadaqahIcons';

interface HadithDetailScreenProps {
  hadithId: number;
  preferences: UserPreferencesRecord;
  onBackClick: () => void;
  onMemoriseClick: (hadithId: number) => void;
  onRefreshLibrary: () => Promise<void>;
  onToast: (msg: string) => void;
}

export const HadithDetailScreen: React.FC<HadithDetailScreenProps> = ({
  hadithId,
  preferences,
  onBackClick,
  onMemoriseClick,
  onRefreshLibrary,
  onToast,
}) => {
  const [hadith, setHadith] = useState<HadithWithContext | null>(null);
  const [notes, setNotes] = useState<NoteRecord[]>([]);
  const [allFolders, setAllFolders] = useState<StudyFolderRecord[]>([]);
  const [assignedFolderIds, setAssignedFolderIds] = useState<number[]>([]);

  const [showFolderModal, setShowFolderModal] = useState(false);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState(0);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');

  const loadData = async () => {
    const [h, n, f, assigned] = await Promise.all([
      db.getHadithById(hadithId),
      db.getNotesForHadith(hadithId),
      db.getAllFolders(),
      db.getFolderIdsForHadith(hadithId),
    ]);
    setHadith(h);
    setNotes(n);
    setAllFolders(f);
    setAssignedFolderIds(assigned);
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hadithId]);

  const arabicFontClass =
    preferences.arabicFontChoice === 'CLEAN_MODERN'
      ? 'font-arabic-modern'
      : preferences.arabicFontChoice === 'MANUSCRIPT'
      ? 'font-arabic-manuscript'
      : 'font-arabic-naskh';

  const isCompact = preferences.readingLayout === 'COMPACT';

  const buildShareText = (h: HadithWithContext) =>
    [
      h.arabicText,
      h.englishText,
      `${h.collectionNameEnglish} #${h.hadithNumber} (${h.bookTitleEnglish})${
        h.grading ? ` — ${h.grading}${h.gradingScholar ? ` (${h.gradingScholar})` : ''}` : ''
      }`,
    ]
      .filter(Boolean)
      .join('\n\n');

  const handleToggleBookmark = async () => {
    if (!hadith) return;
    await db.setBookmarked(hadith.id, !hadith.isBookmarked);
    onToast(hadith.isBookmarked ? 'Bookmark removed (personal notes preserved).' : 'Hadith bookmarked.');
    await loadData();
    await onRefreshLibrary();
  };

  const handleShare = async () => {
    if (!hadith) return;
    const text = buildShareText(hadith);
    if (navigator.share) {
      try {
        await navigator.share({ title: `${hadith.collectionNameEnglish} #${hadith.hadithNumber}`, text });
        return;
      } catch {
        // Fallback to copy
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      onToast('Hadith copied for sharing.');
    } catch {
      onToast('Clipboard unavailable in this browser.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F1E3] dark:bg-[#111914] pb-12">
      <header className="sticky top-0 z-30 bg-[#14422C] text-[#FFF9EF] shadow-sm">
        <div className="mx-auto max-w-5xl px-4 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBackClick}
              className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-full hover:bg-white/10 cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="font-display-serif text-base sm:text-lg font-semibold truncate">
              {hadith ? `${hadith.collectionNameEnglish} #${hadith.hadithNumber}` : 'Hadith Reader'}
            </h1>
          </div>

          {hadith && (
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleToggleBookmark}
                aria-label="Toggle bookmark"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-white/10 cursor-pointer"
              >
                <BookmarkDuotoneIcon
                  size={20}
                  color={hadith.isBookmarked ? '#D9B45A' : '#FFF9EF'}
                />
              </button>
              <button
                type="button"
                onClick={handleShare}
                aria-label="Share Hadith"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-white/10 cursor-pointer"
              >
                <Share2 className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      </header>

      {!hadith ? (
        <div className="mx-auto max-w-5xl px-4 py-12 text-center text-sm text-[#4B554C] dark:text-[#B7C2B6]">
          Hadith record unavailable.
        </div>
      ) : (
        <div className={`mx-auto max-w-5xl px-4 sm:px-6 py-5 ${isCompact ? 'space-y-3' : 'space-y-4'}`}>
          {/* Collection, Book & Chapter, Hadith Number */}
          <div className="rounded-2xl border border-[#D4B46A] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] p-4 space-y-1">
            <div className="font-display-serif text-base font-bold text-[#14422C] dark:text-[#D9B45A]">
              {hadith.collectionNameEnglish}
            </div>
            <div className="text-sm text-[#1D261F] dark:text-[#F2EAD7]">
              Book {hadith.bookNumber}: {hadith.bookTitleEnglish}
            </div>
            {hadith.chapterTitleEnglish && (
              <div className="text-xs text-[#4B554C] dark:text-[#B7C2B6]">
                Chapter {hadith.chapterNumber ?? ''}: {hadith.chapterTitleEnglish}
              </div>
            )}
            <div className="text-xs font-medium text-[#4B554C] dark:text-[#B7C2B6]">
              Hadith Number: {hadith.hadithNumber}
              {hadith.topics ? ` · Topics: ${hadith.topics}` : ''}
            </div>
          </div>

          {/* Arabic & English Reading Surface */}
          <div
            className={`rounded-2xl border border-[#E6D9BE] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] ${
              isCompact ? 'p-4 space-y-3' : 'p-6 space-y-4'
            }`}
          >
            {hadith.arabicText && (
              <p
                dir="rtl"
                lang="ar"
                className={`${arabicFontClass} text-[#181E19] dark:text-[#F2EAD7]`}
                style={{
                  fontSize: `${preferences.arabicFontSizeSp}px`,
                  lineHeight: isCompact ? 1.68 : 1.85,
                }}
              >
                {preferences.showArabicDiacritics
                  ? hadith.arabicText
                  : stripArabicDiacritics(hadith.arabicText)}
              </p>
            )}

            {hadith.arabicText && hadith.englishText && <RosetteDivider />}

            {hadith.narrator && (
              <div className="text-xs sm:text-sm font-semibold text-[#14422C] dark:text-[#D9B45A]">
                Narrator: {hadith.narrator}
              </div>
            )}

            {hadith.englishText && (
              <p
                className="font-display-serif text-[#1D261F] dark:text-[#F2EAD7]"
                style={{
                  fontSize: `${preferences.englishFontSizeSp}px`,
                  lineHeight: isCompact ? 1.45 : 1.62,
                }}
              >
                {hadith.englishText}
              </p>
            )}
          </div>

          {/* Authenticity & Source Reference */}
          <div className="rounded-2xl border border-[#E6D9BE] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] p-4 space-y-1.5">
            <h2 className="font-display-serif text-sm font-semibold text-[#1D261F] dark:text-[#F2EAD7]">
              Reference & Authenticity
            </h2>
            <p className="text-xs text-[#4B554C] dark:text-[#B7C2B6]">
              Full Reference:{' '}
              {hadith.collectionReference ??
                `${hadith.collectionNameEnglish}, Book ${hadith.bookNumber}, Hadith ${hadith.hadithNumber}`}
            </p>
            {hadith.grading ? (
              <p className="text-xs font-medium text-[#2B6A42] dark:text-[#98D1AE]">
                Authenticity: {hadith.grading}
                {hadith.gradingScholar
                  ? ` — Graded by ${hadith.gradingScholar}`
                  : ' — Grading source unrecorded in dataset'}
              </p>
            ) : (
              <p className="text-xs text-[#6F786E] dark:text-[#93A396]">
                Authenticity Grading: Not recorded in installed source dataset.
              </p>
            )}
            {hadith.sourceProvenance && (
              <p className="text-[11px] text-[#6F786E] dark:text-[#93A396]">
                Dataset Provenance: {hadith.sourceProvenance}
              </p>
            )}
          </div>

          {/* Study Actions */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleToggleBookmark}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4B46A] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] px-3.5 py-2 text-xs font-semibold text-[#1D261F] dark:text-[#F2EAD7] min-h-[40px] cursor-pointer"
            >
              <BookmarkDuotoneIcon
                size={15}
                color={hadith.isBookmarked ? '#C8A24B' : '#14422C'}
              />
              <span>{hadith.isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowFolderModal(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4B46A] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] px-3.5 py-2 text-xs font-semibold text-[#1D261F] dark:text-[#F2EAD7] min-h-[40px] cursor-pointer"
            >
              <FolderDuotoneIcon size={15} color="#14422C" />
              <span>Folders ({assignedFolderIds.length})</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setEditingNoteId(0);
                setNoteTitle('');
                setNoteContent('');
                setShowNoteModal(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4B46A] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] px-3.5 py-2 text-xs font-semibold text-[#1D261F] dark:text-[#F2EAD7] min-h-[40px] cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#14422C] dark:text-[#D9B45A]" />
              <span>Add Note</span>
            </button>

            <button
              type="button"
              onClick={() => onMemoriseClick(hadith.id)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4B46A] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] px-3.5 py-2 text-xs font-semibold text-[#1D261F] dark:text-[#F2EAD7] min-h-[40px] cursor-pointer"
            >
              <MemoriseMindIcon size={15} color="#14422C" />
              <span>Memorise</span>
            </button>

            <button
              type="button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(buildShareText(hadith));
                  onToast('Hadith copied to clipboard.');
                } catch {
                  onToast('Clipboard unavailable in this browser.');
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4B46A] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] px-3.5 py-2 text-xs font-semibold text-[#1D261F] dark:text-[#F2EAD7] min-h-[40px] cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5 text-[#14422C] dark:text-[#D9B45A]" />
              <span>Copy Text</span>
            </button>
          </div>

          {/* Personal Notes */}
          <div className="rounded-2xl border border-[#E6D9BE] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display-serif text-sm font-semibold text-[#1D261F] dark:text-[#F2EAD7]">
                Personal Study Notes ({notes.length})
              </h2>
              <button
                type="button"
                onClick={() => {
                  setEditingNoteId(0);
                  setNoteTitle('');
                  setNoteContent('');
                  setShowNoteModal(true);
                }}
                className="text-xs font-semibold text-[#14422C] dark:text-[#D9B45A] cursor-pointer"
              >
                New Note
              </button>
            </div>

            {notes.length === 0 ? (
              <p className="text-xs text-[#6F786E] dark:text-[#93A396]">
                No study notes added for this hadith yet.
              </p>
            ) : (
              <div className="space-y-2">
                {notes.map((n) => (
                  <div
                    key={n.id}
                    className="flex items-start gap-2 rounded-xl border border-[#E6D9BE] dark:border-[#33493B] bg-[#F8F1E3] dark:bg-[#18241D] p-3"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-semibold text-[#1D261F] dark:text-[#F2EAD7]">
                        {n.title}
                      </div>
                      <p className="mt-1 text-xs text-[#4B554C] dark:text-[#B7C2B6] whitespace-pre-wrap">
                        {n.content}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingNoteId(n.id);
                        setNoteTitle(n.title);
                        setNoteContent(n.content);
                        setShowNoteModal(true);
                      }}
                      aria-label="Edit note"
                      className="p-2 text-[#4B554C] dark:text-[#B7C2B6] hover:text-[#14422C] cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await db.deleteNote(n.id);
                        await loadData();
                        await onRefreshLibrary();
                      }}
                      aria-label="Delete note"
                      className="p-2 text-[#8C332C] hover:bg-[#8C332C]/10 rounded cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Assign to Folders Modal */}
      {showFolderModal && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#D4B46A] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] p-5 space-y-3 shadow-xl">
            <h2 className="font-display-serif text-lg font-semibold text-[#1D261F] dark:text-[#F2EAD7]">
              Add to Study Folders
            </h2>
            {allFolders.length === 0 ? (
              <p className="text-sm text-[#4B554C] dark:text-[#B7C2B6]">
                No study folders exist yet. Create a folder in the Folders tab first.
              </p>
            ) : (
              <div className="max-h-64 overflow-y-auto space-y-1.5">
                {allFolders.map((folder) => {
                  const checked = assignedFolderIds.includes(folder.id);
                  return (
                    <label
                      key={folder.id}
                      className="flex items-center gap-2.5 rounded-lg px-2 py-2 hover:bg-[#F8F1E3] dark:hover:bg-[#18241D] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={async (e) => {
                          if (e.target.checked) {
                            await db.addHadithToFolder(folder.id, hadithId);
                          } else {
                            await db.removeHadithFromFolder(folder.id, hadithId);
                          }
                          await loadData();
                          await onRefreshLibrary();
                        }}
                        className="h-4 w-4 accent-[#14422C]"
                      />
                      <span className="text-sm text-[#1D261F] dark:text-[#F2EAD7]">{folder.name}</span>
                    </label>
                  );
                })}
              </div>
            )}
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowFolderModal(false)}
                className="rounded-lg bg-[#14422C] text-[#FFF9EF] px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Note Modal */}
      {showNoteModal && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#D4B46A] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] p-5 space-y-3 shadow-xl">
            <h2 className="font-display-serif text-lg font-semibold text-[#1D261F] dark:text-[#F2EAD7]">
              {editingNoteId === 0 ? 'Add Study Note' : 'Edit Study Note'}
            </h2>
            <input
              type="text"
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              placeholder="Note Title"
              className="w-full rounded-lg border border-[#E6D9BE] dark:border-[#33493B] bg-[#F8F1E3] dark:bg-[#18241D] px-3 py-2 text-sm text-[#1D261F] dark:text-[#F2EAD7]"
            />
            <textarea
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              rows={4}
              placeholder="Reflection / Scholarly Benefit"
              className="w-full rounded-lg border border-[#E6D9BE] dark:border-[#33493B] bg-[#F8F1E3] dark:bg-[#18241D] px-3 py-2 text-sm text-[#1D261F] dark:text-[#F2EAD7]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowNoteModal(false)}
                className="rounded-lg px-4 py-2 text-xs font-semibold text-[#4B554C] dark:text-[#B7C2B6] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (!noteContent.trim()) return;
                  await db.saveNote(hadithId, noteTitle, noteContent, editingNoteId);
                  setShowNoteModal(false);
                  await loadData();
                  await onRefreshLibrary();
                }}
                className="rounded-lg bg-[#14422C] text-[#FFF9EF] px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                Save Note
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
