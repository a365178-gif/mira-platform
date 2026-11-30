import Image from 'next/image';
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
  const rootClassName = [styles.logo, className].filter(Boolean).join(' ');

  return (
    <span
      aria-label={showText ? undefined : 'MIRA｜覓然'}
      className={rootClassName}
      role={showText ? undefined : 'img'}
    >
      <Image
        alt=""
        className={styles.mark}
        height={size}
        src="/brand/mira-primary-logo.png"
        sizes="44px"
        width={size}
      />
      {showText ? (
        <span className={styles.wordmark}>
          <span className={styles.name}>MIRA｜覓然</span>
          {subtitle ? <span className={styles.subtitle}>{subtitle}</span> : null}
        </span>
      ) : null}
    </span>
  );
}
