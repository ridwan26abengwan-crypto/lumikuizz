import test from 'node:test';
import assert from 'node:assert/strict';
import type { DifficultyLevel, QuizResult } from '../types/quiz';
import {
  computePersonalStudentStats,
  getDifficultyLeaderboardCounts,
  getTopScorers,
} from './topScorers';

function makeResult(
  id: string,
  studentName: string,
  chapterId: string,
  difficulty: DifficultyLevel,
  correctCount: number,
  completedAt: string,
  timeSpentPerQuestion = 5
): QuizResult {
  const totalQuestions = 5;
  const totalPoints = correctCount * 18;
  const percentageScore = Number(((correctCount / totalQuestions) * 90).toFixed(2));
  return {
    id,
    studentName,
    chapterId,
    chapterTitle: `BAB ${chapterId.replace('bab-', '')}: Materi`,
    difficulty,
    correctCount,
    wrongCount: totalQuestions - correctCount,
    totalQuestions,
    totalPoints,
    percentageScore,
    completedAt,
    answers: [
      {
        questionId: `${id}-q1`,
        prompt: 'Soal 1',
        selectedOption: 'A',
        correctOption: 'A',
        options: { A: '1', B: '2', C: '3', D: '4' },
        isCorrect: true,
        isTimeout: false,
        explanation: 'Pembahasan',
        timeSpentSeconds: timeSpentPerQuestion,
      },
    ],
  };
}

test('getTopScorers ranks up to 5 highest quiz results and breaks ties by faster time then recency', () => {
  const results: QuizResult[] = [
    makeResult('r1', 'Budi', 'bab-1', 'Mudah', 3, '2026-03-01T08:00:00Z', 10),
    makeResult('r2', 'Siti', 'bab-1', 'Mudah', 5, '2026-03-01T09:00:00Z', 8),
    makeResult('r3', 'Andi', 'bab-1', 'Mudah', 5, '2026-03-01T07:00:00Z', 4),
    makeResult('r4', 'Rina', 'bab-1', 'Mudah', 4, '2026-03-01T10:00:00Z', 6),
    makeResult('r5', 'Dewi', 'bab-1', 'Mudah', 2, '2026-03-01T11:00:00Z', 5),
    makeResult('r6', 'Tono', 'bab-1', 'Mudah', 4, '2026-03-01T12:00:00Z', 5),
    makeResult('r7', 'Eko', 'bab-1', 'Mudah', 1, '2026-03-01T13:00:00Z', 5),
  ];

  const top = getTopScorers(results, { chapterId: 'bab-1', difficulty: 'Mudah' });
  assert.equal(top.length, 5);
  assert.deepEqual(
    top.map((item) => item.result.studentName),
    ['Andi', 'Siti', 'Tono', 'Rina', 'Budi']
  );
  assert.deepEqual(
    top.map((item) => item.rank),
    [1, 2, 3, 4, 5]
  );
  assert.equal(top[0].result.totalPoints, 90);
});

test('getTopScorers filters cleanly by chapter and difficulty categories', () => {
  const results: QuizResult[] = [
    makeResult('a1', 'Nadia', 'bab-1', 'Mudah', 5, '2026-03-01T08:00:00Z'),
    makeResult('a2', 'Raka', 'bab-1', 'Sulit', 4, '2026-03-01T09:00:00Z'),
    makeResult('a3', 'Dina', 'bab-2', 'Sulit', 5, '2026-03-01T10:00:00Z'),
    makeResult('a4', 'Fajar', 'bab-2', 'Sedang', 3, '2026-03-01T11:00:00Z'),
  ];

  const sulitAll = getTopScorers(results, { chapterId: 'all', difficulty: 'Sulit' });
  assert.equal(sulitAll.length, 2);
  assert.deepEqual(
    sulitAll.map((item) => item.result.studentName),
    ['Dina', 'Raka']
  );

  const bab1Sulit = getTopScorers(results, { chapterId: 'bab-1', difficulty: 'Sulit' });
  assert.equal(bab1Sulit.length, 1);
  assert.equal(bab1Sulit[0].result.studentName, 'Raka');

  const countsAll = getDifficultyLeaderboardCounts(results, 'all');
  assert.deepEqual(countsAll, { Semua: 4, Mudah: 1, Sedang: 1, Sulit: 2 });

  const countsBab2 = getDifficultyLeaderboardCounts(results, 'bab-2');
  assert.deepEqual(countsBab2, { Semua: 2, Mudah: 0, Sedang: 1, Sulit: 1 });
});

test('computePersonalStudentStats matches student username case-insensitively', () => {
  const results: QuizResult[] = [
    makeResult('p1', 'Nadia Pratama', 'bab-1', 'Mudah', 3, '2026-03-01T08:00:00Z'),
    makeResult('p2', ' nadia  pratama ', 'bab-2', 'Sedang', 5, '2026-03-01T09:00:00Z'),
    makeResult('p3', 'Budi Santoso', 'bab-1', 'Mudah', 4, '2026-03-01T10:00:00Z'),
  ];

  const stats = computePersonalStudentStats(results, 'Nadia Pratama');
  assert.equal(stats.attemptsCount, 2);
  assert.equal(stats.bestPoints, 90);
  assert.equal(stats.bestPercentage, 90);
  assert.equal(stats.averagePercentage, 72);

  const empty = computePersonalStudentStats(results, 'Siswa Baru');
  assert.equal(empty.attemptsCount, 0);
  assert.equal(empty.bestPoints, 0);
});
