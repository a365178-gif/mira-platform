import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createSupabaseServerClient } from '../../../lib/supabase/server';
import { getSupabasePublicConfig } from '../../../lib/supabase/config';
import { MiraBrandLogo } from '../../components/MiraBrandLogo';
import { ModerationQueue, type ModerationReport } from './queue';
import styles from './admin.module.css';

export const dynamic = 'force-dynamic';

export default async function ModerationReportsPage() {
  const supabase = await createSupabaseServerClient();
  if (!getSupabasePublicConfig() || !supabase) {
    return <Notice title="管理工作台尚未連接" body="請先設定網站端 Supabase URL 與 Publishable Key。" />;
  }
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data, error } = await supabase.rpc('list_moderation_reports', { p_limit: 100 });
  if (error) {
    return <Notice title="無法開啟管理工作台" body="此頁僅供已授權管理人員使用；若你負責營運，請確認部署端已配置管理員角色。" />;
  }

  return <main className={styles.page}>
    <div className={styles.shell}>
      <header className={styles.header}>
        <Link href="/" aria-label="返回 MIRA 首頁"><MiraBrandLogo size={40} subtitle="在茫茫人海，遇見剛好的你。" /></Link>
        <Link className={styles.backLink} href="/members">會員中心</Link>
      </header>
      <div className={styles.intro}><p className={styles.eyebrow}>MIRA｜覓然 · TRUST & SAFETY</p><h1>檢舉案件</h1><p>僅顯示由資料庫授權的案件。請只查閱處理案件所需的會員資料。</p></div>
      <ModerationQueue initialReports={(data ?? []) as ModerationReport[]} />
    </div>
  </main>;
}

function Notice({ title, body }: { title: string; body: string }) {
  return <main className={styles.page}><div className={styles.shell}>
    <header className={styles.header}><Link href="/" aria-label="返回 MIRA 首頁"><MiraBrandLogo size={40} subtitle="在茫茫人海，遇見剛好的你。" /></Link></header>
    <section className={styles.notice} role="status"><h1>{title}</h1><p>{body}</p><Link href="/">返回首頁</Link></section>
  </div></main>;
}
