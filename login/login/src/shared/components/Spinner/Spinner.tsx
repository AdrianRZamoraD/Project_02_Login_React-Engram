import type { CSSProperties } from 'react';

interface SpinnerProps {
  /** Size of the spinner */
  size?: 'sm' | 'md' | 'lg';
  /** Custom color */
  color?: string;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Loading spinner component.
 * Accessible - announces loading state to screen readers.
 */
export function Spinner({ size = 'md', color, className = '' }: SpinnerProps) {
  const sizeMap: Record<string, number> = {
    sm: 16,
    md: 24,
    lg: 32,
  };

  const dimension = sizeMap[size];

  const style: CSSProperties = {
    width: dimension,
    height: dimension,
    ...(color ? { color } : {}),
  };

  return (
    <span
      role="status"
      aria-label="Loading"
      className={`spinner ${className}`}
      style={style}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
      >
        <circle cx="12" cy="12" r="10" opacity={0.25} />
        <path d="M12 2a10 10 0 0 1 10 10" />
      </svg>
    </span>
  );
}
