import confetti from 'canvas-confetti';
import {
  ArrowRight,
  Award,
  Ban,
  BookOpen,
  CheckCircle2,
  Clock,
  Cloud,
  Flame,
  HelpCircle,
  History,
  Lock,
  LogOut,
  Megaphone,
  MessageSquare,
  PauseCircle,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trophy,
  User,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { HERO_ILLUSTRATION } from '../data/chapters';
import type {
  ChapterConfig,
  ChapterData,
  ClassroomControlSettings,
  DifficultyLevel,
  QuizAnswerRecord,
  QuizOptionKey,
  QuizResult,
  StudentRecord,
} from '../types/quiz';
import {
  calculateQuizScore,
  formatIndonesianNumber,
  getQuestionTimeLimit,
  getTimerPhase,
  resolveSubmittedAnswer,
} from '../utils/scoring';
import { soundEngine } from '../utils/soundEngine';
import { computePersonalStudentStats } from '../utils/topScorers';
import { CartoonImage } from './CartoonImage';
import { TopScorersSection } from './TopScorersSection';

interface QuizZoneViewProps {
  chapters: ChapterData[];
  chapterConfigs: Record<string, ChapterConfig>;
  activeStudent: StudentRecord;
  classroomSettings: ClassroomControlSettings;
  recentResults: QuizResult[];
  leaderboardResults?: QuizResult[];
  cloudUserEmail: string | null;
  cloudAuthLoading: boolean;
  onConnectGoogle: () => Promise<void>;
  onCompleteQuiz: (result: QuizResult) => void;
  onQuizInProgressChange: (inProgress: boolean) => void;
  onOpenMateriChapter: (chapterId: string) => void;
  onOpenGuide: () => void;
  onSwitchStudent: () => void;
  preselectedChapterId?: string | null;
}

type QuizPhase = 'lobby' | 'playing' | 'results';

const OPTION_KEYS: readonly QuizOptionKey[] = ['A', 'B', 'C', 'D'];
const DIFFICULTY_LEVELS: readonly DifficultyLevel[] = ['Mudah', 'Sedang', 'Sulit'];

const OPTION_CARD_CLASSES: Record<QuizOptionKey, string> = {
  A: 'option-a',
  B: 'option-b',
  C: 'option-c',
  D: 'option-d',
};

function getDifficultyPillStyle(level: DifficultyLevel, selected: boolean): string {
  if (!selected) {
    return 'text-slate-300 hover:text-white hover:bg-white/5 border-transparent';
  }
  switch (level) {
    case 'Mudah':
      return 'bg-emerald-500/25 text-emerald-200 border-emerald-400/50 shadow-[0_0_16px_-4px_rgba(16,185,129,0.5)]';
    case 'Sedang':
      return 'bg-amber-500/25 text-amber-200 border-amber-400/50 shadow-[0_0_16px_-4px_rgba(245,158,11,0.5)]';
    case 'Sulit':
      return 'bg-rose-500/25 text-rose-200 border-rose-400/50 shadow-[0_0_16px_-4px_rgba(244,63,94,0.5)]';
  }
}

function getDifficultyBadgeClass(difficulty: DifficultyLevel): string {
  switch (difficulty) {
    case 'Mudah':
      return 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40';
    case 'Sedang':
      return 'bg-amber-500/20 text-amber-300 border-amber-400/40';
    case 'Sulit':
      return 'bg-rose-500/20 text-rose-300 border-rose-400/40';
  }
}

export function QuizZoneView({
  chapters,
  chapterConfigs,
  activeStudent,
  classroomSettings,
  recentResults,
  leaderboardResults,
  cloudUserEmail,
  cloudAuthLoading,
  onConnectGoogle,
  onCompleteQuiz,
  onQuizInProgressChange,
  onOpenMateriChapter,
  onOpenGuide,
  onSwitchStudent,
  preselectedChapterId,
}: QuizZoneViewProps) {
  const studentName = activeStudent.username;
  const isStudentBlocked = activeStudent.status === 'Diblokir';
  const isQuizPausedByTeacher = !classroomSettings.quizAccessOpen;
  const canStartQuiz = !isStudentBlocked && !isQuizPausedByTeacher;

  const [phase, setPhase] = useState<QuizPhase>('lobby');
  const [activeChapterId, setActiveChapterId] = useState<string>(
    preselectedChapterId ?? chapters[0]?.id ?? 'bab-1'
  );
  const [activeDifficulty, setActiveDifficulty] = useState<DifficultyLevel>('Mudah');
  const [selectedDifficultyByChapter, setSelectedDifficultyByChapter] = useState<
    Record<string, DifficultyLevel>
  >(() => {
    const initial: Record<string, DifficultyLevel> = {};
    for (const ch of chapters) {
      initial[ch.id] = chapterConfigs[ch.id]?.difficulty ?? 'Mudah';
    }
    return initial;
  });

  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [questionTotalTime, setQuestionTotalTime] = useState(30);
  const [answers, setAnswers] = useState<QuizAnswerRecord[]>([]);
  const [streak, setStreak] = useState(0);
  const [lockedFeedback, setLockedFeedback] = useState<{
    selectedOption: QuizOptionKey | null;
    isCorrect: boolean;
    isTimeout: boolean;
  } | null>(null);
  const [shakeWrongKey, setShakeWrongKey] = useState<QuizOptionKey | null>(null);
  const [latestResult, setLatestResult] = useState<QuizResult | null>(null);

  const lockedRef = useRef(false);

  // Sync lobby difficulty selector when Admin updates default chapter configs
  useEffect(() => {
    setSelectedDifficultyByChapter((prev) => {
      const next = { ...prev };
      for (const ch of chapters) {
        next[ch.id] = chapterConfigs[ch.id]?.difficulty ?? prev[ch.id] ?? 'Mudah';
      }
      return next;
    });
  }, [chapters, chapterConfigs]);

  const activeChapter = useMemo(
    () => chapters.find((ch) => ch.id === activeChapterId) ?? chapters[0],
    [chapters, activeChapterId]
  );

  const activeConfig = chapterConfigs[activeChapter.id] ?? {
    chapterId: activeChapter.id,
    difficulty: 'Mudah' as DifficultyLevel,
    status: 'Aktif' as const,
  };

  const activeQuestions = useMemo(
    () =>
      activeChapter.questionsByDifficulty[activeDifficulty] ??
      activeChapter.questionsByDifficulty.Mudah,
    [activeChapter, activeDifficulty]
  );

  const currentQuestion = activeQuestions[currentIndex] ?? activeQuestions[0];

  const personalStats = useMemo(
    () => computePersonalStudentStats(recentResults, activeStudent.username),
    [recentResults, activeStudent.username]
  );

  useEffect(() => {
    onQuizInProgressChange(phase === 'playing');
    return () => {
      onQuizInProgressChange(false);
    };
  }, [phase, onQuizInProgressChange]);

  const handleSubmitOption = useCallback(
    (option: QuizOptionKey | null) => {
      if (lockedRef.current || phase !== 'playing' || !currentQuestion) {
        return;
      }
      lockedRef.current = true;

      const resolution = resolveSubmittedAnswer(option, currentQuestion.correctOption);
      const spent = Math.max(0, questionTotalTime - timeLeft);

      if (resolution.isCorrect) {
        soundEngine.playCorrectChime();
        setStreak((prev) => prev + 1);
      } else {
        soundEngine.playWrongBuzz();
        setStreak(0);
        if (resolution.selectedOption) {
          setShakeWrongKey(resolution.selectedOption);
        }
      }

      const record: QuizAnswerRecord = {
        questionId: currentQuestion.id,
        prompt: currentQuestion.prompt,
        selectedOption: resolution.selectedOption,
        correctOption: currentQuestion.correctOption,
        options: { ...currentQuestion.options },
        isCorrect: resolution.isCorrect,
        isTimeout: resolution.isTimeout,
        explanation: currentQuestion.explanation,
        timeSpentSeconds: spent,
      };

      setAnswers((prev) => [...prev, record]);
      setLockedFeedback(resolution);
    },
    [phase, currentQuestion, questionTotalTime, timeLeft]
  );

  // Countdown Timer Effect
  useEffect(() => {
    if (phase !== 'playing' || lockedFeedback !== null) {
      return;
    }

    const timerId = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timerId);
          return 0;
        }
        const next = prev - 1;
        if (next <= 5 && next > 0) {
          soundEngine.playCriticalTick();
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [phase, lockedFeedback, currentIndex]);

  // Trigger timeout handler safely when timeLeft reaches 0
  useEffect(() => {
    if (phase === 'playing' && timeLeft === 0 && lockedFeedback === null && !lockedRef.current) {
      handleSubmitOption(null);
    }
  }, [phase, timeLeft, lockedFeedback, handleSubmitOption]);

  const startQuizForChapter = useCallback(
    (chapterId: string, chosenDifficulty?: DifficultyLevel) => {
      const cfg = chapterConfigs[chapterId];
      if (!cfg || cfg.status !== 'Aktif' || !canStartQuiz) {
        soundEngine.playWrongBuzz();
        return;
      }

      const levelToPlay =
        chosenDifficulty ?? selectedDifficultyByChapter[chapterId] ?? cfg.difficulty;

      soundEngine.playUiClick();

      const limit = getQuestionTimeLimit(levelToPlay);
      lockedRef.current = false;
      setActiveChapterId(chapterId);
      setActiveDifficulty(levelToPlay);
      setCurrentIndex(0);
      setQuestionTotalTime(limit);
      setTimeLeft(limit);
      setAnswers([]);
      setStreak(0);
      setLockedFeedback(null);
      setShakeWrongKey(null);
      setLatestResult(null);
      setPhase('playing');
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [canStartQuiz, chapterConfigs, selectedDifficultyByChapter]
  );

  const handleNextQuestion = useCallback(() => {
    soundEngine.playUiClick();
    const total = activeQuestions.length;

    if (currentIndex + 1 < total) {
      const limit = getQuestionTimeLimit(activeDifficulty);
      lockedRef.current = false;
      setCurrentIndex((idx) => idx + 1);
      setQuestionTotalTime(limit);
      setTimeLeft(limit);
      setLockedFeedback(null);
      setShakeWrongKey(null);
      return;
    }

    // Finalize Quiz & Calculate Exact Score (18 pts per correct, Max 90%)
    const correctCount = answers.filter((a) => a.isCorrect).length;
    const summary = calculateQuizScore(correctCount, total);

    const completed: QuizResult = {
      id: `quiz-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      studentName: studentName.trim(),
      chapterId: activeChapter.id,
      chapterTitle: `BAB ${activeChapter.number}: ${activeChapter.title}`,
      difficulty: activeDifficulty,
      correctCount: summary.correctCount,
      wrongCount: summary.wrongCount,
      totalQuestions: summary.totalQuestions,
      totalPoints: summary.totalPoints,
      percentageScore: summary.percentageScore,
      completedAt: new Date().toISOString(),
      answers,
    };

    setLatestResult(completed);
    setPhase('results');
    window.scrollTo({ top: 0, behavior: 'auto' });
    onCompleteQuiz(completed);

    soundEngine.playFanfare(summary.percentageScore >= 54);
    try {
      void confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#ef4444', '#ffffff', '#fbbf24', '#10b981'],
      });
    } catch {
      // Ignore confetti errors in reduced environments
    }
  }, [activeChapter, activeDifficulty, activeQuestions.length, answers, currentIndex, onCompleteQuiz, studentName]);

  // Keyboard shortcuts during gameplay (1-4, A-D, Enter for next)
  useEffect(() => {
    if (phase !== 'playing') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (lockedFeedback === null) {
        const key = e.key.toUpperCase();
        if (key === '1' || key === 'A') handleSubmitOption('A');
        else if (key === '2' || key === 'B') handleSubmitOption('B');
        else if (key === '3' || key === 'C') handleSubmitOption('C');
        else if (key === '4' || key === 'D') handleSubmitOption('D');
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleNextQuestion();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [phase, lockedFeedback, handleSubmitOption, handleNextQuestion]);

  // ---------------- RENDER: LOBBY ----------------
  if (phase === 'lobby') {
    const guideSteps = [
      {
        step: 1,
        title: 'Pilih BAB & Level Soal',
        desc: 'Setiap BAB punya 3 bank soal berbeda: Mudah (30d), Sedang (22d), dan Sulit (15d). Pilih level langsung di kartu BAB.',
      },
      {
        step: 2,
        title: 'Perhatikan Timer Dinamis',
        desc: 'Bar waktu berubah warna Hijau -> Emas -> Merah berkedip saat tersisa kurang dari 5 detik.',
      },
      {
        step: 3,
        title: 'Efek Streak & Kartu 3D',
        desc: 'Jawab berturut-turut dengan benar untuk memicu efek Streak! Pembahasan langsung muncul di setiap soal.',
      },
      {
        step: 4,
        title: 'Sistem Bobot Skor Presisi',
        desc: 'Setiap 1 soal benar bernilai 18 poin. Persentase nilai akhir dibatasi maksimal tepat 90%.',
      },
    ];

    return (
      <section aria-label="Zona Kuis Siswa" className="animate-view-enter space-y-7">
        {/* Active Student Profile & Pancasila Hero Banner */}
        <div className="glass-panel-elevated rounded-2xl p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between gap-5">
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-wide text-amber-300">
                Arena Kuis Pendidikan Pancasila SD/MI Kelas V
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight text-balance">
                Zona Kuis Interaktif Nusantara
              </h1>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Pilih tingkat kesulitan <span className="text-emerald-300 font-semibold">Mudah</span>,{' '}
                <span className="text-amber-300 font-semibold">Sedang</span>, atau{' '}
                <span className="text-rose-300 font-semibold">Sulit</span> di setiap BAB. Semua hasil evaluasi otomatis tersimpan ke Cloud &amp; IndexedDB lokal.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/70 border border-amber-400/25 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-600/30 to-amber-500/30 border border-amber-400/45 flex items-center justify-center shrink-0">
                    <User className="w-5 h-5 text-amber-300" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-slate-400">Dasbor Siswa Aktif</p>
                    <p
                      data-testid="active-student-name"
                      className="font-display text-base font-bold text-white truncate"
                    >
                      {activeStudent.username}
                    </p>
                    <p className="text-xs text-slate-300 tabular-nums mt-0.5">
                      {personalStats.attemptsCount > 0
                        ? `${personalStats.attemptsCount} kuis selesai · Terbaik ${formatIndonesianNumber(
                            personalStats.bestPoints
                          )} poin (${formatIndonesianNumber(personalStats.bestPercentage)}%)`
                        : 'Belum ada skor · Selesaikan kuis untuk masuk Top Scorers'}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      onOpenGuide();
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold text-slate-200 transition-colors"
                  >
                    <HelpCircle className="w-3.5 h-3.5 text-amber-300" />
                    <span>Panduan</span>
                  </button>
                  <button
                    type="button"
                    data-testid="switch-student-btn"
                    onClick={() => {
                      soundEngine.playUiClick();
                      onSwitchStudent();
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/35 text-xs font-semibold text-rose-200 transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Ganti Siswa</span>
                  </button>
                </div>
              </div>

              <div className="pt-2.5 border-t border-white/10 flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2 text-xs text-left min-w-0">
                  <Cloud
                    className={`w-3.5 h-3.5 shrink-0 ${
                      cloudUserEmail ? 'text-emerald-300' : 'text-amber-300'
                    }`}
                  />
                  {cloudUserEmail ? (
                    <span className="text-emerald-300 font-medium truncate">
                      Tersinkron ke Guru ({cloudUserEmail})
                    </span>
                  ) : (
                    <span className="text-slate-300">
                      Hubungkan Google agar nilai masuk otomatis ke perangkat Guru
                    </span>
                  )}
                </div>
                {!cloudUserEmail && (
                  <button
                    type="button"
                    disabled={cloudAuthLoading}
                    data-testid="quiz-connect-google-btn"
                    onClick={() => {
                      soundEngine.playUiClick();
                      void onConnectGoogle();
                    }}
                    className="px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-xs font-semibold text-amber-200 transition-colors shrink-0 disabled:opacity-50"
                  >
                    {cloudAuthLoading ? 'Menghubungkan...' : 'Hubungkan Google'}
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 group relative overflow-hidden rounded-xl border border-amber-400/25 min-h-[190px]">
            <CartoonImage
              src={HERO_ILLUSTRATION.src}
              alt={HERO_ILLUSTRATION.alt}
              fallbackTitle="Zona Kuis Pendidikan Pancasila"
              className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent"
            />
            <p className="pointer-events-none absolute bottom-3 left-3.5 right-3.5 text-xs font-medium text-amber-100">
              60 Soal Interaktif · 4 BAB × 3 Tingkat Kesulitan
            </p>
          </div>
        </div>

        {/* Teacher Restrictions / Announcements */}
        {isStudentBlocked && (
          <div
            role="alert"
            data-testid="student-blocked-banner"
            className="rounded-2xl p-5 bg-rose-500/15 border border-rose-400/45 flex items-start gap-3"
          >
            <Ban className="w-5 h-5 text-rose-300 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h2 className="font-display text-base font-bold text-rose-200">
                Akses Kuis Dinonaktifkan oleh Guru Kelas
              </h2>
              <p className="text-xs sm:text-sm text-rose-100/90 leading-relaxed">
                Akunmu sedang dibatasi sementara oleh Pak Ridwan. Kamu tetap dapat membaca Buku Materi &amp; Glosarium sambil menunggu pengaktifan kembali.
              </p>
            </div>
          </div>
        )}

        {!isStudentBlocked && isQuizPausedByTeacher && (
          <div
            role="status"
            data-testid="quiz-paused-banner"
            className="rounded-2xl p-5 bg-amber-500/12 border border-amber-400/40 flex items-start gap-3"
          >
            <PauseCircle className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h2 className="font-display text-base font-bold text-amber-200">
                Pengerjaan Kuis Sedang Dijeda Guru Kelas
              </h2>
              <p className="text-xs sm:text-sm text-amber-100/90 leading-relaxed">
                Pak Ridwan sedang menjeda sesi kuis untuk kelas V. Silakan pelajari Buku Materi terlebih dahulu hingga kuis dibuka kembali.
              </p>
            </div>
          </div>
        )}

        {activeStudent.teacherNote.trim() !== '' && (
          <div
            data-testid="student-teacher-note"
            className="rounded-2xl p-4 sm:px-6 bg-emerald-500/10 border border-emerald-400/35 flex items-start gap-3"
          >
            <MessageSquare className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <p className="text-xs font-semibold text-emerald-300">
                Catatan Bimbingan Guru Kelas untuk {activeStudent.username}
              </p>
              <p className="text-sm text-slate-100 leading-relaxed">
                {activeStudent.teacherNote}
              </p>
            </div>
          </div>
        )}

        {classroomSettings.classAnnouncement.trim() !== '' && (
          <div className="rounded-2xl p-4 sm:px-6 bg-amber-500/10 border border-amber-400/30 flex items-start gap-3">
            <Megaphone className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <p className="text-xs font-semibold text-amber-300">Pengumuman Guru Kelas</p>
              <p className="text-sm text-slate-100 leading-relaxed">
                {classroomSettings.classAnnouncement}
              </p>
            </div>
          </div>
        )}

        {/* Panel Panduan Pengerjaan (4 Numbered Steps) */}
        <div className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <HelpCircle className="w-5 h-5 text-amber-300 shrink-0" />
            <h2 className="font-display text-lg sm:text-xl font-bold text-white">
              Panduan Pengerjaan Kuis
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {guideSteps.map((item) => (
              <div
                key={item.step}
                className="feature-card-materi p-4 rounded-xl bg-white/[0.04] border border-white/10 space-y-2"
              >
                <div className="flex items-center gap-2.5">
                  <span className="font-display w-7 h-7 rounded-lg bg-gradient-to-br from-rose-600 to-amber-500 text-white text-sm font-bold flex items-center justify-center shrink-0 shadow">
                    {item.step}
                  </span>
                  <h3 className="text-sm font-semibold text-white leading-snug">
                    {item.title}
                  </h3>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Kartu Pemilihan BAB & Tingkat Kesulitan (Mudah / Sedang / Sulit per BAB) */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl font-bold text-white">
              Pilih BAB &amp; Tingkat Kesulitan Soal
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Setiap BAB memiliki soal tersendiri untuk level Mudah, Sedang, dan Sulit
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {chapters.map((chapter) => {
              const cfg = chapterConfigs[chapter.id] ?? {
                chapterId: chapter.id,
                difficulty: 'Mudah' as DifficultyLevel,
                status: 'Aktif' as const,
              };
              const isActive = cfg.status === 'Aktif';
              const chosenDifficulty = selectedDifficultyByChapter[chapter.id] ?? cfg.difficulty;
              const questionBank = chapter.questionsByDifficulty[chosenDifficulty];
              const timePerQuestion = getQuestionTimeLimit(chosenDifficulty);
              const isHighlighted = preselectedChapterId === chapter.id;

              return (
                <article
                  key={chapter.id}
                  className={`chapter-hover-card rounded-2xl overflow-hidden flex flex-col justify-between border transition-all ${
                    isActive
                      ? `glass-panel-elevated hover:border-amber-400/55 hover:shadow-[0_18px_38px_-12px_rgba(245,158,11,0.35)] ${
                          isHighlighted ? 'ring-2 ring-amber-400/60' : ''
                        }`
                      : 'bg-slate-900/45 border-white/5 opacity-55'
                  }`}
                >
                  {/* Cartoon Thumbnail Header */}
                  <div className="group relative h-44 overflow-hidden border-b border-white/10">
                    <CartoonImage
                      src={chapter.illustrationSrc}
                      alt={chapter.illustrationAlt}
                      fallbackTitle={`BAB ${chapter.number}: ${chapter.title}`}
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#12111f] via-[#12111f]/35 to-transparent"
                    />
                    <div className="absolute bottom-3 left-5 right-5 flex items-center justify-between gap-2">
                      <span className="font-mono-num text-xs font-bold text-amber-300">
                        BAB {chapter.number}
                        {chapter.sourcePages ? ` · ${chapter.sourcePages}` : ''}
                      </span>
                      <span
                        className={`text-xs font-semibold px-2.5 py-1 rounded-lg border backdrop-blur-sm ${getDifficultyBadgeClass(
                          chosenDifficulty
                        )}`}
                      >
                        {chosenDifficulty}
                      </span>
                    </div>
                  </div>

                  {/* Card Body & Per-Chapter Difficulty Switcher */}
                  <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-1.5">
                      <h3 className="font-display text-lg sm:text-xl font-bold text-white leading-snug">
                        {chapter.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                        {chapter.subtitle}
                      </p>
                    </div>

                    {/* Interactive Per-BAB Difficulty Selector */}
                    <div className="space-y-2">
                      <span className="block text-xs font-semibold text-slate-300">
                        Pilih Tingkat Kesulitan Soal BAB {chapter.number}:
                      </span>
                      <div
                        role="group"
                        aria-label={`Pilih tingkat kesulitan BAB ${chapter.number}`}
                        className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-950/80 border border-white/10"
                      >
                        {DIFFICULTY_LEVELS.map((level) => {
                          const selected = chosenDifficulty === level;
                          const countForLevel = chapter.questionsByDifficulty[level].length;
                          return (
                            <button
                              key={level}
                              type="button"
                              disabled={!isActive}
                              aria-pressed={selected}
                              data-testid={`quiz-diff-${chapter.id}-${level}`}
                              onClick={() => {
                                soundEngine.playUiClick();
                                setSelectedDifficultyByChapter((prev) => ({
                                  ...prev,
                                  [chapter.id]: level,
                                }));
                              }}
                              className={`py-1.5 px-2 rounded-lg text-xs font-semibold border transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 disabled:cursor-not-allowed ${getDifficultyPillStyle(
                                level,
                                selected
                              )}`}
                            >
                              {level} ({countForLevel})
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-3 pt-2 border-t border-white/10">
                      <div className="flex items-center justify-between text-xs text-slate-300 tabular-nums">
                        <span>{questionBank.length} Soal {chosenDifficulty}</span>
                        <span>{timePerQuestion} detik / soal</span>
                      </div>

                      <button
                        type="button"
                        disabled={!isActive || !canStartQuiz}
                        onClick={() => startQuizForChapter(chapter.id, chosenDifficulty)}
                        data-testid={`chapter-quiz-card-${chapter.id}`}
                        aria-label={
                          !isActive
                            ? `BAB ${chapter.number}: ${chapter.title} Tidak Aktif dan Terkunci`
                            : isStudentBlocked
                            ? `BAB ${chapter.number} tidak dapat dimulai karena akun siswa diblokir guru`
                            : isQuizPausedByTeacher
                            ? `BAB ${chapter.number} dijeda sementara oleh Guru Kelas`
                            : `Mulai Kuis BAB ${chapter.number}: ${chapter.title} (${chosenDifficulty})`
                        }
                        className={`w-full py-2.5 px-4 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                          isActive && canStartQuiz
                            ? 'bg-gradient-to-r from-rose-600 via-red-600 to-amber-500 text-white shadow-lg shadow-rose-500/25 hover:brightness-110 cursor-pointer'
                            : 'bg-slate-800/80 text-slate-400 border border-white/10 cursor-not-allowed'
                        }`}
                      >
                        {!isActive ? (
                          <>
                            <Lock className="w-4 h-4" />
                            <span>Terkunci (Tidak Aktif)</span>
                          </>
                        ) : isStudentBlocked ? (
                          <>
                            <Ban className="w-4 h-4" />
                            <span>Akses Diblokir Guru</span>
                          </>
                        ) : isQuizPausedByTeacher ? (
                          <>
                            <PauseCircle className="w-4 h-4" />
                            <span>Kuis Dijeda Guru</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-4 h-4 fill-current" />
                            <span>Mulai Kuis ({chosenDifficulty})</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Top Scorers Leaderboard (Top 5 by Chapter & Difficulty) */}
        <TopScorersSection
          chapters={chapters}
          results={leaderboardResults ?? recentResults}
          activeStudentName={activeStudent.username}
          onPlayClick={() => soundEngine.playUiClick()}
          testId="quiz-zone-top-scorers"
        />

        {/* Recent Results Preview */}
        {recentResults.length > 0 && (
          <div className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2">
              <History className="w-5 h-5 text-amber-300" />
              <h2 className="font-display text-lg font-bold text-white">
                Riwayat Pengerjaan Terakhir
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {recentResults.slice(0, 3).map((res) => (
                <div
                  key={res.id}
                  className="p-4 rounded-xl bg-white/[0.04] border border-white/10 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-white truncate">
                      {res.studentName}
                    </span>
                    <span className="font-display text-base font-bold text-amber-300 tabular-nums">
                      {formatIndonesianNumber(res.percentageScore)}%
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 truncate">{res.chapterTitle}</p>
                  <p className="text-xs text-slate-400 tabular-nums">
                    {formatIndonesianNumber(res.totalPoints)} poin · {res.correctCount}/
                    {res.totalQuestions} benar · {res.difficulty}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    );
  }

  // ---------------- RENDER: PLAYING ARENA ----------------
  if (phase === 'playing') {
    const timerPhase = getTimerPhase(timeLeft, questionTotalTime);
    const timerPercent = Math.max(
      0,
      Math.min(100, (timeLeft / Math.max(1, questionTotalTime)) * 100)
    );
    const correctSoFar = answers.filter((a) => a.isCorrect).length;

    const timerBarColor =
      timerPhase === 'critical'
        ? 'bg-rose-500 animate-timer-critical'
        : timerPhase === 'warning'
        ? 'bg-amber-400'
        : 'bg-emerald-400';

    const timerTextColor =
      timerPhase === 'critical'
        ? 'text-rose-300 animate-timer-critical'
        : timerPhase === 'warning'
        ? 'text-amber-300'
        : 'text-emerald-300';

    return (
      <section aria-label="Arena Gameplay Kuis" className="animate-view-enter space-y-5">
        {/* Gameplay Top HUD */}
        <div className="glass-panel-elevated rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-500/25 to-amber-500/25 border border-amber-400/40 flex items-center justify-center shrink-0">
                <User className="w-5 h-5 text-amber-300" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-white truncate">{studentName.trim()}</p>
                <p className="text-xs text-slate-300 truncate">
                  BAB {activeChapter.number}: {activeChapter.title} · Level {activeDifficulty}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 sm:gap-5 tabular-nums">
              {streak >= 2 && (
                <div
                  key={streak}
                  data-testid="streak-badge"
                  className="animate-streak-pop flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/20 border border-amber-400/50 text-amber-200 text-xs font-bold shadow-[0_0_16px_-4px_rgba(251,191,36,0.65)]"
                >
                  <Flame className="w-3.5 h-3.5 text-amber-300" />
                  <span>Streak ×{streak}</span>
                </div>
              )}

              <div className="text-right">
                <p className="text-[11px] text-slate-400 font-medium">Nomor Soal</p>
                <p className="font-display text-lg font-bold text-white" data-testid="question-progress">
                  {currentIndex + 1} / {activeQuestions.length}
                </p>
              </div>

              <div className="h-8 w-px bg-white/10" aria-hidden="true" />

              <div className="text-right">
                <p className="text-[11px] text-slate-400 font-medium">Benar</p>
                <p className="font-display text-lg font-bold text-emerald-300" data-testid="correct-counter">
                  {correctSoFar}
                </p>
              </div>

              <div className="h-8 w-px bg-white/10" aria-hidden="true" />

              <div className="flex items-center gap-1.5 min-w-[74px] justify-end">
                <Clock className={`w-4 h-4 ${timerTextColor}`} />
                <span
                  data-testid="timer-countdown"
                  className={`font-display text-xl font-bold ${timerTextColor}`}
                >
                  {timeLeft}d
                </span>
              </div>
            </div>
          </div>

          {/* Smooth Dynamic Timer Progress Bar */}
          <div
            role="progressbar"
            aria-label="Sisa waktu soal"
            aria-valuenow={timeLeft}
            aria-valuemin={0}
            aria-valuemax={questionTotalTime}
            className="w-full h-2.5 rounded-full bg-slate-900/90 overflow-hidden border border-white/10"
          >
            <div
              className={`h-full rounded-full transition-all duration-500 ease-linear ${timerBarColor}`}
              style={{ width: `${timerPercent}%` }}
            />
          </div>
        </div>

        {/* Question Prompt Card */}
        <div className="glass-panel-elevated rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-amber-300">
              Pertanyaan {currentIndex + 1} dari {activeQuestions.length} · Tingkat {activeDifficulty}
            </p>
            <h2 className="font-display text-lg sm:text-2xl font-bold text-white leading-snug text-balance">
              {currentQuestion.prompt}
            </h2>
          </div>

          {/* 4 Neon-3D Tactile Option Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {OPTION_KEYS.map((key, idx) => {
              const text = currentQuestion.options[key];
              const isLocked = lockedFeedback !== null;
              const isSelected = lockedFeedback?.selectedOption === key;
              const isCorrectOption = currentQuestion.correctOption === key;
              const shouldShake = shakeWrongKey === key;

              let stateClasses = '';
              if (isLocked) {
                if (isCorrectOption) {
                  stateClasses = 'ring-4 ring-emerald-300 brightness-110';
                } else if (isSelected && !isCorrectOption) {
                  stateClasses = 'ring-4 ring-rose-300 opacity-90';
                } else {
                  stateClasses = 'opacity-45 grayscale-[30%]';
                }
              }

              return (
                <button
                  key={key}
                  type="button"
                  disabled={isLocked}
                  onClick={() => handleSubmitOption(key)}
                  data-testid={`quiz-option-${key}`}
                  className={`option-card-3d ${OPTION_CARD_CLASSES[key]} ${stateClasses} ${
                    shouldShake ? 'animate-shake' : ''
                  } text-left rounded-2xl p-4 sm:p-5 flex items-start gap-3.5 text-white cursor-pointer disabled:cursor-default focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/60`}
                >
                  <span className="font-display w-9 h-9 rounded-xl bg-black/25 border border-white/25 flex items-center justify-center text-base font-bold shrink-0">
                    {key}
                  </span>
                  <div className="flex-1 space-y-1 min-w-0">
                    <p className="text-sm sm:text-base font-semibold leading-snug">{text}</p>
                    <p className="text-[11px] text-white/75">
                      {isLocked && isCorrectOption
                        ? 'Jawaban Benar'
                        : isLocked && isSelected
                        ? 'Pilihan Kamu'
                        : `Tekan ${idx + 1} atau ${key}`}
                    </p>
                  </div>
                  {isLocked && isCorrectOption && (
                    <CheckCircle2 className="w-6 h-6 text-white shrink-0 mt-0.5" />
                  )}
                  {isLocked && isSelected && !isCorrectOption && (
                    <XCircle className="w-6 h-6 text-white shrink-0 mt-0.5" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Pembahasan Singkat (Appears immediately after answer or timeout) */}
          {lockedFeedback && (
            <div
              role="status"
              data-testid="explanation-panel"
              className={`animate-view-enter rounded-2xl p-5 border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                lockedFeedback.isCorrect
                  ? 'bg-emerald-500/15 border-emerald-400/40'
                  : 'bg-rose-500/15 border-rose-400/40'
              }`}
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  {lockedFeedback.isCorrect ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0" />
                  ) : (
                    <XCircle className="w-5 h-5 text-rose-300 shrink-0" />
                  )}
                  <h3 className="font-display text-base font-bold text-white">
                    {lockedFeedback.isCorrect
                      ? 'Tepat Sekali! (+18 poin)'
                      : lockedFeedback.isTimeout
                      ? `Waktu Habis! Kunci Jawaban: ${currentQuestion.correctOption}`
                      : `Kurang Tepat! Kunci Jawaban: ${currentQuestion.correctOption}`}
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                  <span className="font-semibold text-white">Pembahasan:</span>{' '}
                  {currentQuestion.explanation}
                </p>
              </div>

              <button
                type="button"
                onClick={handleNextQuestion}
                data-testid="next-question-btn"
                className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white text-slate-950 hover:bg-amber-100 font-bold text-sm transition-colors whitespace-nowrap shrink-0 shadow-lg"
              >
                <span>
                  {currentIndex + 1 < activeQuestions.length
                    ? 'Soal Berikutnya'
                    : 'Lihat Hasil Evaluasi'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </section>
    );
  }

  // ---------------- RENDER: RESULTS EVALUATION ----------------
  const result = latestResult;
  if (!result) {
    return null;
  }

  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const visualRatio = Math.max(0, Math.min(1, result.percentageScore / 100));
  const strokeDashoffset = circumference * (1 - visualRatio);

  return (
    <section aria-label="Hasil Evaluasi Siswa" className="animate-view-enter space-y-6">
      {/* Modern Score Card with Circular Progress Gauge */}
      <div className="glass-panel-elevated rounded-2xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Circular Progress Gauge */}
        <div className="lg:col-span-4 flex flex-col items-center justify-center text-center space-y-3">
          <div className="relative w-44 h-44 flex items-center justify-center">
            <svg className="w-44 h-44 -rotate-90" viewBox="0 0 160 160">
              <circle
                cx="80"
                cy="80"
                r={radius}
                fill="none"
                stroke="rgba(255,255,255,0.1)"
                strokeWidth="11"
              />
              <circle
                cx="80"
                cy="80"
                r={radius}
                fill="none"
                stroke="url(#scoreGradient)"
                strokeWidth="11"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-700 ease-out"
              />
              <defs>
                <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#f43f5e" />
                  <stop offset="100%" stopColor="#fbbf24" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center px-4">
              <span
                data-testid="final-percentage"
                className="font-display text-3xl sm:text-4xl font-bold text-white tabular-nums"
              >
                {formatIndonesianNumber(result.percentageScore)}%
              </span>
              <span className="text-xs font-semibold text-amber-300 mt-0.5">
                Maks. 90%
              </span>
            </div>
          </div>
          <p className="text-xs text-slate-400">
            Skala maksimal 90% meskipun semua jawaban benar
          </p>
        </div>

        {/* Summary Metrics & Actions */}
        <div className="lg:col-span-8 space-y-5">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-amber-300 text-xs font-semibold">
              <Trophy className="w-4 h-4" />
              <span>Evaluasi Selesai · {result.chapterTitle}</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
              {result.percentageScore >= 72
                ? `Luar Biasa, ${result.studentName}!`
                : result.percentageScore >= 54
                ? `Bagus, ${result.studentName}!`
                : `Terus Berlatih, ${result.studentName}!`}
            </h1>
            <p className="text-sm text-slate-300">
              Tingkat Kesulitan: <span className="font-semibold text-white">{result.difficulty}</span>{' '}
              · Hasil tersimpan otomatis ke IndexedDB lokal.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 tabular-nums">
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-400/30 space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-amber-300 font-semibold">
                <Award className="w-4 h-4" />
                <span>Total Poin</span>
              </div>
              <p data-testid="final-points" className="font-display text-2xl font-bold text-white">
                {formatIndonesianNumber(result.totalPoints)}
              </p>
              <p className="text-[11px] text-slate-400">18 poin / soal benar</p>
            </div>

            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-400/30 space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-emerald-300 font-semibold">
                <ShieldCheck className="w-4 h-4" />
                <span>Jawaban Benar</span>
              </div>
              <p data-testid="final-correct" className="font-display text-2xl font-bold text-white">
                {result.correctCount} Soal
              </p>
              <p className="text-[11px] text-slate-400">Dari {result.totalQuestions} pertanyaan</p>
            </div>

            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-400/30 space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-rose-300 font-semibold">
                <XCircle className="w-4 h-4" />
                <span>Jawaban Salah</span>
              </div>
              <p data-testid="final-wrong" className="font-display text-2xl font-bold text-white">
                {result.wrongCount} Soal
              </p>
              <p className="text-[11px] text-slate-400">Termasuk waktu habis</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => startQuizForChapter(activeChapter.id, activeDifficulty)}
              disabled={activeConfig.status !== 'Aktif' || !canStartQuiz}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-amber-500 text-white text-sm font-bold hover:brightness-110 transition-all disabled:opacity-45"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Ulangi Level {activeDifficulty}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                setPhase('lobby');
              }}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-sm font-semibold transition-colors"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>Pilih BAB / Level Lain</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                onOpenMateriChapter(activeChapter.id);
              }}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 text-sm font-semibold transition-colors"
            >
              <BookOpen className="w-4 h-4 text-amber-300" />
              <span>Pelajari Ulang Materi</span>
            </button>
          </div>
        </div>
      </div>

      {/* Review Jawaban Lengkap */}
      <div className="glass-panel rounded-2xl p-5 sm:p-7 space-y-4">
        <h2 className="font-display text-xl font-bold text-white">
          Review Jawaban Lengkap
        </h2>

        <div className="space-y-3.5">
          {result.answers.map((item, idx) => (
            <div
              key={item.questionId}
              className={`p-4 sm:p-5 rounded-xl border space-y-2.5 ${
                item.isCorrect
                  ? 'bg-emerald-500/[0.07] border-emerald-400/30'
                  : 'bg-rose-500/[0.07] border-rose-400/30'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono-num text-xs font-bold text-slate-300">
                  Soal {idx + 1} · {item.timeSpentSeconds} detik
                </span>
                <span
                  className={`text-xs font-semibold flex items-center gap-1.5 ${
                    item.isCorrect ? 'text-emerald-300' : 'text-rose-300'
                  }`}
                >
                  {item.isCorrect ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Benar (+18 poin)</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4" />
                      <span>{item.isTimeout ? 'Waktu Habis (0 poin)' : 'Salah (0 poin)'}</span>
                    </>
                  )}
                </span>
              </div>

              <p className="text-sm sm:text-base font-semibold text-white leading-snug">
                {item.prompt}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm">
                <div className="p-2.5 rounded-lg bg-black/25 border border-white/10">
                  <span className="text-slate-400">Jawaban Siswa: </span>
                  <span className={item.isCorrect ? 'text-emerald-300 font-semibold' : 'text-rose-300 font-semibold'}>
                    {item.selectedOption
                      ? `${item.selectedOption}. ${item.options[item.selectedOption]}`
                      : 'Tidak dijawab (Waktu Habis)'}
                  </span>
                </div>
                <div className="p-2.5 rounded-lg bg-black/25 border border-white/10">
                  <span className="text-slate-400">Kunci Jawaban: </span>
                  <span className="text-emerald-300 font-semibold">
                    {item.correctOption}. {item.options[item.correctOption]}
                  </span>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                <span className="font-semibold text-white">Pembahasan:</span> {item.explanation}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
