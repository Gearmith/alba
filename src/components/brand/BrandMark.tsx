type BrandMarkProps = {
  size?: number;
};

/** Sol que sale sobre el horizonte: la marca de Alba. */
export function BrandMark({ size = 26 }: BrandMarkProps) {
  return (
    <svg
      className="brand-mark"
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id="alba-brand-sun"
          x1="9"
          y1="14"
          x2="23"
          y2="23"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#FFD36E" />
          <stop offset="0.55" stopColor="#FF9A5C" />
          <stop offset="1" stopColor="#FF6F9F" />
        </linearGradient>
      </defs>
      <path
        d="M5 22.5h22"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path d="M9.5 22.5a6.5 6.5 0 0 1 13 0Z" fill="url(#alba-brand-sun)" />
      <path
        d="M16 7.6v2.6M7.9 11.5l1.9 1.9M24.1 11.5l-1.9 1.9"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
