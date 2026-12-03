import { Award, Medal, Trophy } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { ChapterData, DifficultyLevel, QuizResult } from '../types/quiz';
import { formatIndonesianNumber } from '../utils/scoring';
import { normalizeStudentUsername } from '../utils/studentControl';
import {
  getDifficultyLeaderboardCounts,
  getTopScorers,
  type DifficultyFilter,
} from '../utils/topScorers';

interface TopScorersSectionProps {
  chapters: ChapterData[];
  results: QuizResult[];
  activeStudentName?: string | null;
  onPlayClick?: () => void;
  title?: string;
  subtitle?: string;
  testId?: string;
}

const DIFFICULTY_TABS: readonly { id: DifficultyFilter; label: string }[] = [
  { id: 'Semua', label: 'Semua' },
  { id: 'Mudah', label: 'Mudah' },
  { id: 'Sedang', label: 'Sedang' },
  { id: 'Sulit', label: 'Sulit' },
];

function getDifficultyTextClass(difficulty: DifficultyLevel): string {
  switch (difficulty) {
    case 'Mudah':
      return 'text-emerald-300';
    case 'Sedang':
      return 'text-amber-300';
    case 'Sulit':
      return 'text-rose-300';
  }
}

function getRankAccentClass(rank: number): string {
  switch (rank) {
    case 1:
      return 'text-amber-300';
    case 2:
      return 'text-slate-200';
    case 3:
      return 'text-orange-300';
    default:
      return 'text-slate-400';
  }
}

