import {
  ArrowRight,
  BookCheck,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Cpu,
  Database,
  Download,
  Eye,
  FileText,
  GitBranch,
  Globe,
  HeartHandshake,
  Image as ImageIcon,
  Layers,
  Lock,
  Repeat,
  Scale,
  Search,
  Shield,
  Sparkles,
  Star,
  TreePine,
  Users,
  X,
  ZoomIn,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { SOURCE_BOOK_INFO } from '../data/chapters';
import type {
  BookHighlightImage,
  ChapterData,
  KeyPointItem,
  ReadingComfortMode,
  StudyProgressRecord,
} from '../types/quiz';
import { CartoonImage, type PancasilaConceptVariant } from './CartoonImage';
import { PdfBookViewer } from './PdfBookViewer';

interface MateriViewProps {
  chapters: ChapterData[];
  selectedChapterId: string;
  onSelectChapter: (chapterId: string) => void;
  studyProgress: Record<string, StudyProgressRecord>;
  onToggleChapterStudied: (chapterId: string) => void;
  onToggleTermMastered: (chapterId: string, term: string) => void;
  readingMode: ReadingComfortMode;
  onToggleReadingMode: () => void;
  onGoToQuiz: (chapterId: string) => void;
  onPlayClick: () => void;
}

function renderKeyPointIcon(iconName: KeyPointItem['iconName']) {
  const iconClass = 'w-5 h-5 text-amber-300 shrink-0';
  switch (iconName) {
    case 'layers':
      return <Layers className={iconClass} />;
    case 'sparkles':
      return <Sparkles className={iconClass} />;
    case 'git-branch':
      return <GitBranch className={iconClass} />;
    case 'repeat':
      return <Repeat className={iconClass} />;
    case 'compass':
      return <Compass className={iconClass} />;
    case 'database':
      return <Database className={iconClass} />;
    case 'globe':
      return <Globe className={iconClass} />;
    case 'shield':
      return <Shield className={iconClass} />;
    case 'lock':
      return <Lock className={iconClass} />;
    case 'cpu':
      return <Cpu className={iconClass} />;
    default:
      return <BookOpen className={iconClass} />;
  }
}

function getChapterConceptVariant(chapterId: string): PancasilaConceptVariant {
  switch (chapterId) {
    case 'bab-1':
      return 'garuda';
    case 'bab-2':
      return 'norma';
    case 'bab-3':
      return 'culture';
    case 'bab-4':
      return 'environment';
    default:
      return 'collaboration';
  }
}

function getHighlightConceptMeta(
  chapterId: string,
  highlight: BookHighlightImage
): { variant: PancasilaConceptVariant; label: string } {
  const titleLower = highlight.title.toLowerCase();
  if (titleLower.includes('garuda') || titleLower.includes('lini masa')) {
    return { variant: 'garuda', label: 'Lambang Garuda & Sila' };
  }
  if (titleLower.includes('komik') || titleLower.includes('musyawarah') || titleLower.includes('gotong royong')) {
    return { variant: 'collaboration', label: 'Kolaborasi & Musyawarah' };
  }
  if (chapterId === 'bab-2') {
    return { variant: 'norma', label: 'Norma, Hak & Kewajiban' };
  }
  if (chapterId === 'bab-3') {
    return { variant: 'culture', label: 'Bhinneka & Budaya' };
  }
  if (chapterId === 'bab-4') {
    return { variant: 'environment', label: 'Lingkungan NKRI' };
  }
  return { variant: 'symbols', label: 'Nilai Pancasila' };
}

const PANCASILA_CONCEPT_SYMBOLS = [
  { id: 'garuda', label: 'Garuda Pancasila', meaning: 'Lambang Negara', icon: Shield, tone: 'text-amber-300' },
  { id: 'sila-1', label: 'Sila 1 · Bintang', meaning: 'Ketuhanan YME', icon: Star, tone: 'text-amber-200' },
  { id: 'sila-2', label: 'Sila 2 · Rantai', meaning: 'Kemanusiaan', icon: HeartHandshake, tone: 'text-rose-300' },
  { id: 'sila-3', label: 'Sila 3 · Beringin', meaning: 'Persatuan', icon: TreePine, tone: 'text-emerald-300' },
  { id: 'sila-4', label: 'Sila 4 · Musyawarah', meaning: 'Kolaborasi Kelas', icon: Users, tone: 'text-sky-300' },
  { id: 'sila-5', label: 'Sila 5 · Padi Kapas', meaning: 'Keadilan Sosial', icon: Scale, tone: 'text-amber-300' },
] as const;

export function MateriView({
  chapters,
  selectedChapterId,
  onSelectChapter,
  studyProgress,
  onToggleChapterStudied,
  onToggleTermMastered,
  readingMode,
  onToggleReadingMode,
  onGoToQuiz,
  onPlayClick,
}: MateriViewProps) {
  const [glossaryQuery, setGlossaryQuery] = useState('');
  const [showPdfReader, setShowPdfReader] = useState(false);
  const [pdfTargetPage, setPdfTargetPage] = useState<number | undefined>(undefined);
  const [pdfJumpNonce, setPdfJumpNonce] = useState<number>(0);
  const [activeHighlightIndex, setActiveHighlightIndex] = useState<number | null>(null);
  const [modalImageError, setModalImageError] = useState<boolean>(false);
  const pdfSectionRef = useRef<HTMLDivElement | null>(null);

  const activeChapter = useMemo(
    () => chapters.find((ch) => ch.id === selectedChapterId) ?? chapters[0],
    [chapters, selectedChapterId]
  );

  const chapterProgress = studyProgress[activeChapter.id];
  const isStudied = Boolean(chapterProgress?.isStudied);
  const masteredTerms = new Set(chapterProgress?.masteredTerms ?? []);

  const studiedCount = chapters.filter((ch) => studyProgress[ch.id]?.isStudied).length;

  const filteredGlossary = useMemo(() => {
    const q = glossaryQuery.trim().toLowerCase();
    if (!q) return activeChapter.glossary;
    return activeChapter.glossary.filter(
      (item) =>
        item.term.toLowerCase().includes(q) ||
        item.languageTag.toLowerCase().includes(q) ||
        item.definition.toLowerCase().includes(q)
    );
  }, [activeChapter, glossaryQuery]);

  const surfaceClass =
    readingMode === 'cozy' ? 'reading-comfort-surface' : 'glass-panel';

  const highlights: BookHighlightImage[] = activeChapter.bookHighlights ?? [];
  const activeHighlight =
    activeHighlightIndex !== null && highlights[activeHighlightIndex]
      ? highlights[activeHighlightIndex]
      : null;

  useEffect(() => {
    setActiveHighlightIndex(null);
    setModalImageError(false);
  }, [activeChapter.id]);

  useEffect(() => {
    setModalImageError(false);
  }, [activeHighlightIndex]);

  useEffect(() => {
    if (activeHighlightIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveHighlightIndex(null);
      } else if (e.key === 'ArrowRight' && highlights.length > 0) {
        setActiveHighlightIndex((prev) =>
          prev === null ? null : (prev + 1) % highlights.length
        );
      } else if (e.key === 'ArrowLeft' && highlights.length > 0) {
        setActiveHighlightIndex((prev) =>
          prev === null ? null : (prev - 1 + highlights.length) % highlights.length
        );
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeHighlightIndex, highlights.length]);

  const handleOpenInPdfReader = (pdfPage: number) => {
    onPlayClick();
    setActiveHighlightIndex(null);
    setPdfTargetPage(pdfPage);
    setPdfJumpNonce((n) => n + 1);
    setShowPdfReader(true);
    setTimeout(() => {
      pdfSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  return (
    <section aria-label="Buku Materi dan Glosarium" className="animate-view-enter space-y-6">
      {/* Header & Reading Mode Bar */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight text-balance">
            Buku Materi &amp; Glosarium Pendidikan Pancasila
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
            Pelajari rangkuman materi bergambar kartun, poin inti, dan glosarium buku kelas V sebelum memilih tantangan kuis Mudah, Sedang, atau Sulit.
            <span className="ml-2 text-amber-300 font-medium tabular-nums">
              ({studiedCount}/{chapters.length} BAB dipelajari)
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              onPlayClick();
              onToggleReadingMode();
            }}
            aria-pressed={readingMode === 'cozy'}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
              readingMode === 'cozy'
                ? 'bg-amber-500/20 border-amber-400/50 text-amber-200 shadow-[0_0_18px_-6px_rgba(251,191,36,0.5)]'
                : 'bg-white/5 border-white/15 text-slate-200 hover:bg-white/10'
            }`}
          >
            <Eye className="w-4 h-4" />
            <span>{readingMode === 'cozy' ? 'Mode Baca Nyaman: Aktif' : 'Mode Baca Nyaman'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onPlayClick();
              onToggleChapterStudied(activeChapter.id);
            }}
            aria-pressed={isStudied}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
              isStudied
                ? 'bg-emerald-500/20 border-emerald-400/45 text-emerald-200 shadow-[0_0_18px_-6px_rgba(16,185,129,0.55)]'
                : 'bg-gradient-to-r from-rose-500/20 to-amber-500/20 border-amber-400/40 text-amber-100 hover:brightness-110'
            }`}
          >
            {isStudied ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-300" />
            ) : (
              <BookCheck className="w-4 h-4 text-amber-300" />
            )}
            <span>{isStudied ? 'Sudah Dipelajari' : 'Tandai Sudah Dipelajari'}</span>
          </button>
        </div>
      </div>

      {/* Source Book Synchronization Bar */}
      <div className="glass-panel rounded-2xl p-4 sm:px-6 sm:py-5 flex flex-col md:flex-row md:items-center justify-between gap-4 border border-amber-400/25">
        <div className="flex items-center gap-4 min-w-0">
          <div className="group relative w-16 sm:w-20 aspect-[3/4] rounded-xl overflow-hidden border border-amber-400/45 shadow-[0_10px_24px_-8px_rgba(0,0,0,0.75)] shrink-0 bg-slate-900">
            <CartoonImage
              src={SOURCE_BOOK_INFO.coverImage}
              alt={`${SOURCE_BOOK_INFO.coverAlt} — menampilkan pelajar Nusantara, lambang Garuda Pancasila, dan tema Merah Putih`}
              fallbackTitle="Pendidikan Pancasila Kelas V"
              fallbackDescription="Ilustrasi sampul resmi buku Kurikulum Merdeka bertema Garuda Pancasila dan kolaborasi siswa."
              conceptVariant="garuda"
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          </div>
          <div className="min-w-0 space-y-1">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300">
              <FileText className="w-3.5 h-3.5 shrink-0" />
              <span>Sumber Buku Tersinkronisasi</span>
            </p>
            <p className="text-base sm:text-lg font-bold text-white leading-snug">
              {SOURCE_BOOK_INFO.title}
            </p>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {SOURCE_BOOK_INFO.authors} · {SOURCE_BOOK_INFO.publisher}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            aria-expanded={showPdfReader}
            onClick={() => {
              onPlayClick();
              setPdfTargetPage(undefined);
              setShowPdfReader((prev) => !prev);
            }}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
              showPdfReader
                ? 'bg-rose-500/20 border-rose-400/45 text-rose-200 hover:bg-rose-500/30'
                : 'bg-white/5 border-white/15 text-slate-200 hover:bg-white/10 hover:text-white'
            }`}
          >
            {showPdfReader ? <X className="w-4 h-4" /> : <BookOpen className="w-4 h-4 text-amber-300" />}
            <span>{showPdfReader ? 'Tutup Buku PDF' : 'Lihat Buku Sumber (PDF)'}</span>
          </button>

          <a
            href={SOURCE_BOOK_INFO.pdfPath}
            download="Pendidikan-Pancasila-Kelas-V.pdf"
            onClick={() => onPlayClick()}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-200 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            <Download className="w-4 h-4" />
            <span>Unduh PDF</span>
          </a>
        </div>
      </div>

      {/* Inline Canvas-Based PDF Reader (Never blocked by Chrome iframe policies) */}
      <div ref={pdfSectionRef}>
        {showPdfReader && (
          <PdfBookViewer
            pdfUrl={SOURCE_BOOK_INFO.pdfPath}
            bookTitle={SOURCE_BOOK_INFO.title}
            activeChapterId={activeChapter.id}
            initialPage={pdfTargetPage}
            jumpNonce={pdfJumpNonce}
            onClose={() => setShowPdfReader(false)}
            onPlayClick={onPlayClick}
          />
        )}
      </div>

      {/* Chapter Navigation Pill Tabs */}
      <div
        role="tablist"
        aria-label="Pilih BAB Materi"
        className="flex flex-wrap items-center gap-2.5"
      >
        {chapters.map((chapter) => {
          const selected = chapter.id === activeChapter.id;
          const chapterDone = Boolean(studyProgress[chapter.id]?.isStudied);
          return (
            <button
              key={chapter.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => {
                onPlayClick();
                onSelectChapter(chapter.id);
                setGlossaryQuery('');
              }}
              className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                selected
                  ? 'bg-gradient-to-r from-rose-600/30 via-red-500/20 to-amber-500/30 border border-amber-400/55 text-white shadow-[0_0_24px_-6px_rgba(251,191,36,0.5)]'
                  : 'bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="font-mono-num text-xs px-2 py-0.5 rounded-md bg-white/10 text-amber-200">
                BAB {chapter.number}
              </span>
              <span>{chapter.title}</span>
              {chapterDone && (
                <CheckCircle2
                  aria-label="Selesai dipelajari"
                  className="w-4 h-4 text-emerald-400 shrink-0"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Active Chapter Content */}
      <div
        key={activeChapter.id}
        role="tabpanel"
        aria-label={`Materi BAB ${activeChapter.number}: ${activeChapter.title}`}
        className="animate-chapter-enter space-y-6"
      >
        {/* Section 1: Pengertian BAB + Ilustrasi Kartun */}
        <article className="animate-chapter-section luminous-concept-card rounded-2xl p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="space-y-1">
                <p className="text-xs font-semibold tracking-wide text-amber-300">
                  01. Pengertian BAB {activeChapter.number}
                  {activeChapter.sourcePages && (
                    <span className="ml-2 text-slate-300 font-medium">
                      · Buku {activeChapter.sourcePages}
                    </span>
                  )}
                </p>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-white text-balance">
                  {activeChapter.title}
                </h2>
              </div>

              <p
                className={`text-sm sm:text-base leading-relaxed ${
                  readingMode === 'cozy' ? 'text-slate-100 leading-7' : 'text-slate-200'
                }`}
              >
                {activeChapter.overview}
              </p>

              {/* Conceptual Pancasila Symbols Strip */}
              <div
                aria-label="Ikon simbol konseptual Pendidikan Pancasila"
                className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1"
              >
                {PANCASILA_CONCEPT_SYMBOLS.map((sym) => {
                  const IconComp = sym.icon;
                  return (
                    <div
                      key={sym.id}
                      className="flex items-center gap-2 px-2.5 py-2 rounded-lg bg-slate-950/55 border border-white/10"
                    >
                      <IconComp className={`w-4 h-4 shrink-0 ${sym.tone}`} aria-hidden="true" />
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold text-white truncate">{sym.label}</p>
                        <p className="text-[10px] text-slate-400 truncate">{sym.meaning}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  onPlayClick();
                  onGoToQuiz(activeChapter.id);
                }}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-gradient-to-r from-rose-600 to-amber-500 hover:brightness-110 text-white transition-all whitespace-nowrap shrink-0 shadow-lg shadow-rose-500/25"
              >
                <span>Uji di Zona Kuis (15 Soal)</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <span className="text-xs text-slate-300 tabular-nums">
                Tersedia level Mudah, Sedang &amp; Sulit
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 group relative overflow-hidden rounded-xl border border-amber-400/25 bg-slate-950/60 min-h-[210px]">
            <CartoonImage
              src={activeChapter.illustrationSrc}
              alt={`Ilustrasi konseptual BAB ${activeChapter.number} (${activeChapter.title}): ${activeChapter.illustrationAlt}`}
              fallbackTitle={`Ilustrasi BAB ${activeChapter.number}: ${activeChapter.title}`}
              fallbackDescription={activeChapter.illustrationAlt}
              conceptVariant={getChapterConceptVariant(activeChapter.id)}
              className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent"
            />
            <p className="pointer-events-none absolute bottom-3 left-3.5 right-3.5 text-xs font-medium text-amber-100 leading-snug">
              Ilustrasi Kartun BAB {activeChapter.number} · {activeChapter.title}
            </p>
          </div>
        </article>

        {/* Section 2: Cuplikan Gambar Penting dari Buku Asli */}
        {highlights.length > 0 && (
          <div
            data-testid="book-highlights-section"
            className={`animate-chapter-section chapter-delay-1 ${surfaceClass} rounded-2xl p-5 sm:p-7 space-y-5 border border-amber-400/20`}
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div className="space-y-1">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-amber-300">
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>02. Gambar Penting dari Buku Asli</span>
                </p>
                <h3 className="font-display text-lg sm:text-xl font-bold text-white">
                  Cuplikan Ilustrasi, Peta &amp; Bagan Utama BAB {activeChapter.number}
                </h3>
              </div>
              <p className="text-xs text-slate-300">
                Klik gambar untuk memperbesar atau membuka halaman bukunya
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {highlights.map((item, idx) => {
                const conceptMeta = getHighlightConceptMeta(activeChapter.id, item);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onPlayClick();
                      setActiveHighlightIndex(idx);
                    }}
                    className="group text-left flex flex-col rounded-xl overflow-hidden bg-slate-950/65 border border-white/12 hover:border-amber-400/55 hover:-translate-y-1 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 shadow-lg"
                  >
                    <div className="relative w-full aspect-[4/5] bg-white overflow-hidden">
                      <CartoonImage
                        src={item.imageSrc}
                        alt={`${item.imageAlt} — konsep ${conceptMeta.label} pada buku Pendidikan Pancasila (${item.bookPage})`}
                        fallbackTitle={item.title}
                        fallbackDescription={item.caption}
                        conceptVariant={conceptMeta.variant}
                        loading="lazy"
                        className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                      <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-slate-950/85 border border-amber-400/40 text-[11px] font-semibold text-amber-200 backdrop-blur-sm">
                        {item.bookPage}
                      </span>
                      <span className="absolute bottom-2.5 right-2.5 p-1.5 rounded-lg bg-slate-950/85 border border-white/20 text-white opacity-90 group-hover:opacity-100 group-hover:bg-amber-500 group-hover:text-slate-950 transition-colors">
                        <ZoomIn className="w-4 h-4" />
                      </span>
                    </div>
                    <div className="p-3.5 space-y-1.5 flex-1 flex flex-col justify-between bg-slate-900/75">
                      <div className="space-y-1">
                        <p className="text-[11px] font-semibold text-amber-300/90">
                          {conceptMeta.label}
                        </p>
                        <h4 className="font-display text-sm font-bold text-white leading-snug group-hover:text-amber-200 transition-colors">
                          {item.title}
                        </h4>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">
                        {item.caption}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Section 3: Poin-Poin Inti Materi */}
        <div className={`animate-chapter-section chapter-delay-2 ${surfaceClass} rounded-2xl p-5 sm:p-7 space-y-4`}>
          <div className="space-y-1">
            <p className="text-xs font-semibold tracking-wide text-amber-300">
              03. Poin-Poin Inti Materi
            </p>
            <h3 className="font-display text-lg sm:text-xl font-bold text-white">
              Konsep Utama yang Diujikan pada Kuis
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {activeChapter.keyPoints.map((point, idx) => (
              <div
                key={point.title}
                className="feature-card-materi flex items-start gap-3.5 p-4 rounded-xl bg-white/[0.04] border border-white/10"
              >
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-500/20 to-amber-500/20 border border-amber-400/30 flex items-center justify-center shrink-0">
                  {renderKeyPointIcon(point.iconName)}
                </div>
                <div className="space-y-1 min-w-0">
                  <h4 className="text-sm sm:text-base font-semibold text-white">
                    <span className="font-mono-num text-amber-300 mr-1.5">0{idx + 1}. </span>
                    {point.title}
                  </h4>
                  <p
                    className={`text-xs sm:text-sm text-slate-300 ${
                      readingMode === 'cozy' ? 'leading-6' : 'leading-relaxed'
                    }`}
                  >
                    {point.summary}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section 4: Glosarium / Pengertian Istilah & Bahasa */}
        <div className={`animate-chapter-section chapter-delay-3 ${surfaceClass} rounded-2xl p-5 sm:p-7 space-y-5`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-semibold tracking-wide text-emerald-300">
                04. Glosarium Istilah &amp; Bahasa
              </p>
              <h3 className="font-display text-lg sm:text-xl font-bold text-white">
                Kamus Ringkas Istilah Soal BAB {activeChapter.number}
              </h3>
              <p className="text-xs sm:text-sm text-slate-400">
                Klik kartu istilah untuk efek tandai dikuasai ({masteredTerms.size}/
                {activeChapter.glossary.length} istilah dikuasai).
              </p>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <label htmlFor="glossary-search" className="sr-only">
                Cari istilah glosarium
              </label>
              <input
                id="glossary-search"
                type="text"
                value={glossaryQuery}
                onChange={(e) => setGlossaryQuery(e.target.value)}
                placeholder="Cari istilah..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900/70 border border-white/15 text-sm text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>
          </div>

          {filteredGlossary.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-400">
              Tidak ada istilah yang cocok dengan pencarian &ldquo;{glossaryQuery}&rdquo;.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {filteredGlossary.map((item) => {
                const mastered = masteredTerms.has(item.term);
                return (
                  <button
                    key={item.term}
                    type="button"
                    onClick={() => {
                      onPlayClick();
                      onToggleTermMastered(activeChapter.id, item.term);
                    }}
                    aria-pressed={mastered}
                    className={`glossary-flashcard text-left flex flex-col justify-between p-4 rounded-xl border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                      mastered
                        ? 'bg-emerald-500/15 border-emerald-400/50 shadow-[0_10px_24px_-12px_rgba(16,185,129,0.55)]'
                        : 'bg-white/[0.04] border-white/12 hover:border-amber-400/45 hover:bg-white/[0.08] hover:shadow-[0_10px_24px_-12px_rgba(251,191,36,0.35)]'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="font-display text-base font-bold text-white">
                            {item.term}
                          </h4>
                          <p className="text-xs text-amber-300/90 font-medium">
                            {item.languageTag}
                          </p>
                        </div>
                        <CheckCircle2
                          className={`w-4 h-4 shrink-0 mt-0.5 transition-transform duration-200 ${
                            mastered ? 'text-emerald-400 scale-110' : 'text-slate-600'
                          }`}
                        />
                      </div>
                      <p
                        className={`text-xs sm:text-sm text-slate-200 ${
                          readingMode === 'cozy' ? 'leading-6' : 'leading-relaxed'
                        }`}
                      >
                        {item.definition}
                      </p>
                    </div>

                    <p className="mt-3 pt-2.5 border-t border-white/10 text-xs text-slate-400 leading-relaxed">
                      <span className="text-slate-300 font-semibold">Contoh:</span> {item.example}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Lightbox Modal for Inspecting Book Highlights */}
      {activeHighlight &&
        activeHighlightIndex !== null &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="highlight-modal-title"
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md"
            onClick={() => setActiveHighlightIndex(null)}
          >
            <div
              className="glass-panel-elevated w-full max-w-4xl max-h-[90vh] rounded-2xl border border-amber-400/35 overflow-hidden flex flex-col shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3 px-5 py-3.5 border-b border-white/10 bg-slate-900/95">
                <div className="space-y-0.5 min-w-0">
                  <p className="text-xs font-semibold text-amber-300">
                    BAB {activeChapter.number} · {activeHighlight.bookPage}
                  </p>
                  <h3
                    id="highlight-modal-title"
                    className="font-display text-base sm:text-lg font-bold text-white"
                  >
                    {activeHighlight.title}
                  </h3>
                </div>
                <button
                  type="button"
                  aria-label="Tutup pratinjau gambar buku"
                  onClick={() => setActiveHighlightIndex(null)}
                  className="p-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/40 text-rose-200 transition-colors shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-auto bg-slate-950/95 p-4 flex items-center justify-center min-h-0">
                {modalImageError ? (
                  <div
                    role="img"
                    aria-label={activeHighlight.imageAlt}
                    className="w-full max-w-lg min-h-[320px] rounded-xl bg-gradient-to-br from-rose-950/90 via-slate-900 to-amber-950/85 border border-amber-400/30 flex flex-col items-center justify-center p-6 text-center gap-3"
                  >
                    <Shield className="w-10 h-10 text-amber-300" aria-hidden="true" />
                    <p className="font-display text-base font-bold text-amber-100">
                      {activeHighlight.title}
                    </p>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-md">
                      {activeHighlight.imageAlt}
                    </p>
                  </div>
                ) : (
                  <img
                    src={activeHighlight.imageSrc}
                    alt={`${activeHighlight.imageAlt} — ${activeHighlight.bookPage} buku Pendidikan Pancasila Kelas V`}
                    onError={() => setModalImageError(true)}
                    className="max-h-[60vh] w-auto max-w-full rounded-xl bg-white shadow-2xl object-contain"
                  />
                )}
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-3.5 border-t border-white/10 bg-slate-900/95">
                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                  {activeHighlight.caption}
                </p>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    aria-label="Gambar buku sebelumnya"
                    onClick={() => {
                      onPlayClick();
                      setActiveHighlightIndex(
                        (activeHighlightIndex - 1 + highlights.length) % highlights.length
                      );
                    }}
                    className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-slate-200"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Gambar buku berikutnya"
                    onClick={() => {
                      onPlayClick();
                      setActiveHighlightIndex((activeHighlightIndex + 1) % highlights.length);
                    }}
                    className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-slate-200"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenInPdfReader(activeHighlight.pdfPage)}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/45 text-amber-200 text-xs font-semibold whitespace-nowrap"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Buka Halaman Ini di PDF</span>
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
