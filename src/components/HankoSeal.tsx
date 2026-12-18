interface HankoSealProps {
  kanji: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function HankoSeal({ kanji, size = 'md', className = '' }: HankoSealProps) {
  const sizeClasses = {
    sm: 'h-8 w-8 text-sm border-[1.5px]',
    md: 'h-11 w-11 text-lg border-2',
    lg: 'h-14 w-14 text-2xl border-2',
  }[size];

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 select-none items-center justify-center border-[#DC2626] bg-[#DC2626]/10 font-[var(--font-jp)] font-bold leading-none text-[#FF2A3C] ${sizeClasses} ${className}`}
    >
      {kanji}
    </span>
  );
}

export function InkBrushDivider({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 600 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      preserveAspectRatio="none"
      className={`w-full h-3 ${className}`}
    >
      <path
        d="M2 9.5C92 4.5 210 12.5 322 8.2C420 4.5 516 11.2 598 7.5"
        stroke="#DC2626"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeOpacity="0.85"
      />
      <path
        d="M42 13C145 11.5 290 14.5 415 11.8C488 10.2 544 12.5 578 10.5"
        stroke="#8B1116"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeOpacity="0.6"
      />
    </svg>
  );
}

export function CornerBrackets({ active = true }: { active?: boolean }) {
  const stroke = active ? 'border-[#DC2626]' : 'border-white/20';
  return (
    <>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-0 left-0 h-3.5 w-3.5 border-t-2 border-l-2 transition-colors duration-200 ${stroke}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-0 right-0 h-3.5 w-3.5 border-t-2 border-r-2 transition-colors duration-200 ${stroke}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-0 left-0 h-3.5 w-3.5 border-b-2 border-l-2 transition-colors duration-200 ${stroke}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-0 right-0 h-3.5 w-3.5 border-b-2 border-r-2 transition-colors duration-200 ${stroke}`}
      />
    </>
  );
}
