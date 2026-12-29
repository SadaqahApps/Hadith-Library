import React, { useEffect, useState } from 'react';
import { ArrowLeft, Search, X } from 'lucide-react';
import {
  BookRecord,
  CollectionRecord,
  HadithSearchResult,
  SearchFilter,
} from '../types/hadith';
import * as db from '../db/hadithDb';

interface SearchScreenProps {
  initialQuery: string;
  openAdvancedInitially: boolean;
  collections: CollectionRecord[];
  onBackClick: () => void;
  onHadithClick: (id: number) => void;
}

export const SearchScreen: React.FC<SearchScreenProps> = ({
  initialQuery,
  openAdvancedInitially,
  collections,
  onBackClick,
  onHadithClick,
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [narratorFilter, setNarratorFilter] = useState('');
  const [topicFilter, setTopicFilter] = useState('');
  const [selectedCollectionId, setSelectedCollectionId] = useState<number | null>(null);
  const [selectedBookId, setSelectedBookId] = useState<number | null>(null);
  const [exactPhraseOnly, setExactPhraseOnly] = useState(false);
  const [showAdvancedPanel, setShowAdvancedPanel] = useState(openAdvancedInitially);

  const [availableBooks, setAvailableBooks] = useState<BookRecord[]>([]);
  const [distinctTopics, setDistinctTopics] = useState<string[]>([]);
  const [results, setResults] = useState<HadithSearchResult[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const pageSize = 40;

  const buildFilter = (): SearchFilter => ({
    query,
    collectionId: selectedCollectionId,
    bookId: selectedBookId,
    narratorQuery: narratorFilter,
    topicQuery: topicFilter,
    exactPhraseOnly,
  });

  const executeSearch = async () => {
    const batch = await db.searchHadiths(buildFilter(), pageSize, 0);
    setResults(batch);
    setOffset(batch.length);
    setHasMore(batch.length >= pageSize);
    setHasSearched(true);
  };

  const loadMore = async () => {
    const next = await db.searchHadiths(buildFilter(), pageSize, offset);
    const seen = new Set(results.map((r) => r.hadith.id));
    setResults([...results, ...next.filter((r) => !seen.has(r.hadith.id))]);
    setOffset(offset + next.length);
    setHasMore(next.length >= pageSize);
  };

  useEffect(() => {
    db.getDistinctTopics().then(setDistinctTopics);
    if (initialQuery.trim()) {
      executeSearch();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setSelectedBookId(null);
    if (selectedCollectionId !== null) {
      db.getBooksForCollection(selectedCollectionId).then(setAvailableBooks);
    } else {
      setAvailableBooks([]);
    }
  }, [selectedCollectionId]);

  return (
    <div className="min-h-screen bg-[#F8F1E3] dark:bg-[#111914] pb-10">
      <header className="sticky top-0 z-30 bg-[#14422C] text-[#FFF9EF] shadow-sm">
        <div className="mx-auto max-w-5xl px-4 h-14 flex items-center gap-3">
          <button
            type="button"
            onClick={onBackClick}
            aria-label="Back"
            className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-full hover:bg-white/10 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-display-serif text-lg font-semibold truncate">
            {showAdvancedPanel ? 'Advanced Search' : 'Search Hadith Library'}
          </h1>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-4 space-y-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            executeSearch();
          }}
          className="space-y-3"
        >
          <div className="flex items-center gap-2 rounded-xl border border-[#D4B46A] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] px-3.5 h-12">
            <Search className="w-4 h-4 text-[#14422C] dark:text-[#D9B45A] shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Arabic, English, Hadith #, or Narrator..."
              className="flex-1 bg-transparent text-sm text-[#1D261F] dark:text-[#F2EAD7] placeholder-[#6F786E] focus:outline-none min-w-0"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="p-1.5 text-[#6F786E] hover:text-[#1D261F] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setShowAdvancedPanel((v) => !v)}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold border transition-colors min-h-[40px] cursor-pointer ${
                showAdvancedPanel
                  ? 'bg-[#14422C] text-[#FFF9EF] border-[#14422C]'
                  : 'bg-[#FFF9EF] dark:bg-[#1F2E25] text-[#1D261F] dark:text-[#F2EAD7] border-[#E6D9BE] dark:border-[#33493B]'
              }`}
            >
              {showAdvancedPanel ? 'Hide Filters' : 'Advanced Filters'}
            </button>

            <button
              type="submit"
              className="rounded-lg bg-[#14422C] hover:bg-[#1E4D36] text-[#FFF9EF] px-6 py-2 text-sm font-semibold min-h-[40px] transition-colors cursor-pointer"
            >
              Search
            </button>
          </div>
        </form>

        {showAdvancedPanel && (
          <div className="rounded-2xl border border-[#E6D9BE] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] p-4 space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#4B554C] dark:text-[#B7C2B6] mb-1">
                  Narrator
                </label>
                <input
                  type="text"
                  value={narratorFilter}
                  onChange={(e) => setNarratorFilter(e.target.value)}
                  placeholder="e.g. Abu Hurairah"
                  className="w-full rounded-lg border border-[#E6D9BE] dark:border-[#33493B] bg-[#F8F1E3] dark:bg-[#18241D] px-3 py-2 text-sm text-[#1D261F] dark:text-[#F2EAD7]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4B554C] dark:text-[#B7C2B6] mb-1">
                  Topic / Subject
                </label>
                <input
                  type="text"
                  value={topicFilter}
                  onChange={(e) => setTopicFilter(e.target.value)}
                  placeholder="e.g. Intention, Prayer, Knowledge"
                  className="w-full rounded-lg border border-[#E6D9BE] dark:border-[#33493B] bg-[#F8F1E3] dark:bg-[#18241D] px-3 py-2 text-sm text-[#1D261F] dark:text-[#F2EAD7]"
                />
              </div>
            </div>

            {distinctTopics.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {distinctTopics.slice(0, 10).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTopicFilter(topicFilter === t ? '' : t)}
                    className={`rounded-md px-2.5 py-1 text-xs border cursor-pointer ${
                      topicFilter.toLowerCase() === t.toLowerCase()
                        ? 'bg-[#14422C] text-[#FFF9EF] border-[#14422C]'
                        : 'bg-[#F8F1E3] dark:bg-[#18241D] text-[#4B554C] dark:text-[#B7C2B6] border-[#E6D9BE] dark:border-[#33493B]'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            )}

            {collections.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-[#1D261F] dark:text-[#F2EAD7]">Collection</div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSelectedCollectionId(null)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium border cursor-pointer ${
                      selectedCollectionId === null
                        ? 'bg-[#14422C] text-[#FFF9EF] border-[#14422C]'
                        : 'bg-[#F8F1E3] dark:bg-[#18241D] text-[#1D261F] dark:text-[#F2EAD7] border-[#E6D9BE] dark:border-[#33493B]'
                    }`}
                  >
                    All
                  </button>
                  {collections.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setSelectedCollectionId(c.id)}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium border cursor-pointer ${
                        selectedCollectionId === c.id
                          ? 'bg-[#14422C] text-[#FFF9EF] border-[#14422C]'
                          : 'bg-[#F8F1E3] dark:bg-[#18241D] text-[#1D261F] dark:text-[#F2EAD7] border-[#E6D9BE] dark:border-[#33493B]'
                      }`}
                    >
                      {c.nameEnglish}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {availableBooks.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-[#1D261F] dark:text-[#F2EAD7]">Book</div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSelectedBookId(null)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium border cursor-pointer ${
                      selectedBookId === null
                        ? 'bg-[#14422C] text-[#FFF9EF] border-[#14422C]'
                        : 'bg-[#F8F1E3] dark:bg-[#18241D] text-[#1D261F] dark:text-[#F2EAD7] border-[#E6D9BE] dark:border-[#33493B]'
                    }`}
                  >
                    All Books
                  </button>
                  {availableBooks.slice(0, 10).map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setSelectedBookId(b.id)}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium border cursor-pointer ${
                        selectedBookId === b.id
                          ? 'bg-[#14422C] text-[#FFF9EF] border-[#14422C]'
                          : 'bg-[#F8F1E3] dark:bg-[#18241D] text-[#1D261F] dark:text-[#F2EAD7] border-[#E6D9BE] dark:border-[#33493B]'
                      }`}
                    >
                      {b.bookNumber}. {b.titleEnglish}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <label className="flex items-center justify-between gap-3 pt-1 cursor-pointer">
              <div>
                <div className="text-xs font-semibold text-[#1D261F] dark:text-[#F2EAD7]">
                  Exact phrase / number only
                </div>
                <div className="text-[11px] text-[#4B554C] dark:text-[#B7C2B6]">
                  Excludes broader keyword matches
                </div>
              </div>
              <input
                type="checkbox"
                checked={exactPhraseOnly}
                onChange={(e) => setExactPhraseOnly(e.target.checked)}
                className="h-4 w-4 accent-[#14422C]"
              />
            </label>
          </div>
        )}

        {hasSearched && results.length === 0 ? (
          <div className="rounded-xl border border-[#E6D9BE] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] p-5">
            <h2 className="font-display-serif text-base font-semibold text-[#1D261F] dark:text-[#F2EAD7]">
              No matching hadiths found
            </h2>
            <p className="mt-1 text-sm text-[#4B554C] dark:text-[#B7C2B6]">
              Verify that the desired collection dataset is installed or broaden your search terms.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {results.map((item) => (
              <button
                key={item.hadith.id}
                type="button"
                onClick={() => onHadithClick(item.hadith.id)}
                className="w-full text-left rounded-xl border border-[#E6D9BE] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] p-4 hover:border-[#C8A24B] transition-colors space-y-2 cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[#14422C] dark:text-[#D9B45A]">
                    {item.hadith.collectionNameEnglish} #{item.hadith.hadithNumber}
                  </span>
                  <span
                    className={`font-medium ${
                      item.matchType === 'EXACT'
                        ? 'text-[#14422C] dark:text-[#D9B45A]'
                        : 'text-[#4B554C] dark:text-[#B7C2B6]'
                    }`}
                  >
                    {item.matchType === 'EXACT' ? 'Exact Match' : 'Broader Match'}
                  </span>
                </div>
                <div className="text-xs text-[#4B554C] dark:text-[#B7C2B6] truncate">
                  {item.hadith.bookTitleEnglish}
                  {item.hadith.chapterTitleEnglish ? ` · ${item.hadith.chapterTitleEnglish}` : ''}
                </div>
                {item.hadith.arabicText && (
                  <p
                    dir="rtl"
                    lang="ar"
                    className="font-arabic-naskh text-lg leading-relaxed text-[#181E19] dark:text-[#F2EAD7] line-clamp-2"
                  >
                    {item.hadith.arabicText}
                  </p>
                )}
                {item.hadith.englishText && (
                  <p className="text-sm text-[#1D261F] dark:text-[#F2EAD7] line-clamp-3">
                    {item.hadith.englishText}
                  </p>
                )}
                {item.hadith.narrator && (
                  <div className="text-xs text-[#6F786E] dark:text-[#93A396]">
                    Narrator: {item.hadith.narrator}
                  </div>
                )}
              </button>
            ))}

            {hasMore && (
              <button
                type="button"
                onClick={loadMore}
                className="w-full rounded-xl border border-[#14422C] dark:border-[#D9B45A] py-2.5 text-sm font-semibold text-[#14422C] dark:text-[#D9B45A] hover:bg-[#14422C]/10 cursor-pointer"
              >
                Load More Results
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
