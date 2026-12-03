import test from 'node:test';
import assert from 'node:assert/strict';
import { CHAPTERS_DATA } from '../data/chapters';
import {
  POINTS_PER_CORRECT,
  MAX_PERCENTAGE_SCORE,
  calculateQuizScore,
  getQuestionTimeLimit,
  getTimerPhase,
  resolveSubmittedAnswer,
} from './scoring';

test('calculateQuizScore awards 18 points per correct answer and caps percentage at 90%', () => {
  const perfect = calculateQuizScore(5, 5);
  assert.equal(perfect.correctCount, 5);
  assert.equal(perfect.wrongCount, 0);
  assert.equal(perfect.totalPoints, 90);
  assert.equal(perfect.percentageScore, 90);

  const fourOfFive = calculateQuizScore(4, 5);
  assert.equal(fourOfFive.totalPoints, 72);
  assert.equal(fourOfFive.percentageScore, 72);

  const threeOfFive = calculateQuizScore(3, 5);
  assert.equal(threeOfFive.totalPoints, 54);
  assert.equal(threeOfFive.percentageScore, 54);

  const zeroOfFive = calculateQuizScore(0, 5);
  assert.equal(zeroOfFive.totalPoints, 0);
  assert.equal(zeroOfFive.percentageScore, 0);
});

test('calculateQuizScore handles invalid or overflow inputs safely', () => {
  assert.equal(POINTS_PER_CORRECT, 18);
  assert.equal(MAX_PERCENTAGE_SCORE, 90);

  const overflow = calculateQuizScore(10, 5);
  assert.equal(overflow.correctCount, 5);
  assert.equal(overflow.percentageScore, 90);
  assert.equal(overflow.totalPoints, 90);

  const negative = calculateQuizScore(-3, 5);
  assert.equal(negative.correctCount, 0);
  assert.equal(negative.totalPoints, 0);
  assert.equal(negative.percentageScore, 0);

  const zeroTotal = calculateQuizScore(2, 0);
  assert.equal(zeroTotal.percentageScore, 0);
  assert.equal(zeroTotal.totalPoints, 0);
});

test('resolveSubmittedAnswer safely handles null/undefined timeout and valid choices', () => {
  const timeoutNull = resolveSubmittedAnswer(null, 'B');
  assert.deepEqual(timeoutNull, {
    selectedOption: null,
    isCorrect: false,
    isTimeout: true,
  });

  const timeoutUndefined = resolveSubmittedAnswer(undefined, 'C');
  assert.deepEqual(timeoutUndefined, {
    selectedOption: null,
    isCorrect: false,
    isTimeout: true,
  });

  const correct = resolveSubmittedAnswer('A', 'A');
  assert.deepEqual(correct, {
    selectedOption: 'A',
    isCorrect: true,
    isTimeout: false,
  });

  const wrong = resolveSubmittedAnswer('D', 'A');
  assert.deepEqual(wrong, {
    selectedOption: 'D',
    isCorrect: false,
    isTimeout: false,
  });
});

test('getTimerPhase transitions cleanly from normal to warning to critical below 5 seconds', () => {
  assert.equal(getTimerPhase(25, 30), 'normal');
  assert.equal(getTimerPhase(15, 30), 'warning');
  assert.equal(getTimerPhase(5, 30), 'critical');
  assert.equal(getTimerPhase(0, 30), 'critical');
  assert.equal(getQuestionTimeLimit('Mudah'), 30);
  assert.equal(getQuestionTimeLimit('Sedang'), 22);
  assert.equal(getQuestionTimeLimit('Sulit'), 15);
});

test('CHAPTERS_DATA contains 4 chapters synced from textbook with 5 Mudah/Sedang/Sulit questions each, cartoons, and glossary coverage', () => {
  assert.equal(CHAPTERS_DATA.length, 4);
  const levels = ['Mudah', 'Sedang', 'Sulit'] as const;

  for (const chapter of CHAPTERS_DATA) {
    assert.ok(chapter.overview.length > 30);
    assert.ok(chapter.keyPoints.length >= 4);
    assert.ok(chapter.glossary.length >= 6);
    assert.ok(chapter.illustrationSrc.startsWith('/src/assets/images/'));
    assert.ok(chapter.illustrationAlt.length > 10);
    assert.equal(chapter.bookHighlights.length, 4, `${chapter.id} must have 4 book highlight images`);
    for (const hl of chapter.bookHighlights) {
      assert.ok(hl.imageSrc.startsWith('/src/assets/images/buku/'));
      assert.ok(hl.pdfPage >= 19 && hl.pdfPage <= 172);
      assert.ok(hl.title.length > 5 && hl.caption.length > 10);
    }

    const glossaryTerms = new Set(chapter.glossary.map((g) => g.term));
    const seenIds = new Set<string>();

    for (const level of levels) {
      const bank = chapter.questionsByDifficulty[level];
      assert.equal(bank.length, 5, `${chapter.id} (${level}) must have 5 questions`);

      for (const question of bank) {
        assert.ok(!seenIds.has(question.id), `Duplicate question id ${question.id}`);
        seenIds.add(question.id);
        assert.ok(['A', 'B', 'C', 'D'].includes(question.correctOption));
        assert.ok(question.relatedTerms.length > 0);
        for (const term of question.relatedTerms) {
          assert.ok(
            glossaryTerms.has(term),
            `Term "${term}" in ${chapter.id} (${question.id}) must exist in glossary`
          );
        }
      }
    }
  }
});
