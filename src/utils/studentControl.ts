import type {
  ClassroomControlSettings,
  QuizResult,
  StudentAccountStatus,
  StudentRecord,
  StudentSummary,
} from '../types/quiz';

export const DEFAULT_CLASSROOM_SETTINGS: ClassroomControlSettings = {
  id: 'global',
  quizAccessOpen: true,
  requireRegisteredStudent: false,
  classAnnouncement: '',
  updatedAt: new Date().toISOString(),
};

export function normalizeStudentUsername(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ').toLowerCase();
}

export function sanitizeDisplayUsername(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ');
}

export interface StudentLoginValidation {
  allowed: boolean;
  reason?: string;
  matchedStudent?: StudentRecord;
}

export function validateStudentLoginAccess(
  usernameRaw: string,
  students: StudentRecord[],
  settings: ClassroomControlSettings
): StudentLoginValidation {
  const display = sanitizeDisplayUsername(usernameRaw);
  const normalized = normalizeStudentUsername(usernameRaw);

  if (display.length < 2) {
    return {
      allowed: false,
      reason: 'Masukkan username atau nama siswa minimal 2 huruf.',
    };
  }

  if (display.length > 50) {
    return {
      allowed: false,
      reason: 'Username siswa maksimal 50 karakter.',
    };
  }

  const matched = students.find((s) => s.normalizedUsername === normalized);

  if (matched && matched.status === 'Diblokir') {
    return {
      allowed: false,
      reason:
        'Akses siswa ini sedang dinonaktifkan oleh Guru Kelas. Hubungi Pak Ridwan untuk mengaktifkan kembali.',
      matchedStudent: matched,
    };
  }

  if (settings.requireRegisteredStudent && !matched) {
    return {
      allowed: false,
      reason:
        'Mode Kelas Terdaftar sedang aktif. Username kamu belum didaftarkan oleh Guru Kelas.',
    };
  }

  return {
    allowed: true,
    matchedStudent: matched,
  };
}

export function upsertStudentOnLogin(
  students: StudentRecord[],
  usernameRaw: string
): { students: StudentRecord[]; student: StudentRecord } {
  const display = sanitizeDisplayUsername(usernameRaw);
  const normalized = normalizeStudentUsername(usernameRaw);
  const now = new Date().toISOString();

  const existingIndex = students.findIndex((s) => s.normalizedUsername === normalized);
  if (existingIndex >= 0) {
    const existing = students[existingIndex];
    const updated: StudentRecord = {
      ...existing,
      username: display,
      lastActiveAt: now,
    };
    const next = [...students];
    next[existingIndex] = updated;
    return { students: next, student: updated };
  }

  const created: StudentRecord = {
    id: `stu-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    username: display,
    normalizedUsername: normalized,
    kelas: 'Kelas V',
    status: 'Aktif',
    teacherNote: '',
    joinedAt: now,
    lastActiveAt: now,
  };

  return {
    students: [created, ...students],
    student: created,
  };
}

export interface AddStudentPayload {
  username: string;
  kelas?: string;
  teacherNote?: string;
}

export function addStudentByTeacher(
  students: StudentRecord[],
  payload: AddStudentPayload
): { ok: boolean; error?: string; students: StudentRecord[]; created?: StudentRecord } {
  const display = sanitizeDisplayUsername(payload.username);
  const normalized = normalizeStudentUsername(payload.username);

  if (display.length < 2) {
    return {
      ok: false,
      error: 'Nama atau username siswa minimal 2 huruf.',
      students,
    };
  }

  if (students.some((s) => s.normalizedUsername === normalized)) {
    return {
      ok: false,
      error: `Siswa dengan username "${display}" sudah terdaftar di kelas.`,
      students,
    };
  }

  const now = new Date().toISOString();
  const created: StudentRecord = {
    id: `stu-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    username: display,
    normalizedUsername: normalized,
    kelas: (payload.kelas ?? 'Kelas V').trim() || 'Kelas V',
    status: 'Aktif',
    teacherNote: (payload.teacherNote ?? '').trim(),
    joinedAt: now,
    lastActiveAt: now,
  };

  return {
    ok: true,
    students: [created, ...students],
    created,
  };
}

