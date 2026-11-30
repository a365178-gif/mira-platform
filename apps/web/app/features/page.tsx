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
      <section className={styles.hero}><p className={styles.eyebrow}>THE MIRA EXPERIENCE</p><h1>從初遇開始，<br />讓共鳴慢慢發生。</h1><p>以成年會員為服務對象，從興趣探索到雙方參與的共鳴互動，循序認識彼此。下方會清楚標示目前可用與仍在規劃的功能。</p><Link className={styles.cta} href="/sign-up">建立會員帳號 <span aria-hidden="true">↗</span></Link></section>
      <section className={styles.stages} aria-labelledby="stages-title"><div className={styles.sectionHead}><p className={styles.eyebrow}>THREE STAGES</p><h2 id="stages-title">三階探索</h2></div><ol><li><span>01 · 初遇</span><h3>先從興趣與生活開始</h3><p>瀏覽符合資格的會員，雙方互有好感後建立配對。</p></li><li><span>02 · 共鳴</span><h3>一起回答，逐步揭露</h3><p>配對雙方提交階段答案後，才會互相看見內容，逐步開啟共鳴拼圖。</p></li><li><span>03 · 相識</span><h3>開啟更深入的交流</h3><p>依互動進度認識彼此，完成解鎖後可使用共鳴房間文字訊息。</p></li></ol></section>
      <section className={styles.catalog} aria-labelledby="catalog-title"><div className={styles.sectionHead}><p className={styles.eyebrow}>FEATURES & AVAILABILITY</p><h2 id="catalog-title">功能一覽</h2><p>規劃中的功能尚未開放，也不會產生真實互動或會員資料。</p></div><div className={styles.grid}>{platformFeatures.map(([icon, title, description, status]) => <article key={title}><span aria-hidden="true">{icon}</span><div><h3>{title}</h3><p>{description}</p></div><small className={status === '現有功能' ? styles.live : styles.planned}>{status}</small></article>)}</div></section>
      <section className={styles.safety}><h2>以信任和隱私為前提</h2><p>探索功能要求帳號登入、有效成年驗證與帳號啟用。個人資料依服務需要處理；附近會員、通知、客服和使用分析功能尚未開放，也不會收集其相關資料。</p><Link href="/privacy">閱讀隱私權政策</Link></section>
      <footer className={styles.footer}><Link href="/terms">服務條款</Link><Link href="/privacy">隱私權政策</Link><Link href="/">MIRA｜覓然</Link></footer>
    </main>
  );
}
