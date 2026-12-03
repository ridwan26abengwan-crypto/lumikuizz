import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { DEFAULT_CHAPTER_CONFIGS } from '../data/chapters';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type {
  ChapterConfig,
  ChapterStatus,
  ClassroomControlSettings,
  DifficultyLevel,
  QuizResult,
  StudentAccountStatus,
  StudentRecord,
} from '../types/quiz';
import {
  buildLeaderboardCloudPayload,
  buildQuizResultCloudPayload,
  clampString,
  MAX_ANNOUNCEMENT_LENGTH,
  MAX_KELAS_LENGTH,
  MAX_TEACHER_NOTE_LENGTH,
  MAX_USERNAME_LENGTH,
  sanitizeFirestoreId,
  toWhitelistSlug,
} from './cloudPayload';
import {
  DEFAULT_CLASSROOM_SETTINGS,
  normalizeStudentUsername,
  sanitizeDisplayUsername,
} from './studentControl';

const CHAPTER_IDS = ['bab-1', 'bab-2', 'bab-3', 'bab-4'] as const;

function toIsoString(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string' && val.trim() !== '') {
    return val;
  }
  if (val && typeof val === 'object' && 'toDate' in val && typeof (val as { toDate: () => Date }).toDate === 'function') {
    return (val as { toDate: () => Date }).toDate().toISOString();
  }
  return new Date().toISOString();
}

function mapStudentDoc(id: string, data: Record<string, unknown>): StudentRecord {
  return {
    id: typeof data.id === 'string' ? data.id : id,
    ownerUid: typeof data.ownerUid === 'string' ? data.ownerUid : undefined,
    username: typeof data.username === 'string' ? data.username : 'Siswa',
    normalizedUsername:
      typeof data.normalizedUsername === 'string'
        ? data.normalizedUsername
        : normalizeStudentUsername(String(data.username ?? 'Siswa')),
    kelas: typeof data.kelas === 'string' ? data.kelas : 'Kelas V',
    status: data.status === 'Diblokir' ? 'Diblokir' : 'Aktif',
    teacherNote: typeof data.teacherNote === 'string' ? data.teacherNote : '',
    joinedAt: toIsoString(data.joinedAt),
    lastActiveAt: toIsoString(data.lastActiveAt),
  };
}

function mapQuizResultDoc(id: string, data: Record<string, unknown>): QuizResult {
  const difficulty: DifficultyLevel =
    data.difficulty === 'Sedang' || data.difficulty === 'Sulit' ? data.difficulty : 'Mudah';

  return {
    id: typeof data.id === 'string' ? data.id : id,
    ownerUid: typeof data.ownerUid === 'string' ? data.ownerUid : undefined,
    studentName: typeof data.studentName === 'string' ? data.studentName : 'Siswa',
    chapterId: typeof data.chapterId === 'string' ? data.chapterId : 'bab-1',
    chapterTitle: typeof data.chapterTitle === 'string' ? data.chapterTitle : 'BAB 1',
    difficulty,
    correctCount: typeof data.correctCount === 'number' ? data.correctCount : 0,
    wrongCount: typeof data.wrongCount === 'number' ? data.wrongCount : 0,
    totalQuestions: typeof data.totalQuestions === 'number' ? data.totalQuestions : 5,
    totalPoints: typeof data.totalPoints === 'number' ? data.totalPoints : 0,
    percentageScore: typeof data.percentageScore === 'number' ? data.percentageScore : 0,
    completedAt: toIsoString(data.completedAt),
    answers: Array.isArray(data.answers) ? (data.answers as QuizResult['answers']) : [],
  };
}

