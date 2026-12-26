import Link from 'next/link';
import { MiraBrandLogo } from '../components/MiraBrandLogo';
import { platformFeatures } from '../HomePage';
import styles from './features.module.css';

export const metadata = {
  title: '平台功能介紹｜MIRA 覓然',
  description: '認識 MIRA 覓然的三階探索方式、現有功能與規劃中的會員服務。',
};

export default function FeaturesPage() {
  return (
    <main className={styles.page}>
      <header className={styles.header}><Link href="/" aria-label="MIRA 覓然首頁"><MiraBrandLogo size={42} subtitle="在茫茫人海，遇見剛好的你。" /></Link><Link href="/" className={styles.back}>回首頁</Link></header>
      <section className={styles.hero}><p className={styles.eyebrow}>THE MIRA EXPERIENCE</p><h1>從初遇開始，<br />讓共鳴慢慢發生。</h1><p>以成年會員為服務對象，從興趣探索到雙方參與的共鳴互動，循序認識彼此。以下介紹目前已接通的會員功能。</p><Link className={styles.cta} href="/sign-up">建立會員帳號 <span aria-hidden="true">↗</span></Link></section>
      <section className={styles.stages} aria-labelledby="stages-title"><div className={styles.sectionHead}><p className={styles.eyebrow}>THREE STAGES</p><h2 id="stages-title">三階探索</h2></div><ol><li><span>01 · 初遇</span><h3>先從興趣與生活開始</h3><p>瀏覽符合資格的會員，雙方互有好感後建立配對。</p></li><li><span>02 · 共鳴</span><h3>一起回答，逐步揭露</h3><p>配對雙方提交階段答案後，才會互相看見內容，逐步開啟共鳴拼圖。</p></li><li><span>03 · 相識</span><h3>開啟更深入的交流</h3><p>依互動進度認識彼此，完成解鎖後可使用共鳴房間文字訊息。</p></li></ol></section>
      <section className={styles.catalog} aria-labelledby="catalog-title"><div className={styles.sectionHead}><p className={styles.eyebrow}>CURRENT FEATURES</p><h2 id="catalog-title">目前提供的會員功能</h2><p>實際資料與互動皆需登入並符合成年驗證及帳號啟用資格。</p></div><div className={styles.grid}>{platformFeatures.map(([icon, title, description]) => <article key={title}><span aria-hidden="true">{icon}</span><div><h3>{title}</h3><p>{description}</p></div><small className={styles.live}>目前提供</small></article>)}</div></section>
      <section className={styles.safety}><h2>以信任和隱私為前提</h2><p>正式探索僅限完成有效成年驗證並經授權啟用的成年會員。目前可信任成年驗證流程尚未接通，因此沒有完成授權的帳號無法進入正式探索。</p><Link href="/privacy">閱讀隱私權政策</Link></section>
      <footer className={styles.footer}><Link href="/terms">服務條款</Link><Link href="/privacy">隱私權政策</Link><Link href="/">MIRA｜覓然</Link></footer>
    </main>
  );
}
