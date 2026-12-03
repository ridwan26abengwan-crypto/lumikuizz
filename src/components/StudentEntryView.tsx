import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Cloud,
  Gamepad2,
  HelpCircle,
  Lock,
  Megaphone,
  ShieldCheck,
  SlidersHorizontal,
  User,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { HERO_ILLUSTRATION } from '../data/chapters';
import type {
  ChapterConfig,
  ChapterData,
  ClassroomControlSettings,
  QuizResult,
  StudentRecord,
} from '../types/quiz';
import { CartoonImage } from './CartoonImage';
import { TopScorersSection } from './TopScorersSection';

interface StudentEntryViewProps {
  initialStep?: 'panduan' | 'login';
  activeStudent: StudentRecord | null;
  lastSavedUsername: string;
  classroomSettings: ClassroomControlSettings;
  chapterConfigs: Record<string, ChapterConfig>;
  chapters: ChapterData[];
  recentResults: QuizResult[];
  totalChapters: number;
  cloudUserEmail: string | null;
  cloudDisplayName: string | null;
  cloudAuthLoading: boolean;
  cloudAuthError: string;
  onConnectGoogle: () => Promise<void>;
  onDisconnectGoogle: () => Promise<void>;
  onAttemptStudentLogin: (username: string) => Promise<{ ok: boolean; error?: string }> | { ok: boolean; error?: string };
  onContinueAsActiveStudent: () => void;
  onOpenMateri: () => void;
  onOpenAdminPanel: () => void;
  onPlayClick: () => void;
}

const GUIDE_STEPS = [
  {
    number: '01',
    title: 'Baca Panduan Sebelum Masuk',
    desc: 'Pahami seluruh alur belajar, aturan waktu, dan tata tertib kelas sebelum memasukkan username siswa.',
    icon: HelpCircle,
    tone: 'text-amber-300',
  },
  {
    number: '02',
    title: 'Masuk dengan Username Siswa',
    desc: 'Gunakan nama lengkap atau username yang didaftarkan Guru Kelas agar nilai dan progres tersimpan akurat.',
    icon: User,
    tone: 'text-sky-300',
  },
  {
    number: '03',
    title: 'Pelajari Buku Materi & Glosarium',
    desc: 'Baca ringkasan 4 BAB Pendidikan Pancasila, lihat gambar buku asli, dan tandai istilah glosarium yang dikuasai.',
    icon: BookOpen,
    tone: 'text-emerald-300',
  },
  {
    number: '04',
    title: 'Kerjakan Kuis & Raih Poin Presisi',
    desc: 'Pilih level Mudah (30d), Sedang (22d), atau Sulit (15d). Setiap soal benar bernilai 18 poin (maks. 90%).',
    icon: Award,
    tone: 'text-rose-300',
  },
] as const;

const CLASS_RULES = [
  'Kerjakan soal secara jujur dan mandiri sesuai nilai Pancasila.',
  'Perhatikan bar waktu: Hijau (aman), Kuning (setengah waktu), dan Merah berkedip (< 5 detik).',
  'Guru Kelas memantau status aktif akun, catatan bimbingan, dan rekap nilai setiap siswa.',
  'Jika akses akun dinonaktifkan atau kuis dijeda Guru Kelas, tunggu arahan Pak Ridwan.',
] as const;

