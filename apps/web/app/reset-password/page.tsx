import Link from 'next/link';
import { redirect } from 'next/navigation';
import { MiraBrandLogo } from '../components/MiraBrandLogo';
import { getSupabasePublicConfig } from '../../lib/supabase/config';
import { createSupabaseServerClient } from '../../lib/supabase/server';
import styles from '../members/member.module.css';
import { ResetPasswordForm } from './form';

export const dynamic = 'force-dynamic';

export default async function ResetPasswordPage() {
  const supabase = await createSupabaseServerClient();
  if (supabase) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) redirect('/forgot-password');
  }
  return <main className={styles.page}><div className={styles.shell}>
    <header className={styles.header}><Link href="/" aria-label="返回 MIRA 首頁"><MiraBrandLogo size={42} subtitle="在茫茫人海，遇見剛好的你。" /></Link><Link className={styles.backLink} href="/login">返回登入</Link></header>
    <section className={styles.intro}><p className={styles.eyebrow}>MIRA｜覓然 · 密碼協助</p><h1 className={styles.title}>設定新密碼。</h1><p className={styles.description}>請設定至少 12 個字元的新密碼。</p></section>
    <ResetPasswordForm configured={Boolean(getSupabasePublicConfig())} />
  </div></main>;
}