export function TopScorersSection({
  chapters,
  results,
  activeStudentName,
  onPlayClick,
  title = 'Top Scorers · 5 Peringkat Tertinggi',
  subtitle = 'Lima hasil kuis terbaik dikelompokkan berdasarkan BAB dan tingkat kesulitan untuk mendorong kompetisi sehat.',
  testId = 'top-scorers-section',
}: TopScorersSectionProps) {
  const [selectedChapterId, setSelectedChapterId] = useState<string>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyFilter>('Semua');

  const difficultyCounts = useMemo(
    () => getDifficultyLeaderboardCounts(results, selectedChapterId),
    [results, selectedChapterId]
  );

  const topEntries = useMemo(
    () =>
      getTopScorers(results, {
        chapterId: selectedChapterId,
        difficulty: selectedDifficulty,
        limit: 5,
      }),
    [results, selectedChapterId, selectedDifficulty]
  );

  const normalizedActiveStudent = activeStudentName
    ? normalizeStudentUsername(activeStudentName)
    : '';

  const selectedChapterLabel =
    selectedChapterId === 'all'
      ? 'Semua BAB'
      : `BAB ${chapters.find((c) => c.id === selectedChapterId)?.number ?? ''}`;

  return (
    <section
      aria-label="Top Scorers Kelas V"
      data-testid={testId}
      className="glass-panel rounded-2xl p-5 sm:p-6 space-y-5"
    >
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2.5">
            <Trophy className="w-5 h-5 text-amber-300 shrink-0" aria-hidden="true" />
            <h2 className="font-display text-lg sm:text-xl font-bold text-white text-balance">
              {title}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-xl">
            {subtitle}
          </p>
        </div>

        {/* Difficulty Category Segmented Tabs */}
        <div
          role="tablist"
          aria-label="Filter tingkat kesulitan Top Scorers"
          className="grid grid-cols-2 sm:inline-flex sm:flex-nowrap items-center gap-1 p-1 rounded-xl bg-slate-950/75 border border-white/10 w-full sm:w-auto shrink-0"
        >
          {DIFFICULTY_TABS.map((tab) => {
            const isSelected = selectedDifficulty === tab.id;
            const count = difficultyCounts[tab.id];
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                data-testid={`top-scorers-diff-${tab.id}`}
                onClick={() => {
                  onPlayClick?.();
                  setSelectedDifficulty(tab.id);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                  isSelected
                    ? 'bg-gradient-to-r from-rose-600/85 to-amber-500/85 text-white shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                {tab.label} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Chapter Filter Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-1">
        <div
          role="group"
          aria-label="Filter BAB Top Scorers"
          className="flex flex-wrap items-center gap-1.5"
        >
          <button
            type="button"
            aria-pressed={selectedChapterId === 'all'}
            data-testid="top-scorers-chapter-all"
            onClick={() => {
              onPlayClick?.();
              setSelectedChapterId('all');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
              selectedChapterId === 'all'
                ? 'bg-amber-500/20 border-amber-400/45 text-amber-200'
                : 'bg-white/[0.04] border-white/10 text-slate-300 hover:text-white hover:bg-white/10'
            }`}
          >
            Semua BAB
          </button>

          {chapters.map((chapter) => {
            const isSelected = selectedChapterId === chapter.id;
            return (
              <button
                key={chapter.id}
                type="button"
                aria-pressed={isSelected}
                data-testid={`top-scorers-chapter-${chapter.id}`}
                onClick={() => {
                  onPlayClick?.();
                  setSelectedChapterId(chapter.id);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                  isSelected
                    ? 'bg-amber-500/20 border-amber-400/45 text-amber-200'
                    : 'bg-white/[0.04] border-white/10 text-slate-300 hover:text-white hover:bg-white/10'
                }`}
              >
                BAB {chapter.number}
              </button>
            );
          })}
        </div>

        <p className="text-xs text-slate-400 tabular-nums">
          Menampilkan maks. 5 skor tertinggi · {selectedChapterLabel} ·{' '}
          {selectedDifficulty === 'Semua' ? 'Semua Level' : selectedDifficulty}
        </p>
      </div>

      {/* Top 5 Ranked List or Empty State */}
      {topEntries.length === 0 ? (
        <div
          data-testid="top-scorers-empty"
          className="rounded-xl border border-white/10 bg-slate-950/45 px-5 py-8 text-center space-y-2"
        >
          <Award className="w-7 h-7 text-amber-300/80 mx-auto" aria-hidden="true" />
          <p className="text-sm font-semibold text-white">
            Belum ada skor tercatat untuk {selectedChapterLabel} ({selectedDifficulty === 'Semua' ? 'Semua Level' : selectedDifficulty})
          </p>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Selesaikan kuis pada kategori ini untuk menjadi peraih peringkat pertama di papan Top Scorers kelas V.
          </p>
        </div>
      ) : (
        <div
          data-testid="top-scorers-list"
          className="rounded-xl border border-white/10 bg-slate-950/45 overflow-hidden divide-y divide-white/10"
        >
          {topEntries.map((entry) => {
            const { rank, result, totalTimeSeconds } = entry;
            const isCurrentStudent =
              normalizedActiveStudent !== '' &&
              normalizeStudentUsername(result.studentName) === normalizedActiveStudent;

            return (
              <div
                key={result.id}
                data-testid={`top-scorer-row-${rank}`}
                className={`px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 transition-colors ${
                  isCurrentStudent ? 'bg-amber-500/[0.09]' : 'hover:bg-white/[0.03]'
                }`}
              >
                <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                  <div
                    className={`w-9 shrink-0 font-mono-num text-sm font-bold tabular-nums flex items-center gap-1 ${getRankAccentClass(
                      rank
                    )}`}
                    aria-label={`Peringkat ${rank}`}
                  >
                    {rank <= 3 ? (
                      <Medal className="w-4 h-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <span className="w-4 text-center" aria-hidden="true">
                        ·
                      </span>
                    )}
                    <span>#{rank}</span>
                  </div>

                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="font-display text-sm sm:text-base font-bold text-white truncate">
                        {result.studentName}
                      </span>
                      {isCurrentStudent && (
                        <span className="text-xs font-semibold text-amber-300">
                          · Kamu
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-300 tabular-nums">
                      <span className="truncate max-w-[260px] sm:max-w-none">
                        {result.chapterTitle}
                      </span>
                      <span aria-hidden="true" className="text-slate-600">
                        ·
                      </span>
                      <span className={`font-semibold ${getDifficultyTextClass(result.difficulty)}`}>
                        {result.difficulty}
                      </span>
                      <span aria-hidden="true" className="text-slate-600">
                        ·
                      </span>
                      <span className="text-slate-400">
                        {result.correctCount}/{result.totalQuestions} benar
                      </span>
                      {totalTimeSeconds !== null && (
                        <>
                          <span aria-hidden="true" className="text-slate-600">
                            ·
                          </span>
                          <span className="text-slate-400">{totalTimeSeconds} detik</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex sm:flex-col items-baseline sm:items-end justify-between sm:justify-center gap-2 sm:gap-0.5 pl-12 sm:pl-0 shrink-0 tabular-nums">
                  <span className="font-display text-base sm:text-lg font-bold text-amber-300">
                    {formatIndonesianNumber(result.totalPoints)} poin
                  </span>
                  <span className="text-xs font-semibold text-slate-300">
                    Nilai {formatIndonesianNumber(result.percentageScore)}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
