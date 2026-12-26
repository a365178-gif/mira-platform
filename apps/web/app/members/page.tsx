import Link from 'next/link';
import { redirect } from 'next/navigation';
import { MiraBrandLogo } from '../components/MiraBrandLogo';
import { createSupabaseServerClient } from '../../lib/supabase/server';
import { getSupabasePublicConfig } from '../../lib/supabase/config';
import { MemberNavigation } from './MemberNavigation';
import { MemberProfileUnavailable } from './MemberProfileUnavailable';
import styles from './member.module.css';

export const dynamic = 'force-dynamic';

type Profile = {
  displayName: string | null;
  bio: string | null;
  city: string | null;
  interests: string[];
  routine: string | null;
  avatarStoragePath: string | null;
  status: 'draft' | 'active' | 'paused' | 'suspended';
};

type Match = {
  match_id: string;
  partner_id: string;
  partner_display_name: string | null;
  partner_city: string | null;
  matched_at: string;
};

type MatchProgress = { match_id: string; unlocked_puzzles: number; current_stage: number };
type Message = { match_id: string; user_id: string; body: string; created_at: string };
type Candidate = { id: string; display_name: string | null; city: string | null };

const statusLabel: Record<Profile['status'], string> = {
  draft: '資料草稿', active: '已啟用', paused: '已暫停', suspended: '已停權',
};

