import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  FolderInput,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import {
  FolderWithCounts,
  HadithWithContext,
  StudyFolderRecord,
} from '../types/hadith';
import * as db from '../db/hadithDb';
import { FolderDuotoneIcon } from '../components/SadaqahIcons';

interface FoldersScreenProps {
  onHadithClick: (hadithId: number) => void;
  onRefreshLibrary: () => Promise<void>;
}

export const FoldersScreen: React.FC<FoldersScreenProps> = ({
  onHadithClick,
  onRefreshLibrary,
}) => {
  const [breadcrumbs, setBreadcrumbs] = useState<StudyFolderRecord[]>([]);
  const currentFolderId = breadcrumbs.length > 0 ? breadcrumbs[breadcrumbs.length - 1].id : null;

  const [allFolders, setAllFolders] = useState<StudyFolderRecord[]>([]);
  const [childFolders, setChildFolders] = useState<FolderWithCounts[]>([]);
  const [folderHadiths, setFolderHadiths] = useState<HadithWithContext[]>([]);
  const [searchInFolder, setSearchInFolder] = useState('');

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingFolder, setEditingFolder] = useState<FolderWithCounts | null>(null);
  const [deletingFolder, setDeletingFolder] = useState<FolderWithCounts | null>(null);
  const [movingFolder, setMovingFolder] = useState<FolderWithCounts | null>(null);
  const [movingHadith, setMovingHadith] = useState<HadithWithContext | null>(null);

  const [dialogName, setDialogName] = useState('');
  const [dialogDesc, setDialogDesc] = useState('');

  const loadFolderState = async () => {
    const [all, children, hadiths] = await Promise.all([
      db.getAllFolders(),
      db.getChildFolders(currentFolderId),
      currentFolderId !== null ? db.getHadithsInFolder(currentFolderId, searchInFolder) : Promise.resolve([]),
    ]);
    setAllFolders(all);
    setChildFolders(children);
    setFolderHadiths(hadiths);
  };

  useEffect(() => {
    loadFolderState();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentFolderId, searchInFolder]);

  return (
    <div className="min-h-screen pb-24 bg-[#F8F1E3] dark:bg-[#111914]">
      <header className="sticky top-0 z-30 bg-[#14422C] text-[#FFF9EF] shadow-sm">
        <div className="mx-auto max-w-5xl px-4 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            {breadcrumbs.length > 0 && (
              <button
                type="button"
                onClick={() => setBreadcrumbs((b) => b.slice(0, -1))}
                aria-label="Up one folder"
                className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-full hover:bg-white/10 cursor-pointer"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}
            <h1 className="font-display-serif text-lg font-semibold truncate">
              {breadcrumbs.length > 0 ? breadcrumbs[breadcrumbs.length - 1].name : 'Study Folders'}
            </h1>
          </div>
          <button
            type="button"
            onClick={() => {
              setDialogName('');
              setDialogDesc('');
              setShowCreateModal(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#D9B45A]/20 text-[#D9B45A] hover:bg-[#D9B45A]/30 px-3 py-1.5 text-xs font-semibold min-h-[38px] cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>{currentFolderId === null ? 'New Folder' : 'New Subfolder'}</span>
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-4 space-y-4">
        {breadcrumbs.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
            <button
              type="button"
              onClick={() => {
                setSearchInFolder('');
                setBreadcrumbs([]);
              }}
              className="shrink-0 rounded-md border border-[#E6D9BE] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] px-2.5 py-1 text-[#1D261F] dark:text-[#F2EAD7] cursor-pointer"
            >
              Root
            </button>
            {breadcrumbs.map((f, idx) => (
              <React.Fragment key={f.id}>
                <ChevronRight className="w-3.5 h-3.5 text-[#6F786E] shrink-0" />
                <button
                  type="button"
                  onClick={() => {
                    setSearchInFolder('');
                    setBreadcrumbs(breadcrumbs.slice(0, idx + 1));
                  }}
                  className={`shrink-0 rounded-md px-2.5 py-1 border cursor-pointer ${
                    idx === breadcrumbs.length - 1
                      ? 'bg-[#14422C] text-[#FFF9EF] border-[#14422C]'
                      : 'bg-[#FFF9EF] dark:bg-[#1F2E25] text-[#1D261F] dark:text-[#F2EAD7] border-[#E6D9BE] dark:border-[#33493B]'
                  }`}
                >
                  {f.name}
                </button>
              </React.Fragment>
            ))}
          </div>
        )}

        {currentFolderId !== null && (
          <div className="flex items-center gap-2 rounded-xl border border-[#E6D9BE] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] px-3.5 h-11">
            <Search className="w-4 h-4 text-[#4B554C] dark:text-[#B7C2B6]" />
            <input
              type="text"
              value={searchInFolder}
              onChange={(e) => setSearchInFolder(e.target.value)}
              placeholder="Search within this folder..."
              className="flex-1 bg-transparent text-sm text-[#1D261F] dark:text-[#F2EAD7] focus:outline-none"
            />
          </div>
        )}

        {childFolders.length === 0 && folderHadiths.length === 0 && (
          <div className="rounded-2xl border border-[#D4B46A] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] p-5 space-y-1.5">
            <h2 className="font-display-serif text-base font-semibold text-[#1D261F] dark:text-[#F2EAD7]">
              {currentFolderId === null ? 'Organise Your Hadith Studies' : 'Empty Study Folder'}
            </h2>
            <p className="text-sm text-[#4B554C] dark:text-[#B7C2B6]">
              Create folders and nested subfolders (such as Aqeedah → Lesson 1 → Tawheed, or Fiqh → Purification → Salah), and add or move hadiths across folders.
            </p>
          </div>
        )}

        <div className="space-y-2.5">
          {childFolders.map((folder) => (
            <div
              key={folder.id}
              className="flex items-center gap-2 rounded-xl border border-[#E6D9BE] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] p-3 hover:border-[#C8A24B]"
            >
              <button
                type="button"
                onClick={() => {
                  const full = allFolders.find((x) => x.id === folder.id);
                  if (full) {
                    setSearchInFolder('');
                    setBreadcrumbs((prev) => [...prev, full]);
                  }
                }}
                className="flex-1 flex items-center gap-3 text-left min-w-0 cursor-pointer"
              >
                <FolderDuotoneIcon size={26} color="#14422C" className="shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="font-display-serif text-[15px] font-semibold text-[#1D261F] dark:text-[#F2EAD7] truncate">
                    {folder.name}
                  </div>
                  <div className="text-xs text-[#4B554C] dark:text-[#B7C2B6]">
                    {folder.subfolderCount} subfolders · {folder.hadithCount} hadiths
                  </div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => {
                  setDialogName(folder.name);
                  setDialogDesc(folder.description);
                  setEditingFolder(folder);
                }}
                aria-label="Rename folder"
                className="p-2 text-[#4B554C] dark:text-[#B7C2B6] hover:text-[#14422C] cursor-pointer"
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setMovingFolder(folder)}
                aria-label="Move folder"
                className="p-2 text-[#4B554C] dark:text-[#B7C2B6] hover:text-[#14422C] cursor-pointer"
              >
                <FolderInput className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setDeletingFolder(folder)}
                aria-label="Delete folder"
                className="p-2 text-[#8C332C] hover:bg-[#8C332C]/10 rounded cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        {folderHadiths.length > 0 && (
          <div className="space-y-2.5 pt-2">
            <h3 className="font-display-serif text-sm font-semibold text-[#1D261F] dark:text-[#F2EAD7]">
              Saved Hadiths ({folderHadiths.length})
            </h3>
            {folderHadiths.map((h) => (
              <div
                key={h.id}
                className="flex items-center gap-2 rounded-xl border border-[#E6D9BE] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] p-3.5"
              >
                <button
                  type="button"
                  onClick={() => onHadithClick(h.id)}
                  className="flex-1 text-left space-y-1 cursor-pointer min-w-0"
                >
                  <div className="text-xs font-semibold text-[#14422C] dark:text-[#D9B45A]">
                    {h.collectionNameEnglish} #{h.hadithNumber}
                  </div>
                  {h.englishText && (
                    <p className="text-sm text-[#1D261F] dark:text-[#F2EAD7] line-clamp-2">
                      {h.englishText}
                    </p>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setMovingHadith(h)}
                  aria-label="Move hadith to another folder"
                  className="p-2 text-[#4B554C] dark:text-[#B7C2B6] hover:text-[#14422C] cursor-pointer"
                >
                  <FolderInput className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (currentFolderId !== null) {
                      await db.removeHadithFromFolder(currentFolderId, h.id);
                      await loadFolderState();
                      await onRefreshLibrary();
                    }
                  }}
                  aria-label="Remove hadith from folder"
                  className="p-2 text-[#8C332C] hover:bg-[#8C332C]/10 rounded cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Folder Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#D4B46A] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] p-5 space-y-3 shadow-xl">
            <h2 className="font-display-serif text-lg font-semibold text-[#1D261F] dark:text-[#F2EAD7]">
              {currentFolderId === null ? 'New Study Folder' : 'New Subfolder'}
            </h2>
            <input
              type="text"
              value={dialogName}
              onChange={(e) => setDialogName(e.target.value)}
              placeholder="Folder Name (e.g. Aqeedah, Lesson 1)"
              className="w-full rounded-lg border border-[#E6D9BE] dark:border-[#33493B] bg-[#F8F1E3] dark:bg-[#18241D] px-3 py-2 text-sm text-[#1D261F] dark:text-[#F2EAD7]"
            />
            <textarea
              value={dialogDesc}
              onChange={(e) => setDialogDesc(e.target.value)}
              rows={2}
              placeholder="Description (optional)"
              className="w-full rounded-lg border border-[#E6D9BE] dark:border-[#33493B] bg-[#F8F1E3] dark:bg-[#18241D] px-3 py-2 text-sm text-[#1D261F] dark:text-[#F2EAD7]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="rounded-lg px-4 py-2 text-xs font-semibold text-[#4B554C] dark:text-[#B7C2B6] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (!dialogName.trim()) return;
                  await db.createFolder(dialogName, dialogDesc, currentFolderId);
                  setShowCreateModal(false);
                  await loadFolderState();
                  await onRefreshLibrary();
                }}
                className="rounded-lg bg-[#14422C] text-[#FFF9EF] px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rename Folder Modal */}
      {editingFolder && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#D4B46A] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] p-5 space-y-3 shadow-xl">
            <h2 className="font-display-serif text-lg font-semibold text-[#1D261F] dark:text-[#F2EAD7]">
              Rename Folder
            </h2>
            <input
              type="text"
              value={dialogName}
              onChange={(e) => setDialogName(e.target.value)}
              placeholder="Folder Name"
              className="w-full rounded-lg border border-[#E6D9BE] dark:border-[#33493B] bg-[#F8F1E3] dark:bg-[#18241D] px-3 py-2 text-sm text-[#1D261F] dark:text-[#F2EAD7]"
            />
            <textarea
              value={dialogDesc}
              onChange={(e) => setDialogDesc(e.target.value)}
              rows={2}
              placeholder="Description"
              className="w-full rounded-lg border border-[#E6D9BE] dark:border-[#33493B] bg-[#F8F1E3] dark:bg-[#18241D] px-3 py-2 text-sm text-[#1D261F] dark:text-[#F2EAD7]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingFolder(null)}
                className="rounded-lg px-4 py-2 text-xs font-semibold text-[#4B554C] dark:text-[#B7C2B6] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (!dialogName.trim()) return;
                  await db.renameFolder(editingFolder.id, dialogName, dialogDesc);
                  setEditingFolder(null);
                  await loadFolderState();
                }}
                className="rounded-lg bg-[#14422C] text-[#FFF9EF] px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Move Folder Modal */}
      {movingFolder && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#D4B46A] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] p-5 space-y-3 shadow-xl">
            <h2 className="font-display-serif text-lg font-semibold text-[#1D261F] dark:text-[#F2EAD7]">
              Move &ldquo;{movingFolder.name}&rdquo;
            </h2>
            <p className="text-xs text-[#4B554C] dark:text-[#B7C2B6]">
              Select a destination folder (circular moves are ignored):
            </p>
            <div className="max-h-56 overflow-y-auto space-y-1">
              <button
                type="button"
                onClick={async () => {
                  await db.moveFolder(movingFolder.id, null);
                  setMovingFolder(null);
                  await loadFolderState();
                }}
                className="w-full text-left rounded-lg px-3 py-2 text-sm text-[#14422C] dark:text-[#D9B45A] hover:bg-[#F8F1E3] dark:hover:bg-[#18241D] cursor-pointer"
              >
                Root (Top Level)
              </button>
              {allFolders
                .filter((f) => f.id !== movingFolder.id)
                .map((dest) => (
                  <button
                    key={dest.id}
                    type="button"
                    onClick={async () => {
                      await db.moveFolder(movingFolder.id, dest.id);
                      setMovingFolder(null);
                      await loadFolderState();
                    }}
                    className="w-full text-left rounded-lg px-3 py-2 text-sm text-[#1D261F] dark:text-[#F2EAD7] hover:bg-[#F8F1E3] dark:hover:bg-[#18241D] cursor-pointer"
                  >
                    {dest.name}
                  </button>
                ))}
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setMovingFolder(null)}
                className="rounded-lg px-4 py-2 text-xs font-semibold text-[#4B554C] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Move Hadith Between Folders Modal */}
      {movingHadith && currentFolderId !== null && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#D4B46A] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] p-5 space-y-3 shadow-xl">
            <h2 className="font-display-serif text-lg font-semibold text-[#1D261F] dark:text-[#F2EAD7]">
              Move Hadith #{movingHadith.hadithNumber}
            </h2>
            <div className="max-h-56 overflow-y-auto space-y-1">
              {allFolders.filter((f) => f.id !== currentFolderId).length === 0 ? (
                <p className="text-xs text-[#4B554C] dark:text-[#B7C2B6]">
                  Create another folder first to move this hadith into it.
                </p>
              ) : (
                allFolders
                  .filter((f) => f.id !== currentFolderId)
                  .map((dest) => (
                    <button
                      key={dest.id}
                      type="button"
                      onClick={async () => {
                        await db.moveHadithBetweenFolders(movingHadith.id, currentFolderId, dest.id);
                        setMovingHadith(null);
                        await loadFolderState();
                      }}
                      className="w-full text-left rounded-lg px-3 py-2 text-sm text-[#1D261F] dark:text-[#F2EAD7] hover:bg-[#F8F1E3] dark:hover:bg-[#18241D] cursor-pointer"
                    >
                      {dest.name}
                    </button>
                  ))
              )}
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setMovingHadith(null)}
                className="rounded-lg px-4 py-2 text-xs font-semibold text-[#4B554C] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Folder Confirmation */}
      {deletingFolder && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#D4B46A] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] p-5 space-y-3 shadow-xl">
            <h2 className="font-display-serif text-lg font-semibold text-[#1D261F] dark:text-[#F2EAD7]">
              Delete &ldquo;{deletingFolder.name}&rdquo;?
            </h2>
            <p className="text-sm text-[#4B554C] dark:text-[#B7C2B6]">
              Deleting this folder permanently removes {deletingFolder.subfolderCount} direct subfolder(s) and unlinks {deletingFolder.hadithCount} hadith reference(s) from this folder. The underlying hadiths, bookmarks, and personal study notes are NOT deleted.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeletingFolder(null)}
                className="rounded-lg px-4 py-2 text-xs font-semibold text-[#4B554C] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  await db.deleteFolderCascade(deletingFolder.id);
                  setDeletingFolder(null);
                  await loadFolderState();
                  await onRefreshLibrary();
                }}
                className="rounded-lg bg-[#8C332C] text-white px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                Delete Folder
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
