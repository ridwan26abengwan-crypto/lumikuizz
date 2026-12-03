export type AppTab = 'panduan' | 'materi' | 'kuis' | 'dashboard';

export type DifficultyLevel = 'Mudah' | 'Sedang' | 'Sulit';

export type ChapterStatus = 'Aktif' | 'Tidak Aktif';

export type QuizOptionKey = 'A' | 'B' | 'C' | 'D';

export interface GlossaryItem {
  term: string;
  languageTag: string;
  definition: string;
  example: string;
}

export interface KeyPointItem {
  title: string;
  summary: string;
  iconName: 'layers' | 'sparkles' | 'git-branch' | 'repeat' | 'compass' | 'database' | 'globe' | 'shield' | 'lock' | 'cpu';
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: Record<QuizOptionKey, string>;
  correctOption: QuizOptionKey;
  explanation: string;
  relatedTerms: string[];
}

export interface BookHighlightImage {
  id: string;
  title: string;
  caption: string;
  bookPage: string;
  pdfPage: number;
  imageSrc: string;
  imageAlt: string;
}

export interface ChapterData {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  sourcePages?: string;
  illustrationSrc: string;
  illustrationAlt: string;
  bookHighlights: BookHighlightImage[];
  overview: string;
  keyPoints: KeyPointItem[];
  glossary: GlossaryItem[];
  questionsByDifficulty: Record<DifficultyLevel, QuizQuestion[]>;
}

export interface ChapterConfig {
  chapterId: string;
  difficulty: DifficultyLevel;
  status: ChapterStatus;
}

export interface QuizAnswerRecord {
  questionId: string;
  prompt: string;
  selectedOption: QuizOptionKey | null;
  correctOption: QuizOptionKey;
  options: Record<QuizOptionKey, string>;
  isCorrect: boolean;
  isTimeout: boolean;
  explanation: string;
  timeSpentSeconds: number;
}

export interface QuizResult {
  id: string;
  ownerUid?: string;
  studentName: string;
  chapterId: string;
  chapterTitle: string;
  difficulty: DifficultyLevel;
  correctCount: number;
  wrongCount: number;
  totalQuestions: number;
  totalPoints: number;
  percentageScore: number;
  completedAt: string;
  answers: QuizAnswerRecord[];
}

export interface StudyProgressRecord {
  chapterId: string;
  isStudied: boolean;
  masteredTerms: string[];
  lastStudiedAt: string;
}

export type ReadingComfortMode = 'cosmic' | 'cozy';

export type StudentAccountStatus = 'Aktif' | 'Diblokir';

export interface StudentRecord {
  id: string;
  ownerUid?: string;
  username: string;
  normalizedUsername: string;
  kelas: string;
  status: StudentAccountStatus;
  teacherNote: string;
  joinedAt: string;
  lastActiveAt: string;
}

export interface ClassroomControlSettings {
  id: 'global';
  quizAccessOpen: boolean;
  requireRegisteredStudent: boolean;
  classAnnouncement: string;
  updatedAt: string;
}

export interface AdminSession {
  username: string;
  displayName: string;
  role: 'Guru Kelas';
  authenticatedAt: string;
}

export interface StudentSummary {
  student: StudentRecord;
  attemptsCount: number;
  bestPercentage: number;
  averagePercentage: number;
  totalPointsEarned: number;
  lastCompletedAt: string | null;
  lastChapterTitle: string | null;
}
