import test from 'node:test';
import assert from 'node:assert/strict';
import type { QuizResult, StudentRecord } from '../types/quiz';
import {
  buildLeaderboardCloudPayload,
  buildQuizResultCloudPayload,
  mergeQuizResults,
  mergeStudentRecords,
  toWhitelistSlug,
} from './cloudPayload';

test('buildQuizResultCloudPayload and buildLeaderboardCloudPayload enforce blueprint boundaries', () => {
  const rawResult: QuizResult = {
    id: 'quiz/unsafe id!',
    studentName: '   Nadia   Pratama   ' + 'x'.repeat(80),
    chapterId: 'bab-1',
    chapterTitle: 'BAB 1: Pancasila',
    difficulty: 'Mudah',
    correctCount: 5,
    wrongCount: 0,
    totalQuestions: 5,
    totalPoints: 999,
    percentageScore: 100,
    completedAt: '2026-03-01T10:00:00.000Z',
    answers: Array.from({ length: 15 }, (_, idx) => ({
      questionId: `q-${idx}`,
      prompt: 'Pertanyaan',
      selectedOption: 'A' as const,
      correctOption: 'A' as const,
      options: { A: '1', B: '2', C: '3', D: '4' },
      isCorrect: true,
      isTimeout: false,
      explanation: 'Penjelasan',
      timeSpentSeconds: 7,
    })),
  };

  const full = buildQuizResultCloudPayload('uid_123', rawResult);
  assert.match(full.id, /^[a-zA-Z0-9_-]+$/);
  assert.ok(full.studentName.length <= 50);
  assert.equal(full.percentageScore, 90);
  assert.equal(full.totalPoints, 500);
  assert.equal(full.answers.length, 10);
  assert.equal(full.totalTimeSeconds, 70);

  const lb = buildLeaderboardCloudPayload('uid_123', rawResult);
  assert.equal(lb.visibility, 'class');
  assert.equal(lb.id, full.id);
  assert.equal('answers' in lb, false);
});

test('mergeStudentRecords prioritizes cloud records and hides claimed pre-registered placeholders', () => {
  const local: StudentRecord[] = [
    {
      id: 'reg_nadia_1',
      ownerUid: 'unclaimed',
      username: 'Nadia Pratama',
      normalizedUsername: 'nadia pratama',
      kelas: 'Kelas V',
      status: 'Aktif',
      teacherNote: '',
      joinedAt: '2026-03-01T08:00:00Z',
      lastActiveAt: '2026-03-01T08:00:00Z',
    },
  ];
  const cloud: StudentRecord[] = [
    {
      id: 'uid_nadia',
      ownerUid: 'uid_nadia',
      username: 'Nadia Pratama',
      normalizedUsername: 'nadia pratama',
      kelas: 'Kelas V',
      status: 'Diblokir',
      teacherNote: 'Perlu bimbingan',
      joinedAt: '2026-03-01T09:00:00Z',
      lastActiveAt: '2026-03-01T10:00:00Z',
    },
  ];

  const merged = mergeStudentRecords(cloud, local);
  assert.equal(merged.length, 1);
  assert.equal(merged[0].id, 'uid_nadia');
  assert.equal(merged[0].status, 'Diblokir');
});

test('mergeQuizResults deduplicates by id and sorts newest first', () => {
  const make = (id: string, ts: string): QuizResult => ({
    id,
    studentName: 'Budi',
    chapterId: 'bab-1',
    chapterTitle: 'BAB 1',
    difficulty: 'Mudah',
    correctCount: 4,
    wrongCount: 1,
    totalQuestions: 5,
    totalPoints: 72,
    percentageScore: 72,
    completedAt: ts,
    answers: [],
  });

  const merged = mergeQuizResults(
    [make('r2', '2026-03-01T12:00:00Z')],
    [make('r1', '2026-03-01T10:00:00Z'), make('r2', '2026-03-01T11:00:00Z')]
  );
  assert.equal(merged.length, 2);
  assert.equal(merged[0].id, 'r2');
  assert.equal(merged[0].completedAt, '2026-03-01T12:00:00Z');
});

test('toWhitelistSlug produces deterministic valid Firestore IDs', () => {
  const s1 = toWhitelistSlug('  Nadia   Pratama ');
  const s2 = toWhitelistSlug('nadia pratama');
  assert.equal(s1, s2);
  assert.match(s1, /^[a-zA-Z0-9_-]+$/);
});
