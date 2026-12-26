import Link from 'next/link';
import { MiraBrandLogo } from '../components/MiraBrandLogo';
import { MiraPrimaryVisual } from '../components/MiraPrimaryVisual';
import { getSupabasePublicConfig } from '../../lib/supabase/config';
import styles from '../members/member.module.css';
import { ForgotPasswordForm } from './form';

export default function ForgotPasswordPage() {
  return (
    <main className={styles.page}>
      <div className={styles.authShell}>
        <header className={styles.header}><Link href="/" aria-label="返回 MIRA 首頁"><MiraBrandLogo size={42} subtitle="在茫茫人海，遇見剛好的你。" /></Link><Link className={styles.backLink} href="/login">返回登入</Link></header>
        <div className={styles.authLayout}>
          <MiraPrimaryVisual variant="auth" />
          <div className={styles.authForm}>
            <section className={styles.intro}><p className={styles.eyebrow}>MIRA｜覓然 · 密碼協助</p><h1 className={styles.title}>重設密碼。</h1><p className={styles.description}>輸入註冊時使用的電子郵件，我們會寄送安全的重設連結。</p></section>
            <ForgotPasswordForm configured={Boolean(getSupabasePublicConfig())} />
          </div>
        </div>
      </div>
    </main>
  );
}
