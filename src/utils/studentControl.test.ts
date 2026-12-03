import test from 'node:test';
import assert from 'node:assert/strict';
import type { ClassroomControlSettings, QuizResult, StudentRecord } from '../types/quiz';
import {
  DEFAULT_CLASSROOM_SETTINGS,
  addStudentByTeacher,
  computeStudentSummaries,
  filterStudentSummaries,
  formatQuizResultsCsv,
  removeResultsForStudent,
  removeStudentRecord,
  updateStudentNote,
  updateStudentStatus,
  upsertStudentOnLogin,
  validateStudentLoginAccess,
} from './studentControl';

const baseSettings: ClassroomControlSettings = {
  ...DEFAULT_CLASSROOM_SETTINGS,
};

test('validateStudentLoginAccess enforces minimum length, blocked status, and allowlist mode', () => {
  const emptyCheck = validateStudentLoginAccess(' ', [], baseSettings);
  assert.equal(emptyCheck.allowed, false);

  const students: StudentRecord[] = [
    {
      id: 's1',
      username: 'Nadia Pratama',
      normalizedUsername: 'nadia pratama',
      kelas: 'Kelas V',
      status: 'Diblokir',
      teacherNote: 'Perlu ulang BAB 1',
      joinedAt: '2026-01-01T00:00:00.000Z',
      lastActiveAt: '2026-01-01T00:00:00.000Z',
    },
  ];

  const blockedCheck = validateStudentLoginAccess('  Nadia   Pratama ', students, baseSettings);
  assert.equal(blockedCheck.allowed, false);
  assert.match(blockedCheck.reason ?? '', /dinonaktifkan/i);

  const allowlistSettings: ClassroomControlSettings = {
    ...baseSettings,
    requireRegisteredStudent: true,
  };
  const unregistered = validateStudentLoginAccess('Budi Santoso', students, allowlistSettings);
  assert.equal(unregistered.allowed, false);
  assert.match(unregistered.reason ?? '', /belum didaftarkan/i);
});

test('teacher can add, block/unblock, annotate, and remove students cleanly', () => {
  const addResult = addStudentByTeacher([], {
    username: 'Siti Aisyah',
    kelas: 'V-A',
    teacherNote: 'Aktif berdiskusi',
  });
  assert.equal(addResult.ok, true);
  assert.equal(addResult.students.length, 1);

  const duplicate = addStudentByTeacher(addResult.students, {
    username: ' siti  aisyah ',
  });
  assert.equal(duplicate.ok, false);

  const id = addResult.created!.id;
  const blocked = updateStudentStatus(addResult.students, id, 'Diblokir');
  assert.equal(blocked[0].status, 'Diblokir');

  const annotated = updateStudentNote(blocked, id, 'Silakan ulangi latihan BAB 2.');
  assert.equal(annotated[0].teacherNote, 'Silakan ulangi latihan BAB 2.');

  const removed = removeStudentRecord(annotated, id);
  assert.equal(removed.length, 0);
});

test('upsertStudentOnLogin creates or updates student activity without duplicates', () => {
  const first = upsertStudentOnLogin([], 'Raka Wijaya');
  assert.equal(first.students.length, 1);
  assert.equal(first.student.username, 'Raka Wijaya');

  const second = upsertStudentOnLogin(first.students, 'raka  wijaya');
  assert.equal(second.students.length, 1);
  assert.equal(second.student.id, first.student.id);
});

test('computeStudentSummaries, filtering, per-student result clearing, and CSV escaping work accurately', () => {
  const { students } = upsertStudentOnLogin([], 'Nadia Pratama');
  const results: QuizResult[] = [
    {
      id: 'q1',
      studentName: 'Nadia Pratama',
      chapterId: 'bab-1',
      chapterTitle: 'BAB 1: Pancasila',
      difficulty: 'Mudah',
      correctCount: 5,
      wrongCount: 0,
      totalQuestions: 5,
      totalPoints: 90,
      percentageScore: 90,
      completedAt: '2026-02-01T10:00:00.000Z',
      answers: [],
    },
    {
      id: 'q2',
      studentName: '=CMD()',
      chapterId: 'bab-2',
      chapterTitle: 'BAB 2: Norma',
      difficulty: 'Sedang',
      correctCount: 3,
      wrongCount: 2,
      totalQuestions: 5,
      totalPoints: 54,
      percentageScore: 54,
      completedAt: '2026-02-01T11:00:00.000Z',
      answers: [],
    },
  ];

  const summaries = computeStudentSummaries(students, results);
  assert.equal(summaries[0].attemptsCount, 1);
  assert.equal(summaries[0].bestPercentage, 90);
  assert.equal(summaries[0].totalPointsEarned, 90);

  const filtered = filterStudentSummaries(summaries, 'nadia', 'Aktif');
  assert.equal(filtered.length, 1);
  assert.equal(filterStudentSummaries(summaries, 'nadia', 'Diblokir').length, 0);

  const remaining = removeResultsForStudent(results, 'nadia pratama');
  assert.equal(remaining.length, 1);

  const csv = formatQuizResultsCsv(results);
  assert.ok(csv.includes("'=CMD()"));
});