function mapLeaderboardToQuizResult(id: string, data: Record<string, unknown>): QuizResult {
  const difficulty: DifficultyLevel =
    data.difficulty === 'Sedang' || data.difficulty === 'Sulit' ? data.difficulty : 'Mudah';
  const totalQuestions = typeof data.totalQuestions === 'number' ? data.totalQuestions : 5;
  const correctCount = typeof data.correctCount === 'number' ? data.correctCount : 0;
  const totalTimeSeconds = typeof data.totalTimeSeconds === 'number' ? data.totalTimeSeconds : 0;

  return {
    id: typeof data.id === 'string' ? data.id : id,
    ownerUid: typeof data.ownerUid === 'string' ? data.ownerUid : undefined,
    studentName: typeof data.studentName === 'string' ? data.studentName : 'Siswa',
    chapterId: typeof data.chapterId === 'string' ? data.chapterId : 'bab-1',
    chapterTitle: typeof data.chapterTitle === 'string' ? data.chapterTitle : 'BAB 1',
    difficulty,
    correctCount,
    wrongCount: Math.max(0, totalQuestions - correctCount),
    totalQuestions,
    totalPoints: typeof data.totalPoints === 'number' ? data.totalPoints : 0,
    percentageScore: typeof data.percentageScore === 'number' ? data.percentageScore : 0,
    completedAt: toIsoString(data.completedAt),
    answers:
      totalTimeSeconds > 0
        ? [
            {
              questionId: 'summary',
              prompt: '',
              selectedOption: null,
              correctOption: 'A',
              options: { A: '', B: '', C: '', D: '' },
              isCorrect: true,
              isTimeout: false,
              explanation: '',
              timeSpentSeconds: totalTimeSeconds,
            },
          ]
        : [],
  };
}

function reportListenerError(
  error: unknown,
  operationType: OperationType,
  path: string,
  onError?: (err: unknown) => void
): void {
  if (onError) {
    console.error(
      'Firestore Listener Error:',
      JSON.stringify({
        error: error instanceof Error ? error.message : String(error),
        operationType,
        path,
      })
    );
    onError(error);
    return;
  }
  handleFirestoreError(error, operationType, path);
}

export function subscribeClassroomSettings(
  onData: (settings: ClassroomControlSettings) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const ref = doc(db, 'classroomSettings', 'global');
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onData({ ...DEFAULT_CLASSROOM_SETTINGS });
        return;
      }
      const data = snap.data() as Record<string, unknown>;
      onData({
        id: 'global',
        quizAccessOpen:
          typeof data.quizAccessOpen === 'boolean' ? data.quizAccessOpen : true,
        requireRegisteredStudent:
          typeof data.requireRegisteredStudent === 'boolean'
            ? data.requireRegisteredStudent
            : false,
        classAnnouncement:
          typeof data.classAnnouncement === 'string' ? data.classAnnouncement : '',
        updatedAt: toIsoString(data.updatedAt),
      });
    },
    (error) => {
      reportListenerError(error, OperationType.GET, 'classroomSettings/global', onError);
    }
  );
}

export function subscribeChapterConfigs(
  onData: (configs: Record<string, ChapterConfig>) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const current: Record<string, ChapterConfig> = { ...DEFAULT_CHAPTER_CONFIGS };
  const unsubs = CHAPTER_IDS.map((chapterId) =>
    onSnapshot(
      doc(db, 'chapterConfigs', chapterId),
      (snap) => {
        if (snap.exists()) {
          const d = snap.data() as Record<string, unknown>;
          const difficulty: DifficultyLevel =
            d.difficulty === 'Sedang' || d.difficulty === 'Sulit' ? d.difficulty : 'Mudah';
          const status: ChapterStatus = d.status === 'Tidak Aktif' ? 'Tidak Aktif' : 'Aktif';
          current[chapterId] = {
            chapterId,
            difficulty,
            status,
          };
        } else {
          current[chapterId] = { ...DEFAULT_CHAPTER_CONFIGS[chapterId] };
        }
        onData({ ...current });
      },
      (error) => {
        reportListenerError(error, OperationType.GET, `chapterConfigs/${chapterId}`, onError);
      }
    )
  );

  return () => {
    for (const unsub of unsubs) {
      unsub();
    }
  };
}

export function subscribeStudentOwnRecord(
  uid: string,
  onData: (student: StudentRecord | null) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const path = `students/${uid}`;
  return onSnapshot(
    doc(db, 'students', uid),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      onData(mapStudentDoc(snap.id, snap.data() as Record<string, unknown>));
    },
    (error) => {
      reportListenerError(error, OperationType.GET, path, onError);
    }
  );
}

