import type { QuizResult, StudentRecord } from '../types/quiz';
import { normalizeStudentUsername, sanitizeDisplayUsername } from './studentControl';

export const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
export const CHAPTER_ID_PATTERN = /^bab-[1-4]$/;
export const MIN_USERNAME_LENGTH = 2;
export const MAX_USERNAME_LENGTH = 50;
export const MAX_KELAS_LENGTH = 30;
export const MAX_TEACHER_NOTE_LENGTH = 300;
export const MAX_ANNOUNCEMENT_LENGTH = 500;
export const MAX_CHAPTER_TITLE_LENGTH = 150;
export const MAX_ANSWERS_LENGTH = 10;
export const MAX_PERCENTAGE_SCORE = 90;
export const MAX_TOTAL_POINTS = 500;

export interface CloudQuizResultPayload {
  id: string;
  ownerUid: string;
  studentName: string;
  normalizedStudentName: string;
  chapterId: string;
  chapterTitle: string;
  difficulty: 'Mudah' | 'Sedang' | 'Sulit';
  correctCount: number;
  wrongCount: number;
  totalQuestions: number;
  totalPoints: number;
  percentageScore: number;
  totalTimeSeconds: number;
  answers: {
    questionId: string;
    prompt: string;
    selectedOption: 'A' | 'B' | 'C' | 'D' | null;
    correctOption: 'A' | 'B' | 'C' | 'D';
    options: Record<'A' | 'B' | 'C' | 'D', string>;
    isCorrect: boolean;
    isTimeout: boolean;
    explanation: string;
    timeSpentSeconds: number;
  }[];
}

export interface CloudLeaderboardPayload {
  id: string;
  ownerUid: string;
  studentName: string;
  chapterId: string;
  chapterTitle: string;
  difficulty: 'Mudah' | 'Sedang' | 'Sulit';
  correctCount: number;
  totalQuestions: number;
  totalPoints: number;
  percentageScore: number;
  totalTimeSeconds: number;
  visibility: 'class';
}

export function sanitizeFirestoreId(raw: string, fallbackPrefix = 'doc'): string {
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  if (cleaned.length >= 2 && ID_PATTERN.test(cleaned)) {
    return cleaned;
  }
  return `${fallbackPrefix}_${Date.now()}`;
}

export function toWhitelistSlug(usernameRaw: string): string {
  const normalized = normalizeStudentUsername(usernameRaw);
  const safeBody = normalized
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 40) || 'siswa';

  let hash = 0;
  for (let i = 0; i < normalized.length; i += 1) {
    hash = (hash * 31 + normalized.charCodeAt(i)) >>> 0;
  }
  return `wl_${safeBody}_${hash.toString(36)}`.slice(0, 120);
}

