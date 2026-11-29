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
  const idPrefix = `mira-${useId().replace(/:/g, '')}`;
  const rootClassName = [styles.logo, className].filter(Boolean).join(' ');
  const figureWidth = Math.round(size * 0.62);

  return (
    <span
      aria-label={showText ? undefined : 'MIRA｜覓然'}
      className={rootClassName}
      role={showText ? undefined : 'img'}
    >
      <PersonSilhouette id={`${idPrefix}-left`} kind="woman" size={size} width={figureWidth} />
      {showText ? (
        <span className={styles.wordmark}>
          <span className={styles.name}>MIRA｜覓然</span>
          {subtitle ? <span className={styles.subtitle}>{subtitle}</span> : null}
        </span>
      ) : (
        <span aria-hidden="true" className={styles.core} />
      )}
      <PersonSilhouette id={`${idPrefix}-right`} kind="man" size={size} width={figureWidth} />
    </span>
  );
}

function PersonSilhouette({ id, kind, size, width }: {
  id: string;
  kind: 'woman' | 'man';
  size: number;
  width: number;
}) {
  const woman = kind === 'woman';

  return (
    <svg
      aria-hidden="true"
      className={`${styles.figure} ${woman ? styles.woman : styles.man}`}
      fill="none"
      height={size}
      viewBox="0 0 36 48"
      width={width}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={`${id}-fill`} x1="4" x2="32" y1="3" y2="46" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--mira-star-purple)" />
          <stop offset="1" stopColor="var(--mira-dream-pink)" />
        </linearGradient>
        <linearGradient id={`${id}-line`} x1="7" x2="29" y1="9" y2="38" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--mira-text-primary)" stopOpacity=".85" />
          <stop offset="1" stopColor="var(--mira-dream-pink)" stopOpacity=".72" />
        </linearGradient>
      </defs>
      {woman ? (
        <>
          <path
            d="M18 3.5c-7 0-10.5 5-10.5 12.2v8.1c0 4.5-1.8 7.5-4.4 10.7C1.4 36.7 1 40.2 1 45h34c0-4.8-.4-8.3-2.1-10.5-2.6-3.2-4.4-6.2-4.4-10.7v-8.1C28.5 8.5 25 3.5 18 3.5Z"
            fill={`url(#${id}-fill)`}
            fillOpacity=".82"
            stroke={`url(#${id}-line)`}
            strokeWidth="1.2"
          />
          <path d="M11.5 17.5c0-4.4 2.4-7 6.5-7s6.5 2.6 6.5 7v3.8c0 4.2-2.6 7.2-6.5 7.2s-6.5-3-6.5-7.2v-3.8Z" fill="var(--mira-midnight-black)" fillOpacity=".56" />
          <path d="M8 25c1.2 2.5 2.3 4 4.1 5.1M28 25c-1.1 2.4-2.3 4-4.1 5.1" stroke={`url(#${id}-line)`} strokeLinecap="round" strokeWidth="1.25" />
        </>
      ) : (
        <>
          <path
            d="M18 3.5c-7 0-10.5 5-10.5 12.2v4.6c0 5.3 4.4 9.4 10.5 9.4s10.5-4.1 10.5-9.4v-4.6C28.5 8.5 25 3.5 18 3.5ZM1.3 45c.5-7.7 4-12 10.2-14.3l3.2-1.1v-4.2h6.6v4.2l3.2 1.1c6.2 2.3 9.7 6.6 10.2 14.3H1.3Z"
            fill={`url(#${id}-fill)`}
            fillOpacity=".82"
            stroke={`url(#${id}-line)`}
            strokeLinejoin="round"
            strokeWidth="1.2"
          />
          <path d="M8 16.5c1.3-5.5 4.6-8.1 10-8.1 4.9 0 8 2.2 9.7 6.7-2.6-.7-4.6-1.9-6-3.5-3.1 3.1-7.6 4.7-13.7 4.9Z" fill="var(--mira-midnight-black)" fillOpacity=".62" />
          <path d="M13 32.4c1.3 1.4 2.9 2.1 5 2.1s3.7-.7 5-2.1" stroke={`url(#${id}-line)`} strokeLinecap="round" strokeWidth="1.15" />
        </>
      )}
    </svg>
  );
}
