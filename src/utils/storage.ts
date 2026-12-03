import { DEFAULT_CHAPTER_CONFIGS } from '../data/chapters';
import type {
  ChapterConfig,
  ChapterStatus,
  ClassroomControlSettings,
  DifficultyLevel,
  QuizResult,
  ReadingComfortMode,
  StudentRecord,
} from '../types/quiz';
import { DEFAULT_CLASSROOM_SETTINGS } from './studentControl';

const CONFIG_STORAGE_KEY = 'lumikuis_chapter_configs_v1';
const RESULTS_STORAGE_KEY = 'lumikuis_quiz_results_v1';
const STUDENT_NAME_KEY = 'lumikuis_student_name_v1';
const AUDIO_MUTED_KEY = 'lumikuis_audio_muted_v1';
const READING_MODE_KEY = 'lumikuis_reading_mode_v1';
const STUDENTS_STORAGE_KEY = 'lumikuis_students_v1';
const CLASSROOM_SETTINGS_KEY = 'lumikuis_classroom_settings_v1';

const VALID_DIFFICULTIES: readonly DifficultyLevel[] = ['Mudah', 'Sedang', 'Sulit'];
const VALID_STATUSES: readonly ChapterStatus[] = ['Aktif', 'Tidak Aktif'];

export function loadChapterConfigsFromLocal(): Record<string, ChapterConfig> {
  try {
    const raw = window.localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) {
      return { ...DEFAULT_CHAPTER_CONFIGS };
    }
    const parsed = JSON.parse(raw) as Record<string, Partial<ChapterConfig>> | null;
    if (!parsed || typeof parsed !== 'object') {
      return { ...DEFAULT_CHAPTER_CONFIGS };
    }

    const merged: Record<string, ChapterConfig> = { ...DEFAULT_CHAPTER_CONFIGS };
    for (const key of Object.keys(DEFAULT_CHAPTER_CONFIGS)) {
      const candidate = parsed[key];
      if (candidate && typeof candidate === 'object') {
        const difficulty = VALID_DIFFICULTIES.includes(candidate.difficulty as DifficultyLevel)
          ? (candidate.difficulty as DifficultyLevel)
          : DEFAULT_CHAPTER_CONFIGS[key].difficulty;
        const status = VALID_STATUSES.includes(candidate.status as ChapterStatus)
          ? (candidate.status as ChapterStatus)
          : DEFAULT_CHAPTER_CONFIGS[key].status;

        merged[key] = {
          chapterId: key,
          difficulty,
          status,
        };
      }
    }
    return merged;
  } catch {
    return { ...DEFAULT_CHAPTER_CONFIGS };
  }
}

export function saveChapterConfigsToLocal(configs: Record<string, ChapterConfig>): void {
  try {
    window.localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(configs));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadQuizResultsFromLocal(): QuizResult[] {
  try {
    const raw = window.localStorage.getItem(RESULTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as QuizResult[]) : [];
  } catch {
    return [];
  }
}

export function saveQuizResultsToLocal(results: QuizResult[]): void {
  try {
    window.localStorage.setItem(RESULTS_STORAGE_KEY, JSON.stringify(results.slice(0, 100)));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadStudentName(): string {
  try {
    return window.localStorage.getItem(STUDENT_NAME_KEY) ?? '';
  } catch {
    return '';
  }
}

export function saveStudentName(name: string): void {
  try {
    window.localStorage.setItem(STUDENT_NAME_KEY, name);
  } catch {
    // Ignore storage errors
  }
}

export function loadAudioMuted(): boolean {
  try {
    return window.localStorage.getItem(AUDIO_MUTED_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveAudioMuted(muted: boolean): void {
  try {
    window.localStorage.setItem(AUDIO_MUTED_KEY, muted ? 'true' : 'false');
  } catch {
    // Ignore storage errors
  }
}

export function loadReadingMode(): ReadingComfortMode {
  try {
    const val = window.localStorage.getItem(READING_MODE_KEY);
    return val === 'cozy' ? 'cozy' : 'cosmic';
  } catch {
    return 'cosmic';
  }
}

export function saveReadingMode(mode: ReadingComfortMode): void {
  try {
    window.localStorage.setItem(READING_MODE_KEY, mode);
  } catch {
    // Ignore storage errors
  }
}

export function loadStudentsFromLocal(): StudentRecord[] {
  try {
    const raw = window.localStorage.getItem(STUDENTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is StudentRecord =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof item.id === 'string' &&
        typeof item.username === 'string' &&
        typeof item.normalizedUsername === 'string'
    );
  } catch {
    return [];
  }
}

export function saveStudentsToLocal(students: StudentRecord[]): void {
  try {
    window.localStorage.setItem(STUDENTS_STORAGE_KEY, JSON.stringify(students));
  } catch {
    // Ignore storage errors
  }
}

export function loadClassroomSettingsFromLocal(): ClassroomControlSettings {
  try {
    const raw = window.localStorage.getItem(CLASSROOM_SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_CLASSROOM_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<ClassroomControlSettings> | null;
    if (!parsed || typeof parsed !== 'object') {
      return { ...DEFAULT_CLASSROOM_SETTINGS };
    }
    return {
      id: 'global',
      quizAccessOpen:
        typeof parsed.quizAccessOpen === 'boolean'
          ? parsed.quizAccessOpen
          : DEFAULT_CLASSROOM_SETTINGS.quizAccessOpen,
      requireRegisteredStudent:
        typeof parsed.requireRegisteredStudent === 'boolean'
          ? parsed.requireRegisteredStudent
          : DEFAULT_CLASSROOM_SETTINGS.requireRegisteredStudent,
      classAnnouncement:
        typeof parsed.classAnnouncement === 'string'
          ? parsed.classAnnouncement
          : DEFAULT_CLASSROOM_SETTINGS.classAnnouncement,
      updatedAt:
        typeof parsed.updatedAt === 'string'
          ? parsed.updatedAt
          : DEFAULT_CLASSROOM_SETTINGS.updatedAt,
    };
  } catch {
    return { ...DEFAULT_CLASSROOM_SETTINGS };
  }
}

export function saveClassroomSettingsToLocal(settings: ClassroomControlSettings): void {
  try {
    window.localStorage.setItem(CLASSROOM_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage errors
  }
}