export function subscribeAllStudents(
  onData: (students: StudentRecord[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  return onSnapshot(
    collection(db, 'students'),
    (snap) => {
      const list = snap.docs.map((d) =>
        mapStudentDoc(d.id, d.data() as Record<string, unknown>)
      );
      list.sort(
        (a, b) => new Date(b.lastActiveAt).getTime() - new Date(a.lastActiveAt).getTime()
      );
      onData(list);
    },
    (error) => {
      reportListenerError(error, OperationType.LIST, 'students', onError);
    }
  );
}

export function subscribeStudentOwnResults(
  uid: string,
  onData: (results: QuizResult[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const q = query(collection(db, 'quizResults'), where('ownerUid', '==', uid));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) =>
        mapQuizResultDoc(d.id, d.data() as Record<string, unknown>)
      );
      list.sort(
        (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
      );
      onData(list);
    },
    (error) => {
      reportListenerError(error, OperationType.LIST, 'quizResults', onError);
    }
  );
}

export function subscribeAllQuizResults(
  onData: (results: QuizResult[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  return onSnapshot(
    collection(db, 'quizResults'),
    (snap) => {
      const list = snap.docs.map((d) =>
        mapQuizResultDoc(d.id, d.data() as Record<string, unknown>)
      );
      list.sort(
        (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
      );
      onData(list);
    },
    (error) => {
      reportListenerError(error, OperationType.LIST, 'quizResults', onError);
    }
  );
}

export function subscribeLeaderboard(
  onData: (results: QuizResult[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const q = query(collection(db, 'leaderboard'), where('visibility', '==', 'class'));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) =>
        mapLeaderboardToQuizResult(d.id, d.data() as Record<string, unknown>)
      );
      list.sort(
        (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
      );
      onData(list);
    },
    (error) => {
      reportListenerError(error, OperationType.LIST, 'leaderboard', onError);
    }
  );
}

export async function checkStudentAllowlistCloud(
  usernameRaw: string
): Promise<boolean> {
  const slug = toWhitelistSlug(usernameRaw);
  const path = `registeredWhitelist/${slug}`;
  try {
    const snap = await getDoc(doc(db, 'registeredWhitelist', slug));
    return snap.exists() && snap.data()?.allowed === true;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchStudentOwnRecordCloud(
  uid: string
): Promise<StudentRecord | null> {
  const path = `students/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'students', uid));
    if (!snap.exists()) return null;
    return mapStudentDoc(snap.id, snap.data() as Record<string, unknown>);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function upsertStudentRecordCloud(
  uid: string,
  usernameRaw: string,
  kelas = 'Kelas V'
): Promise<StudentRecord> {
  const safeUid = sanitizeFirestoreId(uid, 'uid');
  const display = clampString(sanitizeDisplayUsername(usernameRaw), MAX_USERNAME_LENGTH);
  const normalized = clampString(normalizeStudentUsername(display), MAX_USERNAME_LENGTH);
  const safeKelas = clampString(kelas || 'Kelas V', MAX_KELAS_LENGTH) || 'Kelas V';
  const ref = doc(db, 'students', safeUid);
  const path = `students/${safeUid}`;

  try {
    const existingSnap = await getDoc(ref);
    if (!existingSnap.exists()) {
      await setDoc(ref, {
        id: safeUid,
        ownerUid: safeUid,
        username: display,
        normalizedUsername: normalized,
        kelas: safeKelas,
        status: 'Aktif',
        teacherNote: '',
        joinedAt: serverTimestamp(),
        lastActiveAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        username: display,
        normalizedUsername: normalized,
        kelas: safeKelas,
        lastActiveAt: serverTimestamp(),
      });
    }

    const refreshed = await getDoc(ref);
    if (refreshed.exists()) {
      return mapStudentDoc(refreshed.id, refreshed.data() as Record<string, unknown>);
    }

    const now = new Date().toISOString();
    return {
      id: safeUid,
      ownerUid: safeUid,
      username: display,
      normalizedUsername: normalized,
      kelas: safeKelas,
      status: 'Aktif',
      teacherNote: '',
      joinedAt: now,
      lastActiveAt: now,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveQuizResultCloud(
  ownerUid: string,
  result: QuizResult
): Promise<void> {
  const fullPayload = buildQuizResultCloudPayload(ownerUid, result);
  const lbPayload = buildLeaderboardCloudPayload(ownerUid, result);
  const path = `quizResults/${fullPayload.id}`;

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'quizResults', fullPayload.id), {
      ...fullPayload,
      completedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'leaderboard', lbPayload.id), {
      ...lbPayload,
      completedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveClassroomSettingsCloud(
  settings: ClassroomControlSettings
): Promise<void> {
  const path = 'classroomSettings/global';
  try {
    await setDoc(doc(db, 'classroomSettings', 'global'), {
      id: 'global',
      quizAccessOpen: Boolean(settings.quizAccessOpen),
      requireRegisteredStudent: Boolean(settings.requireRegisteredStudent),
      classAnnouncement: clampString(
        settings.classAnnouncement ?? '',
        MAX_ANNOUNCEMENT_LENGTH
      ),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveChapterConfigCloud(config: ChapterConfig): Promise<void> {
  const path = `chapterConfigs/${config.chapterId}`;
  try {
    await setDoc(doc(db, 'chapterConfigs', config.chapterId), {
      chapterId: config.chapterId,
      difficulty: config.difficulty,
      status: config.status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function resetDefaultChapterConfigsCloud(): Promise<void> {
  try {
    const batch = writeBatch(db);
    for (const cfg of Object.values(DEFAULT_CHAPTER_CONFIGS)) {
      batch.set(doc(db, 'chapterConfigs', cfg.chapterId), {
        chapterId: cfg.chapterId,
        difficulty: cfg.difficulty,
        status: cfg.status,
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'chapterConfigs');
  }
}

export async function addStudentByAdminCloud(payload: {
  username: string;
  kelas?: string;
  teacherNote?: string;
}): Promise<void> {
  const display = clampString(sanitizeDisplayUsername(payload.username), MAX_USERNAME_LENGTH);
  const normalized = clampString(normalizeStudentUsername(display), MAX_USERNAME_LENGTH);
  const slug = toWhitelistSlug(display);
  const studentId = `reg_${slug.slice(3)}`.slice(0, 128);
  const note = clampString(payload.teacherNote ?? '', MAX_TEACHER_NOTE_LENGTH);
  const kelas = clampString(payload.kelas ?? 'Kelas V', MAX_KELAS_LENGTH) || 'Kelas V';

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'students', studentId), {
      id: studentId,
      ownerUid: 'unclaimed',
      username: display,
      normalizedUsername: normalized,
      kelas,
      status: 'Aktif',
      teacherNote: note,
      joinedAt: serverTimestamp(),
      lastActiveAt: serverTimestamp(),
    });
    batch.set(doc(db, 'registeredWhitelist', slug), {
      slug,
      username: display,
      normalizedUsername: normalized,
      allowed: true,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `students/${studentId}`);
  }
}

export async function updateStudentStatusCloud(
  studentId: string,
  status: StudentAccountStatus
): Promise<void> {
  const path = `students/${studentId}`;
  try {
    await updateDoc(doc(db, 'students', studentId), {
      status,
      lastActiveAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateStudentNoteCloud(
  studentId: string,
  note: string
): Promise<void> {
  const path = `students/${studentId}`;
  try {
    await updateDoc(doc(db, 'students', studentId), {
      teacherNote: clampString(note, MAX_TEACHER_NOTE_LENGTH),
      lastActiveAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function removeStudentCloud(
  studentId: string,
  username: string
): Promise<void> {
  const slug = toWhitelistSlug(username);
  const path = `students/${studentId}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'students', studentId));
    batch.delete(doc(db, 'registeredWhitelist', slug));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function clearStudentResultsCloud(studentUsername: string): Promise<void> {
  const normalized = normalizeStudentUsername(studentUsername);
  try {
    const q = query(
      collection(db, 'quizResults'),
      where('normalizedStudentName', '==', normalized)
    );
    const snap = await getDocs(q);
    if (snap.empty) return;

    const batch = writeBatch(db);
    for (const d of snap.docs) {
      batch.delete(doc(db, 'quizResults', d.id));
      batch.delete(doc(db, 'leaderboard', d.id));
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, 'quizResults');
  }
}

export async function clearAllResultsCloud(): Promise<void> {
  try {
    const [resSnap, lbSnap] = await Promise.all([
      getDocs(collection(db, 'quizResults')),
      getDocs(collection(db, 'leaderboard')),
    ]);

    const refs = [
      ...resSnap.docs.map((d) => doc(db, 'quizResults', d.id)),
      ...lbSnap.docs.map((d) => doc(db, 'leaderboard', d.id)),
    ];

    for (let i = 0; i < refs.length; i += 400) {
      const batch = writeBatch(db);
      for (const ref of refs.slice(i, i + 400)) {
        batch.delete(ref);
      }
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, 'quizResults');
  }
}
