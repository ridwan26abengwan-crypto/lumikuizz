import type { DifficultyLevel, QuizOptionKey } from '../types/quiz';

export const POINTS_PER_CORRECT = 18;
export const MAX_PERCENTAGE_SCORE = 90;

export interface ScoreCalculationResult {
  correctCount: number;
  wrongCount: number;
  totalQuestions: number;
  totalPoints: number;
  percentageScore: number;
}

export function calculateQuizScore(
  correctCountRaw: number,
  totalQuestionsRaw: number
): ScoreCalculationResult {
  const totalQuestions =
    typeof totalQuestionsRaw === 'number' && Number.isFinite(totalQuestionsRaw) && totalQuestionsRaw > 0
      ? Math.floor(totalQuestionsRaw)
      : 0;

  if (totalQuestions === 0) {
    return {
      correctCount: 0,
      wrongCount: 0,
      totalQuestions: 0,
      totalPoints: 0,
      percentageScore: 0,
    };
  }

  const normalizedCorrect =
    typeof correctCountRaw === 'number' && Number.isFinite(correctCountRaw)
      ? Math.max(0, Math.min(totalQuestions, Math.floor(correctCountRaw)))
      : 0;

  const wrongCount = totalQuestions - normalizedCorrect;
  const totalPoints = Number((normalizedCorrect * POINTS_PER_CORRECT).toFixed(2));
  const rawPercentage = (normalizedCorrect / totalQuestions) * MAX_PERCENTAGE_SCORE;
  const percentageScore = Math.min(
    MAX_PERCENTAGE_SCORE,
    Number(rawPercentage.toFixed(2))
  );

  return {
    correctCount: normalizedCorrect,
    wrongCount,
    totalQuestions,
    totalPoints,
    percentageScore,
  };
}

export function getQuestionTimeLimit(difficulty: DifficultyLevel): number {
  switch (difficulty) {
    case 'Mudah':
      return 30;
    case 'Sedang':
      return 22;
    case 'Sulit':
      return 15;
    default:
      return 25;
  }
}

export type TimerPhase = 'normal' | 'warning' | 'critical';

export function getTimerPhase(remainingSeconds: number, totalSeconds: number): TimerPhase {
  const safeRemaining = Number.isFinite(remainingSeconds) ? Math.max(0, remainingSeconds) : 0;
  const safeTotal = Number.isFinite(totalSeconds) && totalSeconds > 0 ? totalSeconds : 1;

  if (safeRemaining <= 5) {
    return 'critical';
  }
  if (safeRemaining <= safeTotal * 0.5) {
    return 'warning';
  }
  return 'normal';
}

export interface SubmittedAnswerResolution {
  selectedOption: QuizOptionKey | null;
  isCorrect: boolean;
  isTimeout: boolean;
}

const VALID_OPTIONS: readonly QuizOptionKey[] = ['A', 'B', 'C', 'D'];

export function resolveSubmittedAnswer(
  selectedOption: QuizOptionKey | null | undefined,
  correctOption: QuizOptionKey
): SubmittedAnswerResolution {
  if (!selectedOption || !VALID_OPTIONS.includes(selectedOption)) {
    return {
      selectedOption: null,
      isCorrect: false,
      isTimeout: true,
    };
  }

  return {
    selectedOption,
    isCorrect: selectedOption === correctOption,
    isTimeout: false,
  };
}

export function formatIndonesianNumber(value: number, maxDecimals = 2): string {
  const safeValue = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: safeValue % 1 === 0 ? 0 : 2,
    maximumFractionDigits: maxDecimals,
  }).format(safeValue);
}
