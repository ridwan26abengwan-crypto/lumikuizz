import {
  AlertCircle,
  Ban,
  BookOpen,
  CheckCircle2,
  Cloud,
  Download,
  Eye,
  EyeOff,
  FileSpreadsheet,
  KeyRound,
  Lock,
  LogOut,
  Megaphone,
  MessageSquare,
  PauseCircle,
  PlayCircle,
  RotateCcw,
  Save,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type {
  AdminSession,
  ChapterConfig,
  ChapterData,
  ChapterStatus,
  ClassroomControlSettings,
  DifficultyLevel,
  QuizResult,
  StudentAccountStatus,
  StudentRecord,
} from '../types/quiz';
import { formatIndonesianNumber } from '../utils/scoring';
import {
  computeStudentSummaries,
  filterStudentSummaries,
  formatQuizResultsCsv,
} from '../utils/studentControl';

interface AdminDashboardViewProps {
  adminSession: AdminSession | null;
  onAdminLogin: (username: string, password: string) => { ok: boolean; error?: string };
  onAdminLogout: () => void;
  chapters: ChapterData[];
  chapterConfigs: Record<string, ChapterConfig>;
  onUpdateChapterDifficulty: (chapterId: string, difficulty: DifficultyLevel) => void;
  onToggleChapterStatus: (chapterId: string, status: ChapterStatus) => void;
  onResetDefaults: () => void;
  students: StudentRecord[];
  classroomSettings: ClassroomControlSettings;
  onUpdateClassroomSettings: (patch: Partial<ClassroomControlSettings>) => void;
  onAddStudent: (payload: {
    username: string;
    kelas?: string;
    teacherNote?: string;
  }) => { ok: boolean; error?: string };
  onToggleStudentStatus: (studentId: string, status: StudentAccountStatus) => void;
  onUpdateStudentNote: (studentId: string, note: string) => void;
  onRemoveStudent: (studentId: string) => void;
  onClearStudentResults: (studentUsername: string) => void;
  recentResults: QuizResult[];
  onClearResults: () => void;
  cloudUserEmail: string | null;
  isFirebaseAdmin: boolean;
  cloudAuthLoading: boolean;
  cloudAuthError: string;
  onConnectAdminGoogle: () => Promise<void>;
  onDisconnectAdminGoogle: () => Promise<void>;
  onPlayClick: () => void;
}

type AdminSubTab = 'siswa' | 'bab' | 'rekap';

const DIFFICULTY_OPTIONS: readonly DifficultyLevel[] = ['Mudah', 'Sedang', 'Sulit'];

export function AdminDashboardView({
  adminSession,
  onAdminLogin,
  onAdminLogout,
  chapters,
  chapterConfigs,
  onUpdateChapterDifficulty,
  onToggleChapterStatus,
  onResetDefaults,
  students,
  classroomSettings,
  onUpdateClassroomSettings,
  onAddStudent,
  onToggleStudentStatus,
  onUpdateStudentNote,
  onRemoveStudent,
  onClearStudentResults,
  recentResults,
  onClearResults,
  cloudUserEmail,
  isFirebaseAdmin,
  cloudAuthLoading,
  cloudAuthError,
  onConnectAdminGoogle,
  onDisconnectAdminGoogle,
  onPlayClick,
}: AdminDashboardViewProps) {
  // Login Form State
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Admin Workspace State
  const [subTab, setSubTab] = useState<AdminSubTab>('siswa');
  const [studentQuery, setStudentQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Semua' | StudentAccountStatus>('Semua');

  // Add Student Form State
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentNote, setNewStudentNote] = useState('');
  const [addStudentError, setAddStudentError] = useState('');
  const [addStudentSuccess, setAddStudentSuccess] = useState('');

  // Inline Teacher Note & Confirm States
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);
  const [confirmResetId, setConfirmResetId] = useState<string | null>(null);
  const [confirmClearAllResults, setConfirmClearAllResults] = useState(false);

  // Classroom Announcement Draft
  const [announcementDraft, setAnnouncementDraft] = useState(
    classroomSettings.classAnnouncement
  );
  const [announcementSavedNotice, setAnnouncementSavedNotice] = useState(false);

  // Rekap Filter
  const [rekapFilterQuery, setRekapFilterQuery] = useState('');

  const studentSummaries = useMemo(
    () => computeStudentSummaries(students, recentResults),
    [students, recentResults]
  );

  const filteredSummaries = useMemo(
    () => filterStudentSummaries(studentSummaries, studentQuery, statusFilter),
    [studentSummaries, studentQuery, statusFilter]
  );

  const filteredResults = useMemo(() => {
    const q = rekapFilterQuery.trim().toLowerCase();
    if (!q) return recentResults;
    return recentResults.filter(
      (r) =>
        r.studentName.toLowerCase().includes(q) ||
        r.chapterTitle.toLowerCase().includes(q) ||
        r.difficulty.toLowerCase().includes(q)
    );
  }, [recentResults, rekapFilterQuery]);

  const activeStudentsCount = students.filter((s) => s.status === 'Aktif').length;
  const blockedStudentsCount = students.filter((s) => s.status === 'Diblokir').length;
  const averageClassPercentage = useMemo(() => {
    if (recentResults.length === 0) return 0;
    const sum = recentResults.reduce((acc, r) => acc + r.percentageScore, 0);
    return Number((sum / recentResults.length).toFixed(2));
  }, [recentResults]);

  // ---------------- RENDER: TEACHER ADMIN LOGIN ----------------
  if (!adminSession) {
    const handleSubmitLogin = (e: React.FormEvent) => {
      e.preventDefault();
      onPlayClick();
      const res = onAdminLogin(loginUsername, loginPassword);
      if (!res.ok) {
        setLoginError(res.error ?? 'Username atau kata sandi tidak valid.');
        return;
      }
      setLoginError('');
      setLoginPassword('');
    };

    return (
      <section aria-label="Login Guru Kelas Admin" className="animate-view-enter py-4">
        <div
          data-testid="admin-login-card"
          className="glass-panel-elevated rounded-2xl p-6 sm:p-8 max-w-md mx-auto space-y-6"
        >
          <div className="space-y-2 text-center">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-gradient-to-br from-rose-600/30 to-amber-500/30 border border-amber-400/45 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6 text-amber-300" />
            </div>
            <p className="text-xs font-semibold tracking-wide text-amber-300">
              Akses Khusus Guru Kelas V
            </p>
            <h1 className="font-display text-2xl font-bold text-white">
              Masuk Panel Admin Guru
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Masuk menggunakan akun Guru Kelas untuk mengontrol akses siswa, catatan bimbingan, dan pengaturan BAB kuis.
            </p>
          </div>

          <form
            onSubmit={handleSubmitLogin}
            data-testid="admin-login-form"
            className="space-y-4"
          >
            <div className="space-y-1.5">
              <label
                htmlFor="admin-username-input"
                className="block text-xs font-semibold text-amber-300"
              >
                Username Admin (Guru Kelas)
              </label>
              <input
                id="admin-username-input"
                data-testid="admin-username-input"
                type="text"
                value={loginUsername}
                onChange={(e) => {
                  setLoginUsername(e.target.value);
                  if (loginError) setLoginError('');
                }}
                placeholder="Masukkan username guru"
                autoComplete="username"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/75 border border-amber-400/25 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="admin-password-input"
                className="block text-xs font-semibold text-amber-300"
              >
                Kata Sandi
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-password-input"
                  data-testid="admin-password-input"
                  type={showPassword ? 'text' : 'password'}
                  value={loginPassword}
                  onChange={(e) => {
                    setLoginPassword(e.target.value);
                    if (loginError) setLoginError('');
                  }}
                  placeholder="Masukkan kata sandi"
                  autoComplete="current-password"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-950/75 border border-amber-400/25 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white rounded-md"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {loginError && (
              <p
                role="alert"
                data-testid="admin-login-error"
                className="flex items-start gap-2 p-3 rounded-xl bg-rose-500/15 border border-rose-400/40 text-xs sm:text-sm text-rose-200 font-medium"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-300" />
                <span>{loginError}</span>
              </p>
            )}

            <button
              type="submit"
              data-testid="admin-login-submit"
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-rose-600 via-red-600 to-amber-500 text-white text-sm font-bold shadow-lg shadow-rose-500/25 hover:brightness-110 transition-all"
            >
              Masuk ke Panel Admin
            </button>
          </form>
        </div>
      </section>
    );
  }

  // ---------------- HANDLERS FOR AUTHENTICATED ADMIN ----------------
  const handleAddStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onPlayClick();
    const res = onAddStudent({
      username: newStudentName,
      kelas: 'Kelas V',
      teacherNote: newStudentNote,
    });
    if (!res.ok) {
      setAddStudentError(res.error ?? 'Gagal menambahkan siswa.');
      setAddStudentSuccess('');
      return;
    }
    setAddStudentError('');
    setAddStudentSuccess(`Siswa "${newStudentName.trim()}" berhasil didaftarkan.`);
    setNewStudentName('');
    setNewStudentNote('');
  };

  const handleSaveAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    onPlayClick();
    onUpdateClassroomSettings({
      classAnnouncement: announcementDraft.trim(),
    });
    setAnnouncementSavedNotice(true);
    window.setTimeout(() => setAnnouncementSavedNotice(false), 2500);
  };

  const handleDownloadCsv = () => {
    onPlayClick();
    const csv = formatQuizResultsCsv(filteredResults);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `rekap-nilai-pancasila-kelas-v-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // ---------------- RENDER: AUTHENTICATED ADMIN PANEL ----------------
  return (
    <section
      aria-label="Panel Admin Guru Kelas"
      data-testid="admin-authenticated-panel"
      className="animate-view-enter space-y-6"
    >
      {/* Top Admin Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-amber-300 text-xs font-semibold">
            <ShieldCheck className="w-4 h-4" />
            <span>
              {adminSession.displayName} · @{adminSession.username}
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Panel Admin Guru Kelas
          </h1>
          <p className="text-sm text-slate-300 max-w-2xl">
            Kelola akses siswa, berikan catatan bimbingan, atur kendali kuis kelas, dan pantau rekap nilai Pendidikan Pancasila Kelas V.
          </p>
        </div>

        <button
          type="button"
          data-testid="admin-logout-btn"
          onClick={() => {
            onPlayClick();
            onAdminLogout();
          }}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/35 text-xs sm:text-sm font-semibold text-rose-200 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <LogOut className="w-4 h-4" />
          <span>Keluar Admin</span>
        </button>
      </div>

      {/* Cross-Device Cloud Sync Status Banner */}
      <div
        data-testid="admin-cloud-sync-banner"
        className={`rounded-2xl p-4 sm:px-6 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
          isFirebaseAdmin
            ? 'bg-emerald-500/10 border-emerald-400/35'
            : 'bg-amber-500/10 border-amber-400/35'
        }`}
      >
        <div className="flex items-start gap-3 min-w-0">
          <Cloud
            className={`w-5 h-5 shrink-0 mt-0.5 ${
              isFirebaseAdmin ? 'text-emerald-300' : 'text-amber-300'
            }`}
          />
          <div className="space-y-0.5 min-w-0">
            <p className="text-xs sm:text-sm font-bold text-white">
              {isFirebaseAdmin
                ? `Sinkronisasi Cloud Aktif (${cloudUserEmail})`
                : cloudUserEmail
                ? `Akun Google (${cloudUserEmail}) Belum Cocok dengan Email Guru`
                : 'Sinkronisasi Lintas Perangkat Belum Terhubung'}
            </p>
            <p className="text-xs text-slate-300 leading-relaxed">
              {isFirebaseAdmin
                ? 'Semua siswa yang login dan mengerjakan kuis dari perangkat berbeda otomatis masuk ke panel ini secara real-time.'
                : 'Hubungkan akun Google Guru (rdwanwannn@gmail.com) agar data siswa dari perangkat lain otomatis masuk ke panel admin ini.'}
            </p>
            {cloudAuthError && (
              <p role="alert" className="text-xs text-rose-300 font-medium pt-0.5">
                {cloudAuthError}
              </p>
            )}
          </div>
        </div>

        {isFirebaseAdmin ? (
          <button
            type="button"
            disabled={cloudAuthLoading}
            onClick={() => {
              onPlayClick();
              void onDisconnectAdminGoogle();
            }}
            className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-slate-200 whitespace-nowrap shrink-0 self-start sm:self-auto disabled:opacity-50"
          >
            Putus Google
          </button>
        ) : (
          <button
            type="button"
            disabled={cloudAuthLoading}
            data-testid="admin-connect-google-btn"
            onClick={() => {
              onPlayClick();
              void onConnectAdminGoogle();
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-rose-600 to-amber-500 text-white text-xs font-bold whitespace-nowrap shrink-0 self-start sm:self-auto hover:brightness-110 transition-all disabled:opacity-50"
          >
            <Cloud className="w-4 h-4" />
            <span>
              {cloudAuthLoading
                ? 'Menghubungkan...'
                : cloudUserEmail
                ? 'Ganti ke Google Guru'
                : 'Hubungkan Google Guru'}
            </span>
          </button>
        )}
      </div>

      {/* 4 Summary KPI Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 tabular-nums">
        <div className="glass-panel rounded-xl p-4 space-y-1">
          <p className="text-xs text-slate-400 font-medium">Siswa Terdaftar</p>
          <p className="font-display text-2xl font-bold text-white" data-testid="kpi-total-students">
            {students.length}
          </p>
          <p className="text-xs text-emerald-300">
            {activeStudentsCount} aktif · {blockedStudentsCount} diblokir
          </p>
        </div>

        <div className="glass-panel rounded-xl p-4 space-y-1">
          <p className="text-xs text-slate-400 font-medium">Total Pengerjaan Kuis</p>
          <p className="font-display text-2xl font-bold text-white">
            {recentResults.length}
          </p>
          <p className="text-xs text-slate-300">
            {isFirebaseAdmin ? 'Tersinkron Cloud Real-Time' : 'Tersimpan di IndexedDB'}
          </p>
        </div>

        <div className="glass-panel rounded-xl p-4 space-y-1">
          <p className="text-xs text-slate-400 font-medium">Rata-rata Nilai Kelas</p>
          <p className="font-display text-2xl font-bold text-amber-300">
            {formatIndonesianNumber(averageClassPercentage)}%
          </p>
          <p className="text-xs text-slate-400">Skala maksimal 90%</p>
        </div>

        <div className="glass-panel rounded-xl p-4 space-y-1">
          <p className="text-xs text-slate-400 font-medium">Status Kuis Kelas</p>
          <p
            className={`font-display text-xl font-bold ${
              classroomSettings.quizAccessOpen ? 'text-emerald-300' : 'text-rose-300'
            }`}
          >
            {classroomSettings.quizAccessOpen ? 'Dibuka' : 'Dijeda Guru'}
          </p>
          <p className="text-xs text-slate-400">
            {classroomSettings.requireRegisteredStudent ? 'Khusus Terdaftar' : 'Kelas Terbuka'}
          </p>
        </div>
      </div>

      {/* Admin Sub-Navigation */}
      <div
        role="tablist"
        aria-label="Bagian Panel Admin"
        className="flex flex-wrap items-center gap-2 border-b border-white/10 pb-3"
      >
        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'siswa'}
          data-testid="admin-subtab-siswa"
          onClick={() => {
            onPlayClick();
            setSubTab('siswa');
          }}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-all whitespace-nowrap ${
            subTab === 'siswa'
              ? 'bg-gradient-to-r from-rose-600/30 to-amber-500/30 border-amber-400/50 text-white'
              : 'bg-white/5 border-white/10 text-slate-300 hover:text-white hover:bg-white/10'
          }`}
        >
          <Users className="w-4 h-4 text-amber-300" />
          <span>Kontrol Siswa &amp; Kelas</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'bab'}
          data-testid="admin-subtab-bab"
          onClick={() => {
            onPlayClick();
            setSubTab('bab');
          }}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-all whitespace-nowrap ${
            subTab === 'bab'
              ? 'bg-gradient-to-r from-rose-600/30 to-amber-500/30 border-amber-400/50 text-white'
              : 'bg-white/5 border-white/10 text-slate-300 hover:text-white hover:bg-white/10'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4 text-amber-300" />
          <span>Pengaturan BAB &amp; Soal</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'rekap'}
          data-testid="admin-subtab-rekap"
          onClick={() => {
            onPlayClick();
            setSubTab('rekap');
          }}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-all whitespace-nowrap ${
            subTab === 'rekap'
              ? 'bg-gradient-to-r from-rose-600/30 to-amber-500/30 border-amber-400/50 text-white'
              : 'bg-white/5 border-white/10 text-slate-300 hover:text-white hover:bg-white/10'
          }`}
        >
          <FileSpreadsheet className="w-4 h-4 text-amber-300" />
          <span>Rekap Nilai &amp; Ekspor</span>
        </button>
      </div>

      {/* ---------------- SUB-TAB 1: KONTROL SISWA & KELAS ---------------- */}
      {subTab === 'siswa' && (
        <div className="space-y-6">
          {/* Global Classroom Control + Add Student Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Global Controls */}
            <div className="lg:col-span-6 glass-panel-elevated rounded-2xl p-5 sm:p-6 space-y-5">
              <div className="space-y-1">
                <h2 className="font-display text-lg font-bold text-white">
                  Kendali Akses Kelas V
                </h2>
                <p className="text-xs text-slate-400">
                  Pengaturan ini langsung mengontrol apakah siswa bisa memulai kuis dan siapa saja yang diizinkan masuk.
                </p>
              </div>

              <div className="space-y-3">
                {/* Toggle Global Quiz Access */}
                <div className="flex items-center justify-between gap-4 py-2.5 border-b border-white/10">
                  <div className="space-y-0.5">
                    <p className="text-sm font-semibold text-white">Status Kuis Kelas</p>
                    <p className="text-xs text-slate-400">
                      Jeda sementara jika siswa sedang diminta membaca materi terlebih dahulu.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={classroomSettings.quizAccessOpen}
                    data-testid="admin-toggle-quiz-access"
                    onClick={() => {
                      onPlayClick();
                      onUpdateClassroomSettings({
                        quizAccessOpen: !classroomSettings.quizAccessOpen,
                      });
                    }}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-bold whitespace-nowrap shrink-0 transition-all ${
                      classroomSettings.quizAccessOpen
                        ? 'bg-emerald-500/15 border-emerald-400/45 text-emerald-200'
                        : 'bg-rose-500/15 border-rose-400/45 text-rose-200'
                    }`}
                  >
                    {classroomSettings.quizAccessOpen ? (
                      <>
                        <PlayCircle className="w-4 h-4 text-emerald-300" />
                        <span>Dibuka</span>
                      </>
                    ) : (
                      <>
                        <PauseCircle className="w-4 h-4 text-rose-300" />
                        <span>Dijeda</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Toggle Allowlist Mode */}
                <div className="flex items-center justify-between gap-4 py-2.5 border-b border-white/10">
                  <div className="space-y-0.5">
                    <p className="text-sm font-semibold text-white">
                      Khusus Siswa Terdaftar
                    </p>
                    <p className="text-xs text-slate-400">
                      Jika aktif, hanya username yang ada di Daftar Siswa Guru yang boleh masuk.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={classroomSettings.requireRegisteredStudent}
                    data-testid="admin-toggle-allowlist"
                    onClick={() => {
                      onPlayClick();
                      onUpdateClassroomSettings({
                        requireRegisteredStudent: !classroomSettings.requireRegisteredStudent,
                      });
                    }}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-bold whitespace-nowrap shrink-0 transition-all ${
                      classroomSettings.requireRegisteredStudent
                        ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                        : 'bg-white/5 border-white/15 text-slate-300'
                    }`}
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>
                      {classroomSettings.requireRegisteredStudent ? 'Wajib Terdaftar' : 'Terbuka'}
                    </span>
                  </button>
                </div>

                {/* Class Announcement */}
                <form onSubmit={handleSaveAnnouncement} className="space-y-2 pt-1">
                  <label
                    htmlFor="admin-announcement-input"
                    className="flex items-center gap-1.5 text-xs font-semibold text-amber-300"
                  >
                    <Megaphone className="w-3.5 h-3.5" />
                    <span>Pengumuman Guru Kelas (Tampil di Panduan &amp; Zona Kuis)</span>
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      id="admin-announcement-input"
                      data-testid="admin-announcement-input"
                      type="text"
                      value={announcementDraft}
                      onChange={(e) => setAnnouncementDraft(e.target.value)}
                      placeholder="Contoh: Kerjakan BAB 1 level Mudah terlebih dahulu."
                      className="flex-1 px-3 py-2 rounded-xl bg-slate-950/75 border border-white/15 text-xs sm:text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400"
                    />
                    <button
                      type="submit"
                      data-testid="admin-save-announcement"
                      className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/45 text-xs font-bold text-amber-200 whitespace-nowrap shrink-0 transition-colors"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Simpan</span>
                    </button>
                  </div>
                  {announcementSavedNotice && (
                    <p className="text-xs text-emerald-300 font-medium">
                      Pengumuman kelas berhasil diperbarui.
                    </p>
                  )}
                </form>
              </div>
            </div>

            {/* Add Student Card */}
            <div className="lg:col-span-6 glass-panel-elevated rounded-2xl p-5 sm:p-6 space-y-4">
              <div className="space-y-1">
                <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
                  <UserPlus className="w-5 h-5 text-amber-300" />
                  <span>Daftarkan Siswa Kelas V</span>
                </h2>
                <p className="text-xs text-slate-400">
                  Tambahkan siswa baru agar tercatat resmi di kelas atau siapkan daftar siswa sebelum kuis dimulai.
                </p>
              </div>

              <form onSubmit={handleAddStudentSubmit} className="space-y-3">
                <div className="space-y-1">
                  <label
                    htmlFor="admin-add-student-name"
                    className="block text-xs font-semibold text-slate-300"
                  >
                    Nama / Username Siswa
                  </label>
                  <input
                    id="admin-add-student-name"
                    data-testid="admin-add-student-name"
                    type="text"
                    value={newStudentName}
                    onChange={(e) => {
                      setNewStudentName(e.target.value);
                      if (addStudentError) setAddStudentError('');
                    }}
                    placeholder="Contoh: Budi Santoso"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950/75 border border-white/15 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="admin-add-student-note"
                    className="block text-xs font-semibold text-slate-300"
                  >
                    Catatan Awal Guru (Opsional)
                  </label>
                  <input
                    id="admin-add-student-note"
                    data-testid="admin-add-student-note"
                    type="text"
                    value={newStudentNote}
                    onChange={(e) => setNewStudentNote(e.target.value)}
                    placeholder="Contoh: Fokus pelajari materi sila ke-4"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950/75 border border-white/15 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                </div>

                {addStudentError && (
                  <p role="alert" className="text-xs text-rose-300 font-medium">
                    {addStudentError}
                  </p>
                )}
                {addStudentSuccess && (
                  <p role="status" className="text-xs text-emerald-300 font-medium">
                    {addStudentSuccess}
                  </p>
                )}

                <button
                  type="submit"
                  data-testid="admin-add-student-submit"
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-amber-500 text-white text-xs sm:text-sm font-bold hover:brightness-110 transition-all"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Tambahkan ke Daftar Siswa</span>
                </button>
              </form>
            </div>
          </div>

          {/* Student Roster Control Table */}
          <div className="glass-panel-elevated rounded-2xl overflow-hidden">
            <div className="p-5 sm:px-6 border-b border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-0.5">
                <h2 className="font-display text-lg font-bold text-white">
                  Daftar &amp; Kontrol Siswa
                </h2>
                <p className="text-xs text-slate-400">
                  Aktifkan/blokir akses siswa, tulis catatan guru, atau reset nilai individu siswa.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <label htmlFor="admin-student-search" className="sr-only">
                    Cari siswa
                  </label>
                  <input
                    id="admin-student-search"
                    data-testid="admin-student-search"
                    type="text"
                    value={studentQuery}
                    onChange={(e) => setStudentQuery(e.target.value)}
                    placeholder="Cari nama siswa..."
                    className="pl-9 pr-3 py-2 rounded-xl bg-slate-950/75 border border-white/15 text-xs sm:text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                </div>

                <div
                  role="group"
                  aria-label="Filter status siswa"
                  className="inline-flex items-center p-1 rounded-xl bg-slate-950/80 border border-white/10 gap-1"
                >
                  {(['Semua', 'Aktif', 'Diblokir'] as const).map((statusOpt) => (
                    <button
                      key={statusOpt}
                      type="button"
                      aria-pressed={statusFilter === statusOpt}
                      onClick={() => {
                        onPlayClick();
                        setStatusFilter(statusOpt);
                      }}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                        statusFilter === statusOpt
                          ? 'bg-amber-500/25 text-amber-200 border border-amber-400/45'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {statusOpt}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {students.length === 0 ? (
              <div className="p-8 text-center space-y-2">
                <p className="text-sm font-semibold text-white">
                  Belum ada siswa terdaftar di kelas.
                </p>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  Siswa otomatis masuk ke daftar saat mereka mengisi username di halaman Masuk Siswa, atau Bapak/Ibu Guru dapat mendaftarkan siswa langsung melalui formulir di atas.
                </p>
              </div>
            ) : filteredSummaries.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-400">
                Tidak ada siswa yang sesuai dengan filter &ldquo;{studentQuery}&rdquo;.
              </div>
            ) : (
              <div className="divide-y divide-white/10">
                {filteredSummaries.map(({ student, attemptsCount, bestPercentage, averagePercentage }) => {
                  const isBlocked = student.status === 'Diblokir';
                  const isEditingNote = editingNoteId === student.id;
                  const isConfirmingRemove = confirmRemoveId === student.id;
                  const isConfirmingReset = confirmResetId === student.id;

                  return (
                    <div
                      key={student.id}
                      data-testid={`admin-student-row-${student.id}`}
                      className="p-4 sm:px-6 space-y-3 hover:bg-white/[0.02] transition-colors"
                    >
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        {/* Student Identity & Stats */}
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-display text-base font-bold text-white">
                              {student.username}
                            </span>
                            <span
                              className={`text-xs font-semibold px-2 py-0.5 rounded-md border ${
                                isBlocked
                                  ? 'bg-rose-500/15 border-rose-400/40 text-rose-300'
                                  : 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                              }`}
                            >
                              {student.status}
                            </span>
                          </div>

                          <p className="text-xs text-slate-400 tabular-nums">
                            {attemptsCount} kuis selesai · Nilai terbaik{' '}
                            <span className="text-amber-300 font-semibold">
                              {formatIndonesianNumber(bestPercentage)}%
                            </span>{' '}
                            · Rata-rata {formatIndonesianNumber(averagePercentage)}%
                          </p>

                          {student.teacherNote && !isEditingNote && (
                            <p className="text-xs text-amber-200/90">
                              Catatan Guru: {student.teacherNote}
                            </p>
                          )}
                        </div>

                        {/* Student Actions */}
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            data-testid={`admin-toggle-student-status-${student.id}`}
                            onClick={() => {
                              onPlayClick();
                              onToggleStudentStatus(
                                student.id,
                                isBlocked ? 'Aktif' : 'Diblokir'
                              );
                            }}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                              isBlocked
                                ? 'bg-emerald-500/15 hover:bg-emerald-500/25 border-emerald-400/40 text-emerald-200'
                                : 'bg-rose-500/15 hover:bg-rose-500/25 border-rose-400/40 text-rose-200'
                            }`}
                          >
                            {isBlocked ? (
                              <>
                                <UserCheck className="w-3.5 h-3.5" />
                                <span>Aktifkan Siswa</span>
                              </>
                            ) : (
                              <>
                                <Ban className="w-3.5 h-3.5" />
                                <span>Blokir Akses</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            data-testid={`admin-edit-note-${student.id}`}
                            onClick={() => {
                              onPlayClick();
                              if (isEditingNote) {
                                setEditingNoteId(null);
                              } else {
                                setEditingNoteId(student.id);
                                setNoteDraft(student.teacherNote);
                              }
                            }}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold text-slate-200 transition-colors"
                          >
                            <MessageSquare className="w-3.5 h-3.5 text-amber-300" />
                            <span>Catatan</span>
                          </button>

                          {attemptsCount > 0 &&
                            (isConfirmingReset ? (
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  data-testid={`admin-confirm-reset-${student.id}`}
                                  onClick={() => {
                                    onPlayClick();
                                    onClearStudentResults(student.username);
                                    setConfirmResetId(null);
                                  }}
                                  className="px-2.5 py-1.5 rounded-lg bg-amber-500 text-slate-950 text-xs font-bold"
                                >
                                  Yakin Reset?
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmResetId(null)}
                                  className="px-2 py-1.5 rounded-lg bg-white/10 text-xs text-slate-200"
                                >
                                  Batal
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                data-testid={`admin-reset-student-results-${student.id}`}
                                onClick={() => {
                                  onPlayClick();
                                  setConfirmResetId(student.id);
                                }}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold text-slate-300 transition-colors"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                                <span>Reset Nilai</span>
                              </button>
                            ))}

                          {isConfirmingRemove ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                data-testid={`admin-confirm-remove-${student.id}`}
                                onClick={() => {
                                  onPlayClick();
                                  onRemoveStudent(student.id);
                                  setConfirmRemoveId(null);
                                }}
                                className="px-2.5 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold"
                              >
                                Hapus Siswa?
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmRemoveId(null)}
                                className="px-2 py-1.5 rounded-lg bg-white/10 text-xs text-slate-200"
                              >
                                Batal
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              aria-label={`Hapus siswa ${student.username}`}
                              data-testid={`admin-remove-student-${student.id}`}
                              onClick={() => {
                                onPlayClick();
                                setConfirmRemoveId(student.id);
                              }}
                              className="p-1.5 rounded-lg bg-white/5 hover:bg-rose-500/20 border border-white/10 hover:border-rose-400/40 text-slate-300 hover:text-rose-200 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Inline Teacher Note Editor */}
                      {isEditingNote && (
                        <div className="pt-2 flex flex-col sm:flex-row gap-2">
                          <label htmlFor={`note-input-${student.id}`} className="sr-only">
                            Catatan Guru untuk {student.username}
                          </label>
                          <input
                            id={`note-input-${student.id}`}
                            data-testid={`admin-note-input-${student.id}`}
                            type="text"
                            value={noteDraft}
                            onChange={(e) => setNoteDraft(e.target.value)}
                            placeholder="Tulis pesan bimbingan atau catatan untuk siswa..."
                            className="flex-1 px-3 py-2 rounded-xl bg-slate-950/80 border border-amber-400/35 text-xs sm:text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400"
                          />
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              data-testid={`admin-save-note-${student.id}`}
                              onClick={() => {
                                onPlayClick();
                                onUpdateStudentNote(student.id, noteDraft);
                                setEditingNoteId(null);
                              }}
                              className="px-3.5 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold hover:brightness-110"
                            >
                              Simpan Catatan
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingNoteId(null)}
                              className="px-3 py-2 rounded-xl bg-white/10 text-xs text-slate-200"
                            >
                              Batal
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ---------------- SUB-TAB 2: PENGATURAN BAB & SOAL ---------------- */}
      {subTab === 'bab' && (
        <div className="glass-panel-elevated rounded-2xl overflow-hidden">
          <div className="px-5 sm:px-6 py-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-amber-300" />
              <h2 className="font-display text-lg font-bold text-white">
                Manajemen BAB Kuis ({chapters.length} Modul)
              </h2>
            </div>

            <button
              type="button"
              onClick={() => {
                onPlayClick();
                onResetDefaults();
              }}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-amber-400/25 text-xs font-semibold text-slate-200 transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5 text-amber-300" />
              <span>Pulihkan Default</span>
            </button>
          </div>

          <div className="divide-y divide-white/10">
            {chapters.map((chapter) => {
              const cfg = chapterConfigs[chapter.id] ?? {
                chapterId: chapter.id,
                difficulty: 'Mudah' as DifficultyLevel,
                status: 'Aktif' as ChapterStatus,
              };
              const isActive = cfg.status === 'Aktif';
              const totalQuestions =
                chapter.questionsByDifficulty.Mudah.length +
                chapter.questionsByDifficulty.Sedang.length +
                chapter.questionsByDifficulty.Sulit.length;

              return (
                <div
                  key={chapter.id}
                  data-testid={`admin-chapter-row-${chapter.id}`}
                  className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5 hover:bg-white/[0.025] transition-colors"
                >
                  <div className="space-y-1 max-w-md">
                    <p className="font-mono-num text-xs font-bold text-amber-300">
                      BAB {chapter.number} · {totalQuestions} Soal (5 Mudah · 5 Sedang · 5 Sulit)
                      {chapter.sourcePages ? ` · ${chapter.sourcePages}` : ''}
                    </p>
                    <h3 className="font-display text-lg font-bold text-white">
                      {chapter.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                      {chapter.subtitle}
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
                    <div className="space-y-1.5">
                      <span className="block text-xs font-semibold text-slate-300">
                        Tingkat Kesulitan Awal
                      </span>
                      <div
                        role="group"
                        aria-label={`Tingkat Kesulitan BAB ${chapter.number}`}
                        className="inline-flex items-center p-1 rounded-xl bg-slate-950/80 border border-white/10 gap-1"
                      >
                        {DIFFICULTY_OPTIONS.map((level) => {
                          const selected = cfg.difficulty === level;
                          let activeStyle = 'text-slate-300 hover:text-white';
                          if (selected) {
                            if (level === 'Mudah') {
                              activeStyle =
                                'bg-emerald-500/25 text-emerald-200 border border-emerald-400/45 shadow-sm';
                            } else if (level === 'Sedang') {
                              activeStyle =
                                'bg-amber-500/25 text-amber-200 border border-amber-400/45 shadow-sm';
                            } else {
                              activeStyle =
                                'bg-rose-500/25 text-rose-200 border border-rose-400/45 shadow-sm';
                            }
                          }

                          return (
                            <button
                              key={level}
                              type="button"
                              aria-pressed={selected}
                              data-testid={`admin-diff-${chapter.id}-${level}`}
                              onClick={() => {
                                onPlayClick();
                                onUpdateChapterDifficulty(chapter.id, level);
                              }}
                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${activeStyle}`}
                            >
                              {level}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <span className="block text-xs font-semibold text-slate-300">
                        Status Aktif Kuis
                      </span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={isActive}
                        aria-label={`Status kuis BAB ${chapter.number}: ${cfg.status}`}
                        data-testid={`admin-status-${chapter.id}`}
                        onClick={() => {
                          onPlayClick();
                          onToggleChapterStatus(
                            chapter.id,
                            isActive ? 'Tidak Aktif' : 'Aktif'
                          );
                        }}
                        className={`inline-flex items-center gap-3 px-3.5 py-2 rounded-xl border whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                          isActive
                            ? 'bg-emerald-500/15 border-emerald-400/45 text-emerald-200 shadow-[0_0_20px_-6px_rgba(16,185,129,0.65)]'
                            : 'bg-slate-900/90 border-rose-400/35 text-rose-200/80'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`w-10 h-5 rounded-full p-0.5 flex items-center ${
                            isActive ? 'bg-emerald-500 justify-end' : 'bg-slate-700 justify-start'
                          }`}
                        >
                          <span
                            className={`w-4 h-4 rounded-full shadow ${
                              isActive ? 'bg-white' : 'bg-slate-300'
                            }`}
                          />
                        </span>
                        <span className="flex items-center gap-1.5 text-xs font-bold min-w-[78px]">
                          {isActive ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                              <span>Aktif</span>
                            </>
                          ) : (
                            <>
                              <Lock className="w-3.5 h-3.5 text-rose-300/80" />
                              <span>Tidak Aktif</span>
                            </>
                          )}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ---------------- SUB-TAB 3: REKAP NILAI & EKSPOR ---------------- */}
      {subTab === 'rekap' && (
        <div className="glass-panel-elevated rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Users className="w-5 h-5 text-amber-300" />
              <h2 className="font-display text-lg font-bold text-white">
                Rekap Nilai Seluruh Siswa
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <label htmlFor="rekap-search" className="sr-only">
                  Filter riwayat nilai
                </label>
                <input
                  id="rekap-search"
                  type="text"
                  value={rekapFilterQuery}
                  onChange={(e) => setRekapFilterQuery(e.target.value)}
                  placeholder="Filter siswa atau BAB..."
                  className="pl-9 pr-3 py-1.5 rounded-xl bg-slate-950/75 border border-white/15 text-xs sm:text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>

              {filteredResults.length > 0 && (
                <button
                  type="button"
                  onClick={handleDownloadCsv}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/35 text-xs font-semibold text-emerald-200 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Ekspor CSV</span>
                </button>
              )}

              {recentResults.length > 0 &&
                (confirmClearAllResults ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onPlayClick();
                        onClearResults();
                        setConfirmClearAllResults(false);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold"
                    >
                      Hapus Semua?
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClearAllResults(false)}
                      className="px-2.5 py-1.5 rounded-lg bg-white/10 text-xs text-slate-200"
                    >
                      Batal
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      onPlayClick();
                      setConfirmClearAllResults(true);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/30 text-xs font-semibold text-rose-200 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hapus Semua</span>
                  </button>
                ))}
            </div>
          </div>

          {filteredResults.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-400 border border-dashed border-white/10 rounded-xl">
              Belum ada hasil kuis yang sesuai. Nilai otomatis muncul saat siswa menyelesaikan kuis.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/10 text-xs text-slate-400">
                    <th className="py-3 pr-4 font-semibold">Nama Siswa</th>
                    <th className="py-3 px-4 font-semibold">BAB</th>
                    <th className="py-3 px-4 font-semibold">Kesulitan</th>
                    <th className="py-3 px-4 font-semibold text-right">Benar / Soal</th>
                    <th className="py-3 px-4 font-semibold text-right">Total Poin</th>
                    <th className="py-3 pl-4 font-semibold text-right">Nilai (Maks 90%)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 text-sm tabular-nums">
                  {filteredResults.map((res) => (
                    <tr key={res.id} className="hover:bg-white/[0.03]">
                      <td className="py-3 pr-4 font-semibold text-white">{res.studentName}</td>
                      <td className="py-3 px-4 text-slate-300">{res.chapterTitle}</td>
                      <td className="py-3 px-4 text-slate-300">{res.difficulty}</td>
                      <td className="py-3 px-4 text-right text-slate-200">
                        {res.correctCount} / {res.totalQuestions}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-num text-amber-300 font-semibold">
                        {formatIndonesianNumber(res.totalPoints)}
                      </td>
                      <td className="py-3 pl-4 text-right font-display font-bold text-white">
                        {formatIndonesianNumber(res.percentageScore)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
