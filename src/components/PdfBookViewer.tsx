import {
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { useEffect, useRef, useState } from 'react';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

interface PdfBookViewerProps {
  pdfUrl: string;
  bookTitle: string;
  activeChapterId: string;
  initialPage?: number;
  jumpNonce?: number;
  onClose: () => void;
  onPlayClick: () => void;
}

const BOOKMARK_PAGES = [
  { id: 'sampul', label: 'Sampul', pdfPage: 1 },
  { id: 'bab-1', label: 'BAB 1', pdfPage: 19 },
  { id: 'bab-2', label: 'BAB 2', pdfPage: 53 },
  { id: 'bab-3', label: 'BAB 3', pdfPage: 91 },
  { id: 'bab-4', label: 'BAB 4', pdfPage: 139 },
  { id: 'glosarium', label: 'Glosarium', pdfPage: 173 },
] as const;

export function PdfBookViewer({
  pdfUrl,
  bookTitle,
  activeChapterId,
  initialPage,
  jumpNonce,
  onClose,
  onPlayClick,
}: PdfBookViewerProps) {
  const defaultChapterPage =
    initialPage ??
    BOOKMARK_PAGES.find((bm) => bm.id === activeChapterId)?.pdfPage ??
    19;

  const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(defaultChapterPage);
  const [pageInput, setPageInput] = useState<string>(String(defaultChapterPage));
  const [scale, setScale] = useState<number>(1.2);
  const [isLoadingDoc, setIsLoadingDoc] = useState<boolean>(true);
  const [isRenderingPage, setIsRenderingPage] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string>('');

  useEffect(() => {
    if (typeof initialPage === 'number' && initialPage >= 1) {
      const max = numPages || 192;
      const clamped = Math.max(1, Math.min(max, Math.floor(initialPage)));
      setCurrentPage(clamped);
      setPageInput(String(clamped));
    }
  }, [initialPage, jumpNonce, numPages]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const renderTaskRef = useRef<pdfjsLib.RenderTask | null>(null);

  // Load PDF Document
  useEffect(() => {
    let cancelled = false;

    setIsLoadingDoc(true);
    setLoadError('');

    const loadingTask = pdfjsLib.getDocument({ url: pdfUrl });
    loadingTask.promise
      .then((doc) => {
        if (cancelled) {
          void loadingTask.destroy();
          return;
        }
        setPdfDoc(doc);
        setNumPages(doc.numPages);
        setIsLoadingDoc(false);
      })
      .catch(() => {
        if (!cancelled) {
          setLoadError('Gagal memuat halaman buku PDF. Silakan gunakan tombol Unduh PDF.');
          setIsLoadingDoc(false);
        }
      });

    return () => {
      cancelled = true;
      void loadingTask.destroy();
    };
  }, [pdfUrl]);

  // Render active page onto HTML5 canvas (never blocked by Chrome iframe policies)
  useEffect(() => {
    if (!pdfDoc || !canvasRef.current) return;

    let cancelled = false;

    async function renderCurrentPage() {
      if (!pdfDoc || !canvasRef.current) return;

      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch {
          // Ignore cancellation error
        }
      }

      setIsRenderingPage(true);

      try {
        const page = await pdfDoc.getPage(currentPage);
        if (cancelled || !canvasRef.current) return;

        const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1;
        const viewport = page.getViewport({ scale });
        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');

        if (!context) return;

        canvas.width = Math.floor(viewport.width * dpr);
        canvas.height = Math.floor(viewport.height * dpr);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;

        context.setTransform(dpr, 0, 0, dpr, 0, 0);

        const task = page.render({
          canvas,
          canvasContext: context,
          viewport,
        });
        renderTaskRef.current = task;
        await task.promise;
      } catch (err) {
        const name = err instanceof Error ? err.name : '';
        if (name !== 'RenderingCancelledException' && !cancelled) {
          setLoadError('Terjadi kendala saat menampilkan halaman ini.');
        }
      } finally {
        if (!cancelled) {
          setIsRenderingPage(false);
        }
      }
    }

    void renderCurrentPage();

    return () => {
      cancelled = true;
      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch {
          // Ignore
        }
      }
    };
  }, [pdfDoc, currentPage, scale]);

  const goToPage = (target: number) => {
    const max = numPages || 192;
    const clamped = Math.max(1, Math.min(max, Math.floor(target)));
    setCurrentPage(clamped);
    setPageInput(String(clamped));
  };

  return (
    <div
      data-testid="pdf-reader-panel"
      className="glass-panel-elevated rounded-2xl p-4 sm:p-5 space-y-4 animate-view-enter border border-amber-400/30"
    >
      {/* Top Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-white/10">
        <div className="space-y-0.5">
          <p className="text-xs font-semibold text-amber-300">
            Pembaca Buku Digital Interaktif
          </p>
          <p className="text-sm sm:text-base font-bold text-white">{bookTitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Quick Jump Bookmarks */}
          <div
            role="group"
            aria-label="Lompat ke bagian buku"
            className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-950/75 border border-white/10"
          >
            {BOOKMARK_PAGES.map((bm) => {
              const isCurrentRange =
                currentPage === bm.pdfPage ||
                (bm.id === activeChapterId && currentPage === bm.pdfPage);
              return (
                <button
                  key={bm.id}
                  type="button"
                  onClick={() => {
                    onPlayClick();
                    goToPage(bm.pdfPage);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    isCurrentRange
                      ? 'bg-amber-500/25 text-amber-200 border border-amber-400/45'
                      : 'text-slate-300 hover:text-white hover:bg-white/5 border border-transparent'
                  }`}
                >
                  {bm.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              onPlayClick();
              onClose();
            }}
            aria-label="Tutup pembaca buku PDF"
            className="p-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/35 text-rose-200 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Pagination & Zoom Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={currentPage <= 1 || isLoadingDoc}
            onClick={() => {
              onPlayClick();
              goToPage(currentPage - 1);
            }}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold text-white disabled:opacity-40 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Sebelumnya</span>
          </button>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              const parsed = Number(pageInput);
              if (Number.isFinite(parsed)) {
                goToPage(parsed);
              }
            }}
            className="flex items-center gap-1.5 text-xs text-slate-300 tabular-nums"
          >
            <span>Hal.</span>
            <label htmlFor="pdf-page-input" className="sr-only">
              Nomor halaman PDF
            </label>
            <input
              id="pdf-page-input"
              type="number"
              min={1}
              max={numPages || 192}
              value={pageInput}
              onChange={(e) => setPageInput(e.target.value)}
              onBlur={() => {
                const parsed = Number(pageInput);
                if (Number.isFinite(parsed) && parsed >= 1) {
                  goToPage(parsed);
                } else {
                  setPageInput(String(currentPage));
                }
              }}
              className="w-14 px-2 py-1 rounded-lg bg-slate-950/80 border border-white/15 text-center text-white font-mono-num focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
            <span>/ {numPages || '...'}</span>
          </form>

          <button
            type="button"
            disabled={(numPages > 0 && currentPage >= numPages) || isLoadingDoc}
            onClick={() => {
              onPlayClick();
              goToPage(currentPage + 1);
            }}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold text-white disabled:opacity-40 transition-colors"
          >
            <span>Berikutnya</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Perkecil halaman"
            disabled={scale <= 0.75}
            onClick={() => {
              onPlayClick();
              setScale((s) => Math.max(0.75, Number((s - 0.15).toFixed(2))));
            }}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-slate-200 disabled:opacity-40"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="text-xs font-mono-num text-slate-300 min-w-[46px] text-center tabular-nums">
            {Math.round(scale * 100)}%
          </span>
          <button
            type="button"
            aria-label="Perbesar halaman"
            disabled={scale >= 2.0}
            onClick={() => {
              onPlayClick();
              setScale((s) => Math.min(2.0, Number((s + 0.15).toFixed(2))));
            }}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-slate-200 disabled:opacity-40"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Rendered PDF Canvas Area */}
      <div className="relative rounded-xl bg-slate-950/90 border border-white/10 overflow-auto max-h-[620px] min-h-[360px] flex justify-center p-4">
        {loadError ? (
          <div className="flex flex-col items-center justify-center text-center gap-3 py-12 px-4">
            <p className="text-sm text-rose-300 font-medium">{loadError}</p>
            <a
              href={pdfUrl}
              download="Pendidikan-Pancasila-Kelas-V.pdf"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-200 text-xs font-semibold hover:bg-amber-500/30"
            >
              <Download className="w-4 h-4" />
              <span>Unduh Buku PDF</span>
            </a>
          </div>
        ) : (
          <>
            {(isLoadingDoc || isRenderingPage) && (
              <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-950/55 backdrop-blur-[2px]">
                <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-slate-900 border border-amber-400/35 text-xs font-semibold text-amber-200">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Memuat halaman buku...</span>
                </div>
              </div>
            )}
            <canvas
              ref={canvasRef}
              data-testid="pdf-canvas"
              aria-label={`Halaman ${currentPage} dari ${bookTitle}`}
              className="rounded-lg shadow-2xl max-w-full h-auto"
            />
          </>
        )}
      </div>
    </div>
  );
}
