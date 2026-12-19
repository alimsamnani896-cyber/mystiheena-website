interface EditorialPlaceholderProps {
  title: string;
  subtitle?: string;
  aspectClass?: string;
  variant?: 'portrait' | 'gallery' | 'service';
}

export function EditorialPlaceholder({
  title,
  subtitle = 'Authentic Photograph Coming Soon',
  aspectClass = 'aspect-[3/4]',
  variant = 'gallery',
}: EditorialPlaceholderProps) {
  return (
    <div
      className={`relative flex w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#2A0B17] via-[#1A080E] to-[#100909] p-6 text-center ${aspectClass}`}
      role="img"
      aria-label={`${title} — ${subtitle}`}
    >
      {/* Subtle architectural frame lines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 border border-[#C9A45C]/15"
      />

      {/* Bespoke celestial line-art emblem */}
      <svg
        viewBox="0 0 120 120"
        className="mb-4 h-16 w-16 text-[#C9A45C]/60"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="60" cy="60" r="46" stroke="currentColor" strokeWidth="0.75" strokeDasharray="3 4" />
        <circle cx="60" cy="60" r="32" stroke="currentColor" strokeWidth="0.75" />
        {variant === 'portrait' ? (
          <>
            <path
              d="M36 60C44 46 76 46 84 60C76 74 44 74 36 60Z"
              stroke="currentColor"
              strokeWidth="1"
            />
            <circle cx="60" cy="60" r="6" stroke="currentColor" strokeWidth="1" />
          </>
        ) : (
          <>
            <path
              d="M60 22L64 56L98 60L64 64L60 98L56 64L22 60L56 56L60 22Z"
              stroke="currentColor"
              strokeWidth="0.9"
            />
            <circle cx="60" cy="60" r="5" fill="currentColor" fillOpacity="0.35" />
          </>
        )}
      </svg>

      <p className="font-serif text-lg font-medium tracking-wide text-[#F5EBDD]">{title}</p>
      <p className="mt-1.5 text-xs tracking-[0.14em] text-[#C9A45C]/80 uppercase">{subtitle}</p>
    </div>
  );
}
