import { BookOpen, Gamepad2, HelpCircle, SlidersHorizontal, Volume2, VolumeX } from 'lucide-react';
import type { AppTab } from '../types/quiz';

interface NavbarProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  isMuted: boolean;
  onToggleMute: () => void;
  quizInProgress: boolean;
  hasActiveStudent: boolean;
  isAdminLoggedIn: boolean;
}

export function Navbar({
  activeTab,
  onSelectTab,
  isMuted,
  onToggleMute,
  quizInProgress,
  hasActiveStudent,
  isAdminLoggedIn,
}: NavbarProps) {
  const navItems: { id: AppTab; label: string; shortLabel: string; icon: typeof BookOpen }[] = [
    {
      id: 'materi',
      label: 'Buku Materi & Glosarium',
      shortLabel: 'Materi',
      icon: BookOpen,
    },
    hasActiveStudent
      ? {
          id: 'kuis',
          label: 'Zona Kuis (Siswa)',
          shortLabel: 'Kuis',
          icon: Gamepad2,
        }
      : {
          id: 'panduan',
          label: 'Panduan & Masuk Siswa',
          shortLabel: 'Masuk',
          icon: HelpCircle,
        },
    {
      id: 'dashboard',
      label: isAdminLoggedIn ? 'Panel Admin (Aktif)' : 'Panel Admin (Guru)',
      shortLabel: 'Admin',
      icon: SlidersHorizontal,
    },
  ];

  return (
    <header className="sticky top-0 z-40 px-2.5 sm:px-6 pt-3 pb-2">
      <nav
        aria-label="Navigasi Utama"
        className="mx-auto max-w-6xl glass-panel-elevated rounded-2xl px-2 sm:px-5 py-2 sm:py-2.5 flex items-center justify-between gap-1 sm:gap-4"
      >
        {/* Zone 1: Brand Wordmark with Pancasila Shield & Star */}
        <button
          type="button"
          onClick={() => onSelectTab(hasActiveStudent ? 'materi' : 'panduan')}
          aria-label="Lumikuis Beranda"
          className="group flex items-center gap-2 text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-lg px-0.5 sm:px-1 py-0.5"
        >
          <span
            aria-hidden="true"
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-gradient-to-br from-rose-600 via-red-600 to-amber-500 flex items-center justify-center shadow-lg shadow-rose-500/30 transition-transform duration-200 group-hover:scale-105"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 2.5L19.5 5.5V11.5C19.5 16.3 16.2 20.3 12 21.8C7.8 20.3 4.5 16.3 4.5 11.5V5.5L12 2.5Z"
                stroke="white"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path
                d="M12 7.2L13.3 10L16.3 10.3L14 12.2L14.7 15.1L12 13.5L9.3 15.1L10 12.2L7.7 10.3L10.7 10L12 7.2Z"
                fill="#FDE047"
              />
            </svg>
          </span>
          <span className="hidden sm:inline font-display text-lg sm:text-xl font-bold tracking-tight text-white">
            Lumikuis
          </span>
        </button>

        {/* Zone 2: 3 Primary Navigation Tabs */}
        <div
          role="tablist"
          aria-label="Menu Platform"
          className="flex items-center gap-0.5 sm:gap-2 min-w-0"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              activeTab === item.id ||
              (item.id === 'kuis' && activeTab === 'panduan');
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                data-testid={`nav-tab-${item.id}`}
                onClick={() => onSelectTab(item.id)}
                className={`relative flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-1.5 sm:py-2 rounded-xl text-[11px] sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                  isActive
                    ? 'bg-gradient-to-r from-rose-500/20 to-amber-500/20 text-amber-100 border border-amber-400/45 shadow-[0_0_22px_-4px_rgba(245,158,11,0.45)]'
                    : 'text-slate-300 hover:text-white hover:bg-white/5 border border-transparent'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 ${isActive ? 'text-amber-300' : 'text-slate-400'}`} />
                <span className="hidden md:inline">{item.label}</span>
                <span className="md:hidden">{item.shortLabel}</span>
                {item.id === 'kuis' && quizInProgress && (
                  <span className="hidden sm:inline ml-0.5 text-[11px] font-medium text-amber-300">
                    (Berlangsung)
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Zone 3: Guide Shortcut (when logged in) + Mute / Unmute Audio Toggle */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {hasActiveStudent && !quizInProgress && (
            <button
              type="button"
              onClick={() => onSelectTab('panduan')}
              data-testid="nav-guide-shortcut"
              aria-label="Lihat Panduan Penggunaan"
              className={`hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                activeTab === 'panduan'
                  ? 'bg-amber-500/20 border-amber-400/45 text-amber-200'
                  : 'bg-white/5 border-white/10 text-slate-300 hover:text-white hover:bg-white/10'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5 text-amber-300" />
              <span>Panduan</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? 'Aktifkan suara' : 'Bisukan suara'}
            aria-pressed={!isMuted}
            className={`flex items-center gap-1.5 px-2 sm:px-3 py-1.5 sm:py-2 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 border transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
              isMuted
                ? 'bg-slate-800/80 border-slate-700 text-slate-400 hover:text-slate-200'
                : 'bg-amber-500/15 border-amber-400/40 text-amber-200 hover:bg-amber-500/25 shadow-[0_0_18px_-4px_rgba(245,158,11,0.45)]'
            }`}
          >
            {isMuted ? (
              <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-300" />
            )}
            <span className="hidden sm:inline">{isMuted ? 'Bisukan' : 'Audio Aktif'}</span>
          </button>
        </div>
      </nav>
    </header>
  );
}