export function updateStudentStatus(
  students: StudentRecord[],
  studentId: string,
  status: StudentAccountStatus
): StudentRecord[] {
  return students.map((student) =>
    student.id === studentId ? { ...student, status } : student
  );
}

export function updateStudentNote(
  students: StudentRecord[],
  studentId: string,
  teacherNote: string
): StudentRecord[] {
  return students.map((student) =>
    student.id === studentId ? { ...student, teacherNote: teacherNote.trim() } : student
  );
}

export function removeStudentRecord(
  students: StudentRecord[],
  studentId: string
): StudentRecord[] {
  return students.filter((student) => student.id !== studentId);
}

export function removeResultsForStudent(
  results: QuizResult[],
  studentUsername: string
): QuizResult[] {
  const target = normalizeStudentUsername(studentUsername);
  return results.filter((r) => normalizeStudentUsername(r.studentName) !== target);
}

export function computeStudentSummaries(
  students: StudentRecord[],
  results: QuizResult[]
): StudentSummary[] {
  return students.map((student) => {
    const matchedResults = results.filter(
      (r) => normalizeStudentUsername(r.studentName) === student.normalizedUsername
    );

    if (matchedResults.length === 0) {
      return {
        student,
        attemptsCount: 0,
        bestPercentage: 0,
        averagePercentage: 0,
        totalPointsEarned: 0,
        lastCompletedAt: null,
        lastChapterTitle: null,
      };
    }

    const sorted = [...matchedResults].sort(
      (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
    );

    const bestPercentage = Math.max(...sorted.map((r) => r.percentageScore));
    const avgRaw =
      sorted.reduce((sum, r) => sum + r.percentageScore, 0) / sorted.length;
    const totalPointsEarned = Number(
      sorted.reduce((sum, r) => sum + r.totalPoints, 0).toFixed(2)
    );

    return {
      student,
      attemptsCount: sorted.length,
      bestPercentage: Number(bestPercentage.toFixed(2)),
      averagePercentage: Number(avgRaw.toFixed(2)),
      totalPointsEarned,
      lastCompletedAt: sorted[0].completedAt,
      lastChapterTitle: sorted[0].chapterTitle,
    };
  });
}

export function filterStudentSummaries(
  summaries: StudentSummary[],
  query: string,
  statusFilter: 'Semua' | StudentAccountStatus
): StudentSummary[] {
  const q = query.trim().toLowerCase();
  return summaries.filter((item) => {
    if (statusFilter !== 'Semua' && item.student.status !== statusFilter) {
      return false;
    }
    if (!q) return true;
    return (
      item.student.username.toLowerCase().includes(q) ||
      item.student.kelas.toLowerCase().includes(q)
    );
  });
}

function escapeCsvCell(raw: string | number): string {
  const str = String(raw);
  const formulaSafe = /^[=+\-@]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(formulaSafe)) {
    return `"${formulaSafe.replace(/"/g, '""')}"`;
  }
  return formulaSafe;
}

export function formatQuizResultsCsv(results: QuizResult[]): string {
  const headers = [
    'Nama Siswa',
    'BAB',
    'Tingkat Kesulitan',
    'Benar',
    'Total Soal',
    'Total Poin',
    'Nilai (%)',
    'Waktu Selesai',
  ];

  const rows = results.map((r) =>
    [
      escapeCsvCell(r.studentName),
      escapeCsvCell(r.chapterTitle),
      escapeCsvCell(r.difficulty),
      escapeCsvCell(r.correctCount),
      escapeCsvCell(r.totalQuestions),
      escapeCsvCell(r.totalPoints),
      escapeCsvCell(r.percentageScore),
      escapeCsvCell(r.completedAt),
    ].join(',')
  );

  return [headers.join(','), ...rows].join('\n');
}