export function clampString(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export function buildQuizResultCloudPayload(
  ownerUid: string,
  result: QuizResult
): CloudQuizResultPayload {
  const safeId = sanitizeFirestoreId(result.id, 'quiz');
  const safeOwnerUid = sanitizeFirestoreId(ownerUid, 'usr');
  const safeName = clampString(sanitizeDisplayUsername(result.studentName), MAX_USERNAME_LENGTH);
  const studentName = safeName.length >= MIN_USERNAME_LENGTH ? safeName : 'Siswa';
  const normalizedStudentName = clampString(
    normalizeStudentUsername(studentName),
    MAX_USERNAME_LENGTH
  );

  const chapterId = CHAPTER_ID_PATTERN.test(result.chapterId) ? result.chapterId : 'bab-1';
  const chapterTitle = clampString(result.chapterTitle || 'Pendidikan Pancasila', MAX_CHAPTER_TITLE_LENGTH);
  const difficulty =
    result.difficulty === 'Sedang' || result.difficulty === 'Sulit' ? result.difficulty : 'Mudah';

  const totalQuestions = Math.max(1, Math.min(20, Math.floor(result.totalQuestions || 5)));
  const correctCount = Math.max(0, Math.min(totalQuestions, Math.floor(result.correctCount || 0)));
  const wrongCount = Math.max(0, Math.min(totalQuestions, totalQuestions - correctCount));
  const totalPoints = Math.max(0, Math.min(MAX_TOTAL_POINTS, Number((result.totalPoints || 0).toFixed(2))));
  const percentageScore = Math.max(
    0,
    Math.min(MAX_PERCENTAGE_SCORE, Number((result.percentageScore || 0).toFixed(2)))
  );

  const rawAnswers = Array.isArray(result.answers) ? result.answers.slice(0, MAX_ANSWERS_LENGTH) : [];
  const answers = rawAnswers.map((ans) => ({
    questionId: clampString(String(ans.questionId ?? ''), 64),
    prompt: clampString(String(ans.prompt ?? ''), 400),
    selectedOption: ans.selectedOption ?? null,
    correctOption: ans.correctOption,
    options: {
      A: clampString(String(ans.options?.A ?? ''), 250),
      B: clampString(String(ans.options?.B ?? ''), 250),
      C: clampString(String(ans.options?.C ?? ''), 250),
      D: clampString(String(ans.options?.D ?? ''), 250),
    },
    isCorrect: Boolean(ans.isCorrect),
    isTimeout: Boolean(ans.isTimeout),
    explanation: clampString(String(ans.explanation ?? ''), 500),
    timeSpentSeconds: Math.max(0, Math.min(600, Math.floor(ans.timeSpentSeconds || 0))),
  }));

  const totalTimeSeconds = Math.max(
    0,
    Math.min(
      3600,
      answers.reduce((acc, item) => acc + item.timeSpentSeconds, 0)
    )
  );

  return {
    id: safeId,
    ownerUid: safeOwnerUid,
    studentName,
    normalizedStudentName,
    chapterId,
    chapterTitle,
    difficulty,
    correctCount,
    wrongCount,
    totalQuestions,
    totalPoints,
    percentageScore,
    totalTimeSeconds,
    answers,
  };
}

export function buildLeaderboardCloudPayload(
  ownerUid: string,
  result: QuizResult
): CloudLeaderboardPayload {
  const full = buildQuizResultCloudPayload(ownerUid, result);
  return {
    id: full.id,
    ownerUid: full.ownerUid,
    studentName: full.studentName,
    chapterId: full.chapterId,
    chapterTitle: full.chapterTitle,
    difficulty: full.difficulty,
    correctCount: full.correctCount,
    totalQuestions: full.totalQuestions,
    totalPoints: full.totalPoints,
    percentageScore: full.percentageScore,
    totalTimeSeconds: full.totalTimeSeconds,
    visibility: 'class',
  };
}

export function mergeStudentRecords(
  cloudStudents: StudentRecord[],
  localStudents: StudentRecord[]
): StudentRecord[] {
  const byId = new Map<string, StudentRecord>();

  for (const stu of localStudents) {
    byId.set(stu.id, stu);
  }
  for (const stu of cloudStudents) {
    byId.set(stu.id, stu);
  }

  const all = Array.from(byId.values());

  // If both a pre-registered placeholder (reg_*) and a claimed user doc (ownerUid !== 'unclaimed') exist
  // for the same normalizedUsername, hide the unclaimed placeholder so admin sees one clean student row.
  const claimedNames = new Set(
    all
      .filter((s) => s.ownerUid && s.ownerUid !== 'unclaimed')
      .map((s) => s.normalizedUsername)
  );

  const deduplicated = all.filter((s) => {
    const isUnclaimedPlaceholder = s.id.startsWith('reg_') || s.ownerUid === 'unclaimed';
    if (isUnclaimedPlaceholder && claimedNames.has(s.normalizedUsername)) {
      return false;
    }
    return true;
  });

  return deduplicated.sort(
    (a, b) => new Date(b.lastActiveAt).getTime() - new Date(a.lastActiveAt).getTime()
  );
}

export function mergeQuizResults(
  cloudResults: QuizResult[],
  localResults: QuizResult[]
): QuizResult[] {
  const byId = new Map<string, QuizResult>();

  for (const item of localResults) {
    byId.set(item.id, item);
  }
  for (const item of cloudResults) {
    byId.set(item.id, item);
  }

  return Array.from(byId.values()).sort(
    (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
  );
}