export default async function MembersPage() {
  const supabase = await createSupabaseServerClient();
  if (!getSupabasePublicConfig() || !supabase) redirect('/members/me');
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const [profileResult, eligibilityResult] = await Promise.all([
    supabase.rpc('get_current_member_profile'),
    supabase.rpc('current_user_can_explore'),
  ]);

  if (profileResult.error || !profileResult.data) {
    return <main className={styles.page}><div className={styles.shell}>
      <header className={styles.header}><Link href="/" aria-label="返回 MIRA 首頁"><MiraBrandLogo size={42} subtitle="在茫茫人海，遇見剛好的你。" /></Link></header>
      <MemberProfileUnavailable />
    </div></main>;
  }

  const profile = profileResult.data as Profile;
  const canExplore = !eligibilityResult.error && eligibilityResult.data === true;
  const [matchesResult, candidatesResult, verificationResult] = await Promise.all([
    canExplore ? supabase.rpc('list_user_matches') : Promise.resolve({ data: [], error: null }),
    canExplore ? supabase.rpc('list_exploration_candidates') : Promise.resolve({ data: [], error: null }),
    supabase.from('age_verifications')
      .select('status, submitted_at, reviewed_at, expires_at')
      .eq('user_id', user.id)
      .order('submitted_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  const matches = (matchesResult.data ?? []) as Match[];
  const candidate = ((candidatesResult.data ?? []) as Candidate[])[0] ?? null;
  const matchIds = matches.map((match) => match.match_id);
  const [progressResult, messagesResult] = canExplore && matchIds.length
    ? await Promise.all([
      supabase.from('match_stage_progress').select('match_id, unlocked_puzzles, current_stage').in('match_id', matchIds),
      supabase.from('match_room_messages').select('match_id, user_id, body, created_at').in('match_id', matchIds)
        .order('created_at', { ascending: false }).limit(5),
    ])
    : [{ data: [], error: null }, { data: [], error: null }];
  const progress = (progressResult.data ?? []) as MatchProgress[];
  const messages = (messagesResult.data ?? []) as Message[];
  const progressByMatch = new Map(progress.map((item) => [item.match_id, item]));
  const incompleteMatches = matches.filter((match) => (progressByMatch.get(match.match_id)?.unlocked_puzzles ?? 0) < 4);
  const completionFields = [
    profile.displayName,
    profile.bio,
    profile.city,
    profile.interests?.length ? 'interests' : null,
    profile.routine,
  ];
  const completion = Math.round(completionFields.filter(Boolean).length / completionFields.length * 100);
  const verification = verificationResult.data;
  const verificationLabel = verificationResult.error
    ? '狀態暫時無法確認'
    : verification?.status === 'verified'
      ? '已通過'
      : verification?.status === 'pending'
        ? '審核中'
        : verification?.status === 'rejected'
          ? '未通過，可重新申請'
          : verification?.status === 'expired'
            ? '已過期，可重新申請'
            : '尚未完成';

  return <main className={styles.page}><div className={`${styles.shell} ${styles.memberHomeShell}`}>
    <header className={styles.header}><Link href="/" aria-label="返回 MIRA 首頁"><MiraBrandLogo size={42} subtitle="在茫茫人海，遇見剛好的你。" /></Link><Link className={styles.backLink} href="/members/me">我的資料</Link></header>
    <MemberNavigation active="home" />

    <section className={styles.memberWelcome}>
      <p className={styles.eyebrow}>MIRA｜覓然 · 會員首頁</p>
      <h1 className={styles.title}>歡迎回來{profile.displayName ? `，${profile.displayName}` : ''}</h1>
      <p className={styles.description}>從一段真實的交流開始，照自己的步調認識彼此。</p>
    </section>

    {!canExplore ? <section className={styles.memberNotice} role={eligibilityResult.error ? 'alert' : 'status'}>
      <div><strong>{eligibilityResult.error ? '目前無法確認探索資格' : '探索功能尚未開放'}</strong>
        <p>{eligibilityResult.error ? '請稍後重新載入；目前不會顯示或推薦其他會員。' : '正式探索僅對完成可信任成年驗證並經授權啟用的成年會員開放。'}</p>
      </div>
      <Link href="/members/me">查看帳號狀態</Link>
    </section> : null}

    <section className={styles.dashboardGrid} aria-label="會員狀態">
      <article className={styles.dashboardCard}>
        <div className={styles.dashboardCardHeading}><h2>個人檔案</h2><span>{completion}%</span></div>
        <div className={styles.completionTrack} role="progressbar" aria-label="個人檔案完成度" aria-valuemin={0} aria-valuemax={100} aria-valuenow={completion}><span style={{ width: `${completion}%` }} /></div>
        <p>補上興趣與生活作息，讓未來的相遇更有方向。</p>
        <Link href="/members/me">查看及編輯個人資料</Link>
      </article>
      <article className={styles.dashboardCard}>
        <div className={styles.dashboardCardHeading}><h2>帳號與成年驗證</h2><span>{statusLabel[profile.status]}</span></div>
        <p>成年驗證：{verificationLabel}</p>
        <p className={styles.dashboardNote}>生日不會儲存在會員公開資料中。</p>
        <Link href="/members/verification">前往驗證中心</Link>
      </article>
    </section>

    <section className={styles.dashboardSection} aria-labelledby="today-title">
      <div className={styles.dashboardSectionHeading}><div><p className={styles.eyebrow}>YOUR NEXT HELLO</p><h2 id="today-title">今天，從認識一個人開始</h2></div><Link href="/explore">前往探索 ↗</Link></div>
      {!canExplore ? <p className={styles.dashboardEmpty}>符合資格後，這裡會顯示來自會員資料庫的探索對象。</p>
        : candidatesResult.error ? <p className={styles.dashboardError} role="alert">探索對象目前無法載入，請稍後再試。</p>
          : candidate ? <article className={styles.recommendationCard}><div><p className={styles.cardEyebrow}>資料庫中的可探索會員</p><h3>{candidate.display_name || '尚未填寫暱稱'}</h3><p>{candidate.city || '地區尚未填寫'}</p></div><Link href="/explore">查看探索對象</Link></article>
            : <p className={styles.dashboardEmpty}>目前沒有新的探索對象。稍後再回來看看。</p>}
    </section>

    <section className={styles.dashboardSection} id="resonance" aria-labelledby="resonance-title">
      <div className={styles.dashboardSectionHeading}><div><p className={styles.eyebrow}>RESONANCE</p><h2 id="resonance-title">尚未完成的共鳴拼圖</h2></div><span>{incompleteMatches.length} 段互動</span></div>
      {!canExplore ? <p className={styles.dashboardEmpty}>完成成年驗證並取得探索資格後，配對互動會顯示在這裡。</p>
        : matchesResult.error || progressResult.error ? <p className={styles.dashboardError} role="alert">共鳴進度目前無法載入，請稍後再試。</p>
          : incompleteMatches.length ? <div className={styles.dashboardList}>{incompleteMatches.map((match) => {
            const item = progressByMatch.get(match.match_id);
            const unlocked = item?.unlocked_puzzles ?? 0;
            return <article className={styles.dashboardListItem} key={match.match_id}><div><h3>與 {match.partner_display_name || '配對對象'} 的相遇</h3><p>{match.partner_city || '地區未提供'} · 已解鎖 {unlocked}/4 塊拼圖</p></div><Link href={`/matches/${match.match_id}`}>繼續共鳴</Link></article>;
          })}</div> : <p className={styles.dashboardEmpty}>目前沒有待完成的拼圖。雙方配對後，互動進度會出現在這裡。</p>}
    </section>

    <section className={styles.dashboardSection} id="messages" aria-labelledby="messages-title">
      <div className={styles.dashboardSectionHeading}><div><p className={styles.eyebrow}>MESSAGES</p><h2 id="messages-title">最新訊息</h2></div><Link href="#resonance">查看共鳴互動</Link></div>
      {!canExplore ? <p className={styles.dashboardEmpty}>目前沒有可顯示的正式訊息。</p>
        : messagesResult.error ? <p className={styles.dashboardError} role="alert">訊息目前無法載入，請稍後再試。</p>
          : messages.length ? <div className={styles.dashboardList}>{messages.map((message) => {
            const match = matches.find((item) => item.match_id === message.match_id);
            return <Link className={styles.messagePreview} href={`/matches/${message.match_id}`} key={`${message.match_id}-${message.created_at}`}><span>{message.user_id === user.id ? '你' : match?.partner_display_name || '配對對象'}</span><p>{message.body}</p><time dateTime={message.created_at}>{new Date(message.created_at).toLocaleString('zh-TW', { dateStyle: 'short', timeStyle: 'short' })}</time></Link>;
          })}</div> : <p className={styles.dashboardEmpty}>目前還沒有可顯示的訊息。共鳴房間解鎖後即可開始文字交流。</p>}
    </section>

    <section className={styles.dashboardSection} aria-labelledby="topic-title">
      <div className={styles.dashboardSectionHeading}><div><p className={styles.eyebrow}>A QUESTION TO SHARE</p><h2 id="topic-title">今天的互動話題</h2></div></div>
      <p className={styles.dashboardEmpty}>互動話題會在配對後的共鳴房間提供；MIRA 不會用虛構會員資料填入這個區塊。</p>
    </section>
  </div></main>;
}
