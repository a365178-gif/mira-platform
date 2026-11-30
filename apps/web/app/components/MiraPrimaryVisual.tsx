import Image from 'next/image';
import styles from './MiraPrimaryVisual.module.css';

export type MiraPrimaryVisualProps = {
  variant: 'hero' | 'auth' | 'brand';
};

export function MiraPrimaryVisual({ variant }: MiraPrimaryVisualProps) {
  return (
    <div className={`${styles.visual} ${styles[variant]}`}>
      <Image
        src="/brand/mira-primary-logo.png"
        alt="MIRA 覓然正式品牌主視覺：星空中男女側臉相望，紫粉色光圈環抱中央 MIRA 與覓然字樣。"
        width={1254}
        height={1254}
        priority={variant === 'hero'}
        sizes={variant === 'hero' ? '(max-width: 680px) 92vw, 48vw' : '(max-width: 760px) 92vw, 760px'}
      />
    </div>
  );
}
