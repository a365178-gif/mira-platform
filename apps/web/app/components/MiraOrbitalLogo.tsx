import { Logo } from '@mira/ui';
import styles from './MiraOrbitalLogo.module.css';

export type MiraOrbitalLogoProps = {
  className?: string;
  withFrame?: boolean;
  size?: number;
};

/** Web wrapper for MIRA's shared interlaced orbital mark. */
export function MiraOrbitalLogo({ className, withFrame = false, size = 44 }: MiraOrbitalLogoProps) {
  const framePadding = withFrame ? Math.max(4, Math.round(size * 0.12)) : 0;
  const classNames = [styles.logo, withFrame ? styles.withFrame : '', className]
    .filter(Boolean)
    .join(' ');

  return (
    <span
      aria-hidden="true"
      className={classNames}
      style={{ height: size + framePadding * 2, width: size + framePadding * 2 }}
    >
      <Logo size={size} variant="mark" />
    </span>
  );
}
