import Link from 'next/link';
import { MiraBrandLogo } from '../components/MiraBrandLogo';
import { getSupabasePublicConfig } from '../../lib/supabase/config';
import styles from '../members/member.module.css';
import { SignUpForm } from './SignUpForm';
import { isLocalMiraTestMode } from '../../lib/supabase/test-mode';
import { MiraPrimaryVisual } from '../components/MiraPrimaryVisual';

export const dynamic = 'force-dynamic';

export default function SignUpPage() {
  const localTestMode = isLocalMiraTestMode();
  return (
    <main className={styles.page}>
      <div className={styles.authShell}>
        <header className={styles.header}><Link href="/" aria-label="返回 MIRA 首頁"><MiraBrandLogo size={42} subtitle="在茫茫人海，遇見剛好的你。" /></Link><Link className={styles.backLink} href="/">返回首頁</Link></header>
        <div className={styles.authLayout}>
          <MiraPrimaryVisual variant="auth" />
          <div className={styles.authForm}>
            <section className={styles.intro}>
              <p className={styles.eyebrow}>MIRA｜覓然 · 會員註冊</p>
              <h1 className={styles.title}>為相遇，準備一個開始。</h1>
              <p className={styles.description}>建立帳號並設定交友偏好。生日只用於本頁年齡檢查，不會保存。</p>
            </section>
            <SignUpForm configured={Boolean(getSupabasePublicConfig())} localTestMode={localTestMode} />
          </div>
        </div>
      </div>
    </main>
  );
}
