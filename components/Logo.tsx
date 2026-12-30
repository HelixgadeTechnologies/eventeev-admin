'use client';

interface LogoProps {
  className?: string;
  light?: boolean;
  showBadge?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'h-5 w-auto',
  md: 'h-7 w-auto',
  lg: 'h-9 w-auto',
};

export default function Logo({
  className = '',
  light = false,
  showBadge = true,
  size = 'md',
}: LogoProps) {
  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <img
        src={light ? '/logo-light.png' : '/logo.png'}
        alt="Eventeev"
        className={`${SIZE_CLASSES[size]} object-contain shrink-0`}
      />

      {showBadge && (
        <span
          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase ${
            light
              ? 'bg-white/15 text-white border border-white/20'
              : 'bg-orange-100/80 text-orange-700 border border-orange-200/60'
          }`}
        >
          Admin
        </span>
      )}
    </div>
  );
}