export function StudentEntryView({
  initialStep = 'panduan',
  activeStudent,
  lastSavedUsername,
  classroomSettings,
  chapterConfigs,
  chapters,
  recentResults,
  totalChapters,
  cloudUserEmail,
  cloudDisplayName,
  cloudAuthLoading,
  cloudAuthError,
  onConnectGoogle,
  onDisconnectGoogle,
  onAttemptStudentLogin,
  onContinueAsActiveStudent,
  onOpenMateri,
  onOpenAdminPanel,
  onPlayClick,
}: StudentEntryViewProps) {
  const [step, setStep] = useState<'panduan' | 'login'>(initialStep);
  const [usernameInput, setUsernameInput] = useState<string>(
    activeStudent?.username ?? lastSavedUsername ?? ''
  );
  const [loginError, setLoginError] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const usernameInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setStep(initialStep);
  }, [initialStep]);

  useEffect(() => {
    if (cloudDisplayName && usernameInput.trim() === '') {
      setUsernameInput(cloudDisplayName);
    }
  }, [cloudDisplayName, usernameInput]);

  useEffect(() => {
    if (step === 'login') {
      usernameInputRef.current?.focus();
    }
  }, [step]);

  const activeChapterCount = Object.values(chapterConfigs).filter(
    (cfg) => cfg.status === 'Aktif'
  ).length;

  const handleGoToLoginStep = () => {
    onPlayClick();
    setLoginError('');
    setStep('login');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleBackToGuide = () => {
    onPlayClick();
    setLoginError('');
    setStep('panduan');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      const result = await onAttemptStudentLogin(usernameInput);
      if (!result.ok) {
        setLoginError(result.error ?? 'Username siswa tidak dapat digunakan.');
        usernameInputRef.current?.focus();
        return;
      }
      setLoginError('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      aria-label={step === 'panduan' ? 'Panduan Penggunaan Siswa' : 'Masuk Username Siswa'}
      className="animate-view-enter space-y-6"
    >
      {/* Top Step Indicator Strip */}
      <div className="glass-panel rounded-2xl px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-xs sm:text-sm font-semibold">
          <div
            className={`flex items-center gap-2 ${
              step === 'panduan' ? 'text-amber-300' : 'text-emerald-300'
            }`}
          >
            <span
              className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold ${
                step === 'panduan'
                  ? 'bg-amber-500/25 border border-amber-400/50 text-amber-200'
                  : 'bg-emerald-500/25 border border-emerald-400/50 text-emerald-200'
              }`}
            >
              {step === 'panduan' ? '1' : <CheckCircle2 className="w-3.5 h-3.5" />}
            </span>
            <span>Panduan Penggunaan</span>
          </div>

          <span aria-hidden="true" className="text-slate-500">
            /
          </span>

          <div
            className={`flex items-center gap-2 ${
              step === 'login' ? 'text-amber-300' : 'text-slate-400'
            }`}
          >
            <span
              className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold ${
                step === 'login'
                  ? 'bg-amber-500/25 border border-amber-400/50 text-amber-200'
                  : 'bg-white/5 border border-white/10 text-slate-400'
              }`}
            >
              2
            </span>
            <span>Masuk Username Siswa</span>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-300 tabular-nums">
          <span
            className={
              classroomSettings.quizAccessOpen ? 'text-emerald-300 font-semibold' : 'text-rose-300 font-semibold'
            }
          >
            {classroomSettings.quizAccessOpen ? 'Kuis Kelas Dibuka' : 'Kuis Dijeda Guru'}
          </span>
          <span aria-hidden="true" className="text-slate-600">
            ·
          </span>
          <span>
            {activeChapterCount}/{totalChapters} BAB Aktif
          </span>
        </div>
      </div>

      {/* Teacher Announcement Banner (if set by Guru Kelas) */}
      {classroomSettings.classAnnouncement.trim() !== '' && (
        <div
          role="status"
          className="rounded-2xl p-4 sm:px-6 bg-amber-500/12 border border-amber-400/35 flex items-start gap-3"
        >
          <Megaphone className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="text-xs font-semibold text-amber-300">
              Pengumuman Guru Kelas (Pak Ridwan)
            </p>
            <p className="text-sm text-slate-100 leading-relaxed">
              {classroomSettings.classAnnouncement}
            </p>
          </div>
        </div>
      )}

      {/* ---------------- STEP 1: PANDUAN PENGGUNAAN (BEFORE USERNAME) ---------------- */}
      {step === 'panduan' && (
        <div data-testid="panduan-penggunaan-view" className="space-y-6">
          {/* Hero Intro */}
          <div className="glass-panel-elevated rounded-2xl p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <p className="text-xs font-semibold tracking-wide text-amber-300">
                  Langkah 1 Sebelum Masuk Akun Siswa · Pendidikan Pancasila Kelas V
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight text-balance">
                  Panduan Penggunaan Platform Lumikuis
                </h1>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                  Selamat datang di ruang belajar Pendidikan Pancasila Kelas V SD/MI. Sebelum memasukkan username siswa, baca panduan singkat di bawah ini agar kamu siap belajar dan mengerjakan kuis dengan tertib.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                {activeStudent ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        onPlayClick();
                        onContinueAsActiveStudent();
                      }}
                      data-testid="continue-to-quiz-btn"
                      className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-rose-600 via-red-600 to-amber-500 text-white text-sm font-bold shadow-lg shadow-rose-500/25 hover:brightness-110 transition-all sm:whitespace-nowrap text-center"
                    >
                      <Gamepad2 className="w-4 h-4 shrink-0" />
                      <span>Lanjut ke Zona Kuis ({activeStudent.username})</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </button>
                    <button
                      type="button"
                      onClick={handleGoToLoginStep}
                      data-testid="proceed-to-username-btn"
                      className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-slate-100 text-sm font-semibold transition-colors sm:whitespace-nowrap text-center"
                    >
                      <span>Ganti Username Siswa</span>
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={handleGoToLoginStep}
                    data-testid="proceed-to-username-btn"
                    className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-rose-600 via-red-600 to-amber-500 text-white text-sm font-bold shadow-lg shadow-rose-500/25 hover:brightness-110 transition-all sm:whitespace-nowrap text-center"
                  >
                    <span>Saya Paham, Lanjut Masukkan Username</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    onPlayClick();
                    onOpenAdminPanel();
                  }}
                  data-testid="shortcut-admin-btn"
                  className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-amber-400/30 text-amber-200 text-sm font-semibold transition-colors sm:whitespace-nowrap text-center"
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  <span>Login Guru Kelas (Admin)</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 group relative overflow-hidden rounded-xl border border-amber-400/25 min-h-[195px]">
              <CartoonImage
                src={HERO_ILLUSTRATION.src}
                alt={HERO_ILLUSTRATION.alt}
                fallbackTitle="Panduan Belajar Pendidikan Pancasila Kelas V"
                className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent"
              />
              <p className="pointer-events-none absolute bottom-3 left-3.5 right-3.5 text-xs font-medium text-amber-100">
                4 BAB Materi · Glosarium Interaktif · Kuis Level Mudah, Sedang &amp; Sulit
              </p>
            </div>
          </div>

          {/* 4 Guide Cards */}
          <div className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg sm:text-xl font-bold text-white">
                Alur Penggunaan untuk Siswa
              </h2>
              <button
                type="button"
                onClick={() => {
                  onPlayClick();
                  onOpenMateri();
                }}
                className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-amber-300 hover:text-amber-200 transition-colors"
              >
                <BookOpen className="w-4 h-4" />
                <span>Lihat Buku Materi Sekarang</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {GUIDE_STEPS.map((item) => {
                const IconComp = item.icon;
                return (
                  <div
                    key={item.number}
                    className="feature-card-materi p-4 rounded-xl bg-white/[0.04] border border-white/10 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-num text-xs font-bold text-amber-300">
                        LANGKAH {item.number}
                      </span>
                      <IconComp className={`w-4 h-4 ${item.tone}`} aria-hidden="true" />
                    </div>
                    <h3 className="text-sm font-semibold text-white leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-300 leading-relaxed">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Rules & Scoring Detail */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 glass-panel rounded-2xl p-5 sm:p-6 space-y-3.5">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-300" />
                <h2 className="font-display text-lg font-bold text-white">
                  Tata Tertib &amp; Kendali Guru Kelas
                </h2>
              </div>
              <ul className="space-y-2.5 text-xs sm:text-sm text-slate-200">
                {CLASS_RULES.map((rule) => (
                  <li key={rule} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{rule}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-5 glass-panel rounded-2xl p-5 sm:p-6 space-y-3.5">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-amber-300" />
                <h2 className="font-display text-lg font-bold text-white">
                  Ringkasan Waktu &amp; Skor
                </h2>
              </div>
              <div className="space-y-2.5 text-xs sm:text-sm tabular-nums">
                <div className="flex items-center justify-between py-2 border-b border-white/10">
                  <span className="text-slate-300">Level Mudah</span>
                  <span className="font-semibold text-emerald-300">30 detik / soal</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-white/10">
                  <span className="text-slate-300">Level Sedang</span>
                  <span className="font-semibold text-amber-300">22 detik / soal</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-white/10">
                  <span className="text-slate-300">Level Sulit</span>
                  <span className="font-semibold text-rose-300">15 detik / soal</span>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-slate-300">Bobot Nilai</span>
                  <span className="font-semibold text-white">18 poin · Maks. 90%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Top Scorers on Student Dashboard / Entry Portal */}
          <TopScorersSection
            chapters={chapters}
            results={recentResults}
            activeStudentName={activeStudent?.username ?? null}
            onPlayClick={onPlayClick}
            testId="student-dashboard-top-scorers"
          />
        </div>
      )}

      {/* ---------------- STEP 2: MASUK USERNAME SISWA ---------------- */}
      {step === 'login' && (
        <div
          data-testid="student-login-view"
          className="glass-panel-elevated rounded-2xl p-6 sm:p-8 max-w-2xl mx-auto space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleBackToGuide}
              data-testid="back-to-guide-btn"
              className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-amber-300 hover:text-amber-200 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Baca Panduan Penggunaan Lagi</span>
            </button>

            <span className="text-xs text-slate-400">
              {classroomSettings.requireRegisteredStudent
                ? 'Mode: Khusus Siswa Terdaftar'
                : 'Mode: Kelas Terbuka'}
            </span>
          </div>

          <div className="space-y-1.5">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Masuk Akun Siswa
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Masukkan username atau nama lengkapmu untuk membuka Zona Kuis dan mencatat progres belajarmu di Kelas V.
            </p>
          </div>

          {!classroomSettings.quizAccessOpen && (
            <div
              role="status"
              className="p-3.5 rounded-xl bg-amber-500/12 border border-amber-400/35 flex items-start gap-2.5 text-xs sm:text-sm text-amber-100"
            >
              <Lock className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
              <span>
                Catatan: Guru Kelas sedang menjeda pengerjaan kuis sementara, namun kamu tetap dapat masuk dan membaca Buku Materi &amp; Glosarium.
              </span>
            </div>
          )}

          {/* Cloud Cross-Device Sync Banner */}
          <div className="p-4 rounded-xl bg-slate-950/75 border border-white/10 space-y-2.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 min-w-0">
                <Cloud
                  className={`w-4 h-4 shrink-0 mt-0.5 ${
                    cloudUserEmail ? 'text-emerald-300' : 'text-amber-300'
                  }`}
                />
                <div className="space-y-0.5 min-w-0">
                  <p className="text-xs font-semibold text-white">
                    {cloudUserEmail
                      ? `Terhubung ke Cloud (${cloudUserEmail})`
                      : 'Sinkronisasi Lintas Perangkat ke Panel Guru'}
                  </p>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {cloudUserEmail
                      ? 'Kehadiran dan nilai kuismu otomatis masuk ke Panel Admin Pak Ridwan secara real-time.'
                      : 'Hubungkan akun Google agar nilai dan progres dari perangkat ini otomatis masuk ke Panel Admin Pak Ridwan.'}
                  </p>
                </div>
              </div>

              {cloudUserEmail ? (
                <button
                  type="button"
                  disabled={cloudAuthLoading}
                  onClick={() => {
                    onPlayClick();
                    void onDisconnectGoogle();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-slate-200 whitespace-nowrap shrink-0 disabled:opacity-50"
                >
                  Ganti Google
                </button>
              ) : (
                <button
                  type="button"
                  disabled={cloudAuthLoading}
                  data-testid="student-google-signin-btn"
                  onClick={() => {
                    onPlayClick();
                    void onConnectGoogle();
                  }}
                  className="flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/45 text-xs font-bold text-amber-200 whitespace-nowrap shrink-0 transition-colors disabled:opacity-50"
                >
                  <Cloud className="w-3.5 h-3.5" />
                  <span>{cloudAuthLoading ? 'Menghubungkan...' : 'Masuk dengan Google'}</span>
                </button>
              )}
            </div>

            {cloudAuthError && (
              <p role="alert" className="text-xs text-rose-300 font-medium">
                {cloudAuthError}
              </p>
            )}
          </div>

          <form onSubmit={handleSubmitForm} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="student-username-input"
                className="block text-xs font-semibold text-amber-300"
              >
                Username / Nama Lengkap Siswa
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  ref={usernameInputRef}
                  id="student-username-input"
                  type="text"
                  value={usernameInput}
                  onChange={(e) => {
                    setUsernameInput(e.target.value);
                    if (loginError) setLoginError('');
                  }}
                  placeholder="Contoh: Nadia Pratama"
                  autoComplete="name"
                  className={`w-full pl-10 pr-4 py-3 rounded-xl bg-slate-950/75 border text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all ${
                    loginError
                      ? 'border-rose-400 focus:ring-rose-400'
                      : 'border-amber-400/25 focus:ring-amber-400'
                  }`}
                />
              </div>
            </div>

            {loginError && (
              <p
                role="alert"
                data-testid="student-login-error"
                className="flex items-start gap-2 p-3 rounded-xl bg-rose-500/15 border border-rose-400/40 text-xs sm:text-sm text-rose-200 font-medium"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-300" />
                <span>{loginError}</span>
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="submit"
                disabled={submitting}
                data-testid="student-login-submit"
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-rose-600 via-red-600 to-amber-500 text-white text-sm font-bold shadow-lg shadow-rose-500/25 hover:brightness-110 transition-all disabled:opacity-60"
              >
                <span>{submitting ? 'Memeriksa Akses...' : 'Masuk & Buka Zona Kuis'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  onPlayClick();
                  onOpenAdminPanel();
                }}
                className="text-xs font-semibold text-slate-400 hover:text-amber-300 transition-colors"
              >
                Guru Kelas? Masuk Panel Admin
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
