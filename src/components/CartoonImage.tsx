import {
  Award,
  BookOpen,
  Compass,
  Globe,
  HeartHandshake,
  Scale,
  Shield,
  Sparkles,
  Star,
  TreePine,
  Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';

export type PancasilaConceptVariant =
  | 'garuda'
  | 'collaboration'
  | 'symbols'
  | 'norma'
  | 'culture'
  | 'environment';

interface CartoonImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  fallbackDescription?: string;
  conceptVariant?: PancasilaConceptVariant;
  loading?: 'eager' | 'lazy';
}

function ConceptualPlaceholderArt({ variant }: { variant: PancasilaConceptVariant }) {
  if (variant === 'garuda' || variant === 'symbols') {
    return (
      <div className="flex flex-col items-center gap-2">
        {/* Stylized Garuda Pancasila Perisai Crest */}
        <div className="relative w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500/25 via-rose-600/20 to-amber-500/25 border border-amber-400/50 flex items-center justify-center shadow-[0_0_24px_-4px_rgba(251,191,36,0.45)]">
          <svg
            viewBox="0 0 64 64"
            aria-hidden="true"
            className="w-9 h-9 text-amber-300"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
          >
            <path d="M32 6 L52 14 V31 C52 44 43 53 32 58 C21 53 12 44 12 31 V14 Z" fill="rgba(225,29,72,0.22)" />
            <path d="M32 14 V48 M16 30 H48" stroke="rgba(251,191,36,0.55)" strokeWidth="1.6" />
            <polygon points="32,23 34.4,28 39.8,28.7 35.8,32.4 36.8,37.8 32,35.2 27.2,37.8 28.2,32.4 24.2,28.7 29.6,28" fill="currentColor" />
          </svg>
        </div>
        {/* Five Pancasila Sila Conceptual Icons */}
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-950/75 border border-amber-400/30">
          <Star className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
          <HeartHandshake className="w-3.5 h-3.5 text-rose-300" aria-hidden="true" />
          <TreePine className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
          <Users className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />
          <Scale className="w-3.5 h-3.5 text-amber-200" aria-hidden="true" />
        </div>
      </div>
    );
  }

  if (variant === 'collaboration') {
    return (
      <div className="flex items-center gap-2">
        <div className="w-11 h-11 rounded-xl bg-rose-500/20 border border-rose-400/40 flex items-center justify-center">
          <Users className="w-5 h-5 text-rose-200" aria-hidden="true" />
        </div>
        <div className="w-12 h-12 rounded-xl bg-amber-500/25 border border-amber-400/50 flex items-center justify-center">
          <HeartHandshake className="w-6 h-6 text-amber-300" aria-hidden="true" />
        </div>
        <div className="w-11 h-11 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center">
          <BookOpen className="w-5 h-5 text-emerald-200" aria-hidden="true" />
        </div>
      </div>
    );
  }

  if (variant === 'norma') {
    return (
      <div className="flex items-center gap-2">
        <div className="w-12 h-12 rounded-xl bg-amber-500/20 border border-amber-400/45 flex items-center justify-center">
          <Scale className="w-6 h-6 text-amber-300" aria-hidden="true" />
        </div>
        <div className="w-11 h-11 rounded-xl bg-sky-500/20 border border-sky-400/40 flex items-center justify-center">
          <Shield className="w-5 h-5 text-sky-200" aria-hidden="true" />
        </div>
      </div>
    );
  }

  if (variant === 'culture') {
    return (
      <div className="flex items-center gap-2">
        <div className="w-12 h-12 rounded-xl bg-amber-500/20 border border-amber-400/45 flex items-center justify-center">
          <Globe className="w-6 h-6 text-amber-300" aria-hidden="true" />
        </div>
        <div className="w-11 h-11 rounded-xl bg-rose-500/20 border border-rose-400/40 flex items-center justify-center">
          <Award className="w-5 h-5 text-rose-200" aria-hidden="true" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-400/45 flex items-center justify-center">
        <Compass className="w-6 h-6 text-emerald-300" aria-hidden="true" />
      </div>
      <div className="w-11 h-11 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center">
        <Sparkles className="w-5 h-5 text-amber-200" aria-hidden="true" />
      </div>
    </div>
  );
}

export function CartoonImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle = 'Ilustrasi Pendidikan Pancasila',
  fallbackDescription,
  conceptVariant = 'garuda',
  loading = 'eager',
}: CartoonImageProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (hasError || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full min-h-[160px] bg-gradient-to-br from-rose-950/90 via-slate-900 to-amber-950/85 flex flex-col items-center justify-center p-4 text-center gap-2.5 border border-amber-400/20"
      >
        <ConceptualPlaceholderArt variant={conceptVariant} />
        <div className="space-y-1 max-w-xs">
          <p className="font-display text-sm font-semibold text-amber-100 leading-snug">
            {fallbackTitle}
          </p>
          <p className="text-[11px] text-slate-300 leading-relaxed line-clamp-2">
            {fallbackDescription ?? alt}
          </p>
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
