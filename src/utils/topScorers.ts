import type { DifficultyLevel, QuizResult } from '../types/quiz';
import { normalizeStudentUsername } from './studentControl';

export type DifficultyFilter = 'Semua' | DifficultyLevel;

export interface TopScorerEntry {
  rank: number;
  result: QuizResult;
  totalTimeSeconds: number | null;
}

export interface GetTopScorersOptions {
  chapterId?: string;
  difficulty?: DifficultyFilter;
  limit?: number;
}

export interface DifficultyLeaderboardCounts {
  Semua: number;
  Mudah: number;
  Sedang: number;
  Sulit: number;
}

export interface PersonalStudentStats {
  attemptsCount: number;
  bestPoints: number;
  bestPercentage: number;
  averagePercentage: number;
}

export function getResultTotalTimeSeconds(result: QuizResult): number | null {
  if (!Array.isArray(result.answers) || result.answers.length === 0) {
    return null;
  }
  const sum = result.answers.reduce(
    (acc, item) =>
      acc + (typeof item.timeSpentSeconds === 'number' && Number.isFinite(item.timeSpentSeconds) ? Math.max(0, item.timeSpentSeconds) : 0),
    0
  );
  return sum;
}

export function compareQuizResultsForRanking(a: QuizResult, b: QuizResult): number {
  if (b.totalPoints !== a.totalPoints) {
    return b.totalPoints - a.totalPoints;
  }
  if (b.percentageScore !== a.percentageScore) {
    return b.percentageScore - a.percentageScore;
  }
  if (b.correctCount !== a.correctCount) {
    return b.correctCount - a.correctCount;
  }

  const timeA = getResultTotalTimeSeconds(a);
  const timeB = getResultTotalTimeSeconds(b);
  if (timeA !== null && timeB !== null && timeA !== timeB) {
    return timeA - timeB;
  }

  return new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime();
}

export function getTopScorers(
  results: QuizResult[],
  options: GetTopScorersOptions = {}
): TopScorerEntry[] {
  const {
    chapterId = 'all',
    difficulty = 'Semua',
    limit = 5,
  } = options;

  const safeLimit = Number.isFinite(limit) && limit > 0 ? Math.floor(limit) : 5;

  const filtered = results.filter((item) => {
    if (chapterId !== 'all' && item.chapterId !== chapterId) {
      return false;
    }
    if (difficulty !== 'Semua' && item.difficulty !== difficulty) {
      return false;
    }
    return true;
  });

  const sorted = [...filtered].sort(compareQuizResultsForRanking);

  return sorted.slice(0, safeLimit).map((result, index) => ({
    rank: index + 1,
    result,
    totalTimeSeconds: getResultTotalTimeSeconds(result),
  }));
}

export function getDifficultyLeaderboardCounts(
  results: QuizResult[],
  chapterId = 'all'
): DifficultyLeaderboardCounts {
  const counts: DifficultyLeaderboardCounts = {
    Semua: 0,
    Mudah: 0,
    Sedang: 0,
    Sulit: 0,
  };

  for (const item of results) {
    if (chapterId !== 'all' && item.chapterId !== chapterId) {
      continue;
    }
    counts.Semua += 1;
    if (item.difficulty === 'Mudah' || item.difficulty === 'Sedang' || item.difficulty === 'Sulit') {
      counts[item.difficulty] += 1;
    }
  }

  return counts;
}

export function computePersonalStudentStats(
  results: QuizResult[],
  studentUsername: string
): PersonalStudentStats {
  const target = normalizeStudentUsername(studentUsername);
  if (!target) {
    return {
      attemptsCount: 0,
      bestPoints: 0,
      bestPercentage: 0,
      averagePercentage: 0,
    };
  }

  const mine = results.filter(
    (item) => normalizeStudentUsername(item.studentName) === target
  );

  if (mine.length === 0) {
    return {
      attemptsCount: 0,
      bestPoints: 0,
      bestPercentage: 0,
      averagePercentage: 0,
    };
  }

  const bestPoints = Math.max(...mine.map((r) => r.totalPoints));
  const bestPercentage = Math.max(...mine.map((r) => r.percentageScore));
  const avgPercentage =
    mine.reduce((sum, r) => sum + r.percentageScore, 0) / mine.length;

  return {
    attemptsCount: mine.length,
    bestPoints: Number(bestPoints.toFixed(2)),
    bestPercentage: Number(bestPercentage.toFixed(2)),
    averagePercentage: Number(avgPercentage.toFixed(2)),
  };
}
