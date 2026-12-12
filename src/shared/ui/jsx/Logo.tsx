interface LogoProps {
  size?: number | string;
  className?: string;
}

/** The `>_` mark with the block that jumped out of line. Inherits colour from `currentColor`. */
export default function Logo({ size = 32, className = '' }: LogoProps) {
  return (
    <svg
      viewBox="0 0 200 200"
      width={size}
      height={size}
      fill="currentColor"
      role="img"
      aria-label="Logo"
      className={className}
    >
      <polyline
        points="34,54 86,100 34,146"
        fill="none"
        stroke="currentColor"
        strokeWidth="24"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="112" y="122" width="56" height="24" rx="6" />
      <rect x="140" y="58" width="24" height="24" rx="5" transform="rotate(18 152 70)" />
    </svg>
  );
}
