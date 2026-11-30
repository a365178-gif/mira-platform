import { MiraOrbitalLogo } from './MiraOrbitalLogo';
import styles from './MiraBrandLogo.module.css';

export type MiraBrandLogoProps = {
  showText?: boolean;
  subtitle?: string;
  size?: number;
  withFrame?: boolean;
  className?: string;
};

export function MiraBrandLogo({
  showText = true,
  subtitle,
  size = 42,
  withFrame = true,
  className,
}: MiraBrandLogoProps) {
  const rootClassName = [styles.logo, className].filter(Boolean).join(' ');

  return (
    <span
      aria-label={showText ? undefined : 'MIRA｜覓然'}
      className={rootClassName}
      role={showText ? undefined : 'img'}
    >
      <MiraOrbitalLogo className={styles.mark} size={size} withFrame={withFrame} />
      {showText ? (
        <span className={styles.wordmark}>
          <span className={styles.name}>MIRA｜覓然</span>
          {subtitle ? <span className={styles.subtitle}>{subtitle}</span> : null}
        </span>
      ) : null}
    </span>
  );
}
