import React, { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import {
  BookRecord,
  ChapterRecord,
  CollectionRecord,
  StudyFolderRecord,
} from '../types/hadith';
import * as db from '../db/hadithDb';
import { buildVerifiedQuizQuestions, GeneratedQuizQuestion } from '../utils/quizGenerator';

type QuizScopeType = 'COLLECTION' | 'TOPIC' | 'BOOKMARKS' | 'FOLDER';

const SCOPES: Array<{ id: QuizScopeType; label: string }> = [
  { id: 'COLLECTION', label: 'Collection & Book' },
  { id: 'TOPIC', label: 'Topic' },
  { id: 'BOOKMARKS', label: 'Bookmarked Hadiths' },
  { id: 'FOLDER', label: 'Study Folder' },
];

interface QuizScreenProps {
  collections: CollectionRecord[];
  onBackClick: () => void;
  onRefreshLibrary: () => Promise<void>;
}

export const QuizScreen: React.FC<QuizScreenProps> = ({
  collections,
  onBackClick,
  onRefreshLibrary,
}) => {
  const [folders, setFolders] = useState<StudyFolderRecord[]>([]);
  const [distinctTopics, setDistinctTopics] = useState<string[]>([]);

  const [scopeType, setScopeType] = useState<QuizScopeType>('COLLECTION');
  const [selectedCollectionId, setSelectedCollectionId] = useState<number | null>(
    collections[0]?.id ?? null
  );
  const [selectedBookId, setSelectedBookId] = useState<number | null>(null);
  const [selectedChapterId, setSelectedChapterId] = useState<number | null>(null);
  const [selectedTopic, setSelectedTopic] = useState('');
  const [selectedFolderId, setSelectedFolderId] = useState<number | null>(null);

  const [books, setBooks] = useState<BookRecord[]>([]);
  const [chapters, setChapters] = useState<ChapterRecord[]>([]);

  const [questions, setQuestions] = useState<GeneratedQuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [emptyNotice, setEmptyNotice] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([db.getAllFolders(), db.getDistinctTopics()]).then(([fList, tList]) => {
      setFolders(fList);
      setDistinctTopics(tList);
      if (fList.length > 0 && selectedFolderId === null) {
        setSelectedFolderId(fList[0].id);
      }
      if (tList.length > 0 && selectedTopic === '') {
        setSelectedTopic(tList[0]);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setSelectedBookId(null);
    setSelectedChapterId(null);
    if (selectedCollectionId !== null) {
      db.getBooksForCollection(selectedCollectionId).then(setBooks);
    } else {
      setBooks([]);
    }
  }, [selectedCollectionId]);

  useEffect(() => {
    setSelectedChapterId(null);
    if (selectedBookId !== null) {
      db.getChaptersForBook(selectedBookId).then(setChapters);
    } else {
      setChapters([]);
    }
  }, [selectedBookId]);

  const startQuiz = async () => {
    setEmptyNotice(null);
    const pool =
      scopeType === 'COLLECTION'
        ? await db.getHadithsForQuiz({
            collectionId: selectedCollectionId,
            bookId: selectedBookId,
            chapterId: selectedChapterId,
            limit: 25,
          })
        : scopeType === 'TOPIC'
        ? await db.getHadithsForQuiz({ topic: selectedTopic, limit: 25 })
        : scopeType === 'BOOKMARKS'
        ? await db.getHadithsForQuiz({ bookmarksOnly: true, limit: 25 })
        : await db.getHadithsForQuiz({ folderId: selectedFolderId, limit: 25 });

    const built = buildVerifiedQuizQuestions(pool);
    if (built.length === 0) {
      setEmptyNotice(
        'At least 2 installed hadiths with sufficient metadata in the chosen scope are needed to generate verified quiz questions.'
      );
    } else {
      setQuestions(built);
      setCurrentIndex(0);
      setSelectedAnswer(null);
      setScore(0);
      setQuizFinished(false);
    }
  };

  const activeScopeLabel = SCOPES.find((s) => s.id === scopeType)?.label ?? 'Quiz';

  return (
    <div className="min-h-screen bg-[#F8F1E3] dark:bg-[#111914] pb-12">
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
            Hadith Knowledge Quiz
          </h1>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-4 space-y-4">
        {questions.length === 0 ? (
          <div className="rounded-2xl border border-[#D4B46A] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] p-5 space-y-4">
            <div className="space-y-1">
              <h2 className="font-display-serif text-lg font-semibold text-[#1D261F] dark:text-[#F2EAD7]">
                Configure Verified Quiz
              </h2>
              <p className="text-sm text-[#4B554C] dark:text-[#B7C2B6]">
                Every question and answer is generated strictly from your installed offline database records.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {SCOPES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setScopeType(s.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium border cursor-pointer ${
                    scopeType === s.id
                      ? 'bg-[#14422C] text-[#FFF9EF] border-[#14422C]'
                      : 'bg-[#F8F1E3] dark:bg-[#18241D] text-[#1D261F] dark:text-[#F2EAD7] border-[#E6D9BE] dark:border-[#33493B]'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            {scopeType === 'COLLECTION' && collections.length > 0 && (
              <div className="space-y-3">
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
                      All Installed
                    </button>
                    {collections.map((col) => (
                      <button
                        key={col.id}
                        type="button"
                        onClick={() => setSelectedCollectionId(col.id)}
                        className={`rounded-md px-3 py-1.5 text-xs font-medium border cursor-pointer ${
                          selectedCollectionId === col.id
                            ? 'bg-[#14422C] text-[#FFF9EF] border-[#14422C]'
                            : 'bg-[#F8F1E3] dark:bg-[#18241D] text-[#1D261F] dark:text-[#F2EAD7] border-[#E6D9BE] dark:border-[#33493B]'
                        }`}
                      >
                        {col.nameEnglish}
                      </button>
                    ))}
                  </div>
                </div>

                {books.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="text-xs font-semibold text-[#1D261F] dark:text-[#F2EAD7]">
                      Book (Optional)
                    </div>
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
                      {books.slice(0, 8).map((b) => (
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

                {chapters.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="text-xs font-semibold text-[#1D261F] dark:text-[#F2EAD7]">
                      Chapter (Optional)
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedChapterId(null)}
                        className={`rounded-md px-3 py-1.5 text-xs font-medium border cursor-pointer ${
                          selectedChapterId === null
                            ? 'bg-[#14422C] text-[#FFF9EF] border-[#14422C]'
                            : 'bg-[#F8F1E3] dark:bg-[#18241D] text-[#1D261F] dark:text-[#F2EAD7] border-[#E6D9BE] dark:border-[#33493B]'
                        }`}
                      >
                        All Chapters
                      </button>
                      {chapters.slice(0, 8).map((ch) => (
                        <button
                          key={ch.id}
                          type="button"
                          onClick={() => setSelectedChapterId(ch.id)}
                          className={`rounded-md px-3 py-1.5 text-xs font-medium border cursor-pointer ${
                            selectedChapterId === ch.id
                              ? 'bg-[#14422C] text-[#FFF9EF] border-[#14422C]'
                              : 'bg-[#F8F1E3] dark:bg-[#18241D] text-[#1D261F] dark:text-[#F2EAD7] border-[#E6D9BE] dark:border-[#33493B]'
                          }`}
                        >
                          {ch.titleEnglish}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {scopeType === 'TOPIC' && (
              <div>
                {distinctTopics.length === 0 ? (
                  <p className="text-xs text-[#6F786E] dark:text-[#93A396]">
                    No topic tags found in installed datasets.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {distinctTopics.slice(0, 12).map((topic) => (
                      <button
                        key={topic}
                        type="button"
                        onClick={() => setSelectedTopic(topic)}
                        className={`rounded-md px-3 py-1.5 text-xs font-medium border cursor-pointer ${
                          selectedTopic === topic
                            ? 'bg-[#14422C] text-[#FFF9EF] border-[#14422C]'
                            : 'bg-[#F8F1E3] dark:bg-[#18241D] text-[#1D261F] dark:text-[#F2EAD7] border-[#E6D9BE] dark:border-[#33493B]'
                        }`}
                      >
                        {topic}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {scopeType === 'FOLDER' && (
              <div>
                {folders.length === 0 ? (
                  <p className="text-xs text-[#6F786E] dark:text-[#93A396]">
                    No study folders created yet.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {folders.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setSelectedFolderId(f.id)}
                        className={`rounded-md px-3 py-1.5 text-xs font-medium border cursor-pointer ${
                          selectedFolderId === f.id
                            ? 'bg-[#14422C] text-[#FFF9EF] border-[#14422C]'
                            : 'bg-[#F8F1E3] dark:bg-[#18241D] text-[#1D261F] dark:text-[#F2EAD7] border-[#E6D9BE] dark:border-[#33493B]'
                        }`}
                      >
                        {f.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {emptyNotice && (
              <p className="text-xs font-medium text-[#A46B1E] dark:text-[#E5B869]">{emptyNotice}</p>
            )}

            <button
              type="button"
              onClick={startQuiz}
              className="w-full rounded-xl bg-[#14422C] hover:bg-[#1E4D36] text-[#FFF9EF] py-3 text-sm font-semibold min-h-[44px] cursor-pointer"
            >
              Start Quiz
            </button>
          </div>
        ) : quizFinished ? (
          <div className="rounded-2xl border border-[#D4B46A] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] p-6 space-y-3 max-w-xl mx-auto">
            <h2 className="font-display-serif text-xl font-bold text-[#1D261F] dark:text-[#F2EAD7]">
              Quiz Complete
            </h2>
            <p className="text-lg font-semibold tabular-nums text-[#14422C] dark:text-[#D9B45A]">
              Score: {score} / {questions.length}
            </p>
            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={() => setQuestions([])}
                className="rounded-xl bg-[#14422C] text-[#FFF9EF] px-5 py-2.5 text-sm font-semibold min-h-[44px] cursor-pointer"
              >
                New Quiz
              </button>
              <button
                type="button"
                onClick={onBackClick}
                className="rounded-xl border border-[#14422C] dark:border-[#D9B45A] px-5 py-2.5 text-sm font-semibold text-[#14422C] dark:text-[#D9B45A] min-h-[44px] cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          (() => {
            const q = questions[currentIndex];
            return (
              <div className="space-y-3.5">
                <div className="text-xs font-semibold tabular-nums text-[#4B554C] dark:text-[#B7C2B6]">
                  Question {currentIndex + 1} of {questions.length}
                </div>

                <div className="rounded-2xl border border-[#D4B46A] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] p-5 space-y-2.5">
                  <h2 className="font-display-serif text-base font-semibold text-[#1D261F] dark:text-[#F2EAD7]">
                    {q.prompt}
                  </h2>
                  <p dir="auto" className="text-sm leading-relaxed text-[#4B554C] dark:text-[#B7C2B6]">
                    {q.excerpt}
                  </p>
                </div>

                <div className="space-y-2.5">
                  {q.options.map((option) => {
                    const isChosen = selectedAnswer === option;
                    const isCorrect = option === q.correctOption;
                    let cardStyle =
                      'bg-[#FFF9EF] dark:bg-[#1F2E25] border-[#E6D9BE] dark:border-[#33493B]';
                    if (selectedAnswer !== null) {
                      if (isCorrect) {
                        cardStyle =
                          'bg-[#F1F6F1] dark:bg-[#1F3A2A] border-[#2B6A42] dark:border-[#98D1AE]';
                      } else if (isChosen) {
                        cardStyle =
                          'bg-[#8C332C]/12 border-[#8C332C] dark:border-[#E08A82]';
                      }
                    }

                    return (
                      <button
                        key={option}
                        type="button"
                        disabled={selectedAnswer !== null}
                        onClick={() => {
                          setSelectedAnswer(option);
                          if (option === q.correctOption) {
                            setScore((s) => s + 1);
                          }
                        }}
                        className={`w-full text-left rounded-xl border p-4 text-sm text-[#1D261F] dark:text-[#F2EAD7] transition-colors ${cardStyle} ${
                          selectedAnswer === null ? 'hover:border-[#C8A24B] cursor-pointer' : ''
                        }`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>

                {selectedAnswer !== null && (
                  <div className="space-y-3 pt-1">
                    <p className="text-xs font-medium text-[#14422C] dark:text-[#D9B45A]">
                      Verified Source: {q.sourceCitation}
                    </p>
                    <button
                      type="button"
                      onClick={async () => {
                        if (currentIndex < questions.length - 1) {
                          setCurrentIndex((i) => i + 1);
                          setSelectedAnswer(null);
                        } else {
                          setQuizFinished(true);
                          await db.recordQuizAttempt(activeScopeLabel, questions.length, score);
                          await onRefreshLibrary();
                        }
                      }}
                      className="w-full rounded-xl bg-[#14422C] hover:bg-[#1E4D36] text-[#FFF9EF] py-3 text-sm font-semibold min-h-[44px] cursor-pointer"
                    >
                      {currentIndex < questions.length - 1
                        ? 'Next Question'
                        : 'Finish & Save Result'}
                    </button>
                  </div>
                )}
              </div>
            );
          })()
        )}
      </div>
    </div>
  );
};
