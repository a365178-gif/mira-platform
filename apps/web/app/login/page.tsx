import Link from 'next/link';
import { MiraBrandLogo } from '../components/MiraBrandLogo';
import { getSupabasePublicConfig } from '../../lib/supabase/config';
import styles from '../members/member.module.css';
import { LoginForm } from './LoginForm';
import { MiraPrimaryVisual } from '../components/MiraPrimaryVisual';

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const { notice } = await searchParams;
  return (
    <main className={styles.page}>
      <div className={styles.authShell}>
        <header className={styles.header}><Link href="/" aria-label="返回 MIRA 首頁"><MiraBrandLogo size={42} subtitle="在茫茫人海，遇見剛好的你。" /></Link><Link className={styles.backLink} href="/">返回首頁</Link></header>
        <div className={styles.authLayout}>
          <MiraPrimaryVisual variant="auth" />
          <div className={styles.authForm}>
            <section className={styles.intro}>
              <p className={styles.eyebrow}>MIRA｜覓然 · 會員登入</p>
              <h1 className={styles.title}>歡迎回來。</h1>
              <p className={styles.description}>使用註冊時的電子郵件與密碼登入。</p>
            </section>
            <LoginForm configured={Boolean(getSupabasePublicConfig())} notice={notice} />
            <p className={styles.help}>想先看看介面？ <Link className={styles.inlineLink} href="/demo">免註冊，搶先體驗介面</Link></p>
          </div>
        </div>
      </div>
    </main>
  );
}
