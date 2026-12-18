import { useState } from 'react';
import { Shield } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  fallbackKanji?: string;
  loading?: 'eager' | 'lazy';
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle = 'SHINKEN DOJO',
  fallbackKanji = '武',
  loading = 'lazy',
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#16161C] via-[#0E0E12] to-[#1D0B0D] ${className}`}
      >
        <div
          className="h-28 w-28 rounded-full bg-[#DC2626]/20 flex items-center justify-center border border-[#DC2626]/40"
          aria-hidden="true"
        >
          <span className="font-[var(--font-jp)] text-4xl font-bold text-[#F2EFE9]/90">
            {fallbackKanji}
          </span>
        </div>
        <div className="mt-4 flex items-center gap-2 text-xs tracking-widest text-[#9D9992] uppercase">
          <Shield className="h-3.5 w-3.5 text-[#DC2626]" aria-hidden="true" />
          <span>{fallbackTitle}</span>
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
