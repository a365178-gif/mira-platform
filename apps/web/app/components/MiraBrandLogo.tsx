import { useId } from 'react';
import styles from './MiraBrandLogo.module.css';

export type MiraBrandLogoProps = {
  showText?: boolean;
  subtitle?: string;
  size?: number;
  className?: string;
};

export function MiraBrandLogo({
  showText = true,
  subtitle,
  size = 42,
  className,
}: MiraBrandLogoProps) {
  const gradientId = `mira-${useId().replace(/:/g, '')}`;
  const rootClassName = [styles.logo, className].filter(Boolean).join(' ');

  return (
    <span
      aria-label={showText ? undefined : 'MIRA｜覓然'}
      className={rootClassName}
      role={showText ? undefined : 'img'}
    >
      <svg
        aria-hidden="true"
        className={styles.mark}
        fill="none"
        height={size}
        viewBox="0 0 48 48"
        width={size}
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={`${gradientId}-fill`} x1="5" x2="42" y1="5" y2="43" gradientUnits="userSpaceOnUse">
            <stop stopColor="var(--mira-star-purple)" stopOpacity=".34" />
            <stop offset="1" stopColor="var(--mira-dream-pink)" stopOpacity=".2" />
          </linearGradient>
          <linearGradient id={`${gradientId}-stroke`} x1="5" x2="43" y1="5" y2="43" gradientUnits="userSpaceOnUse">
            <stop stopColor="var(--mira-star-purple)" />
            <stop offset="1" stopColor="var(--mira-dream-pink)" />
          </linearGradient>
          <radialGradient id={`${gradientId}-core`} cx="0" cy="0" r="1" gradientTransform="translate(24 24) rotate(90) scale(5.5)" gradientUnits="userSpaceOnUse">
            <stop stopColor="var(--mira-text-primary)" />
            <stop offset=".34" stopColor="var(--mira-dream-pink)" />
            <stop offset="1" stopColor="var(--mira-deep-purple)" stopOpacity=".15" />
          </radialGradient>
          <filter id={`${gradientId}-glow`} x="14" y="14" width="20" height="20" colorInterpolationFilters="sRGB" filterUnits="userSpaceOnUse">
            <feGaussianBlur stdDeviation="2.4" />
          </filter>
        </defs>
        <g fill={`url(#${gradientId}-fill)`} stroke={`url(#${gradientId}-stroke)`} strokeWidth="1.25">
          <path d="M10 5.5h8.3a4.2 4.2 0 0 1 4.2 4.2V18a4.2 4.2 0 0 1-4.2 4.2H10A4.5 4.5 0 0 1 5.5 18v-8A4.5 4.5 0 0 1 10 5.5Z" />
          <path d="M29.7 5.5H38a4.5 4.5 0 0 1 4.5 4.5v8a4.5 4.5 0 0 1-4.5 4.2h-8.3a4.2 4.2 0 0 1-4.2-4.2V9.7a4.2 4.2 0 0 1 4.2-4.2Z" />
          <path d="M10 25.8h8.3a4.2 4.2 0 0 1 4.2 4.2v8.3a4.2 4.2 0 0 1-4.2 4.2H10a4.5 4.5 0 0 1-4.5-4.5v-7.7a4.5 4.5 0 0 1 4.5-4.5Z" />
          <path d="M29.7 25.8H38a4.5 4.5 0 0 1 4.5 4.5V38a4.5 4.5 0 0 1-4.5 4.5h-8.3a4.2 4.2 0 0 1-4.2-4.2V30a4.2 4.2 0 0 1 4.2-4.2Z" />
        </g>
        <circle cx="24" cy="24" r="5.5" fill={`url(#${gradientId}-core)`} filter={`url(#${gradientId}-glow)`} opacity=".75" />
        <circle cx="24" cy="24" r="2.65" fill={`url(#${gradientId}-core)`} stroke="var(--mira-text-primary)" strokeOpacity=".76" strokeWidth=".65" />
      </svg>
      {showText ? (
        <span className={styles.wordmark}>
          <span className={styles.name}>MIRA｜覓然</span>
          {subtitle ? <span className={styles.subtitle}>{subtitle}</span> : null}
        </span>
      ) : null}
    </span>
  );
}
