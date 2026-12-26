import { MiraBrandLogo } from './components/MiraBrandLogo';
import { MiraPrimaryVisual } from './components/MiraPrimaryVisual';
import styles from './home.module.css';

const faqs = [
  ['使用 MIRA 需要付費嗎？', '目前網站未公布或收取任何費用。註冊與探索服務的實際方案，請以正式上線公告為準。'],
  ['四塊共鳴拼圖如何解鎖？', '配對後依互動階段逐步揭露興趣與作息、深度自介與關係期待，以及頭像。階段答案需雙方提交後才會揭曉；全部解鎖後可在共鳴房間傳送文字訊息。'],
  ['我的個人資料會公開嗎？', '會員資料只依服務流程與權限提供。房間內容依階段解鎖；頭像儲存在受存取政策保護的空間。請勿在自介或訊息中放入敏感個資。'],
  ['MIRA 如何保障安全？', 'MIRA 面向年滿 18 歲的成年人。正式服務須完成有效成年驗證及帳號啟用才可探索；可信任驗證流程仍在建置中，請留意上線公告。'],
];

export const platformFeatures = [
  ['⌕', '自由探索', '瀏覽符合資格的會員，主動表達有興趣或略過。', '現有功能'],
  ['◇', '興趣配對', '雙方都表達興趣後，才會建立配對。', '現有功能'],
  ['✧', '三階探索', '由初遇、共鳴到相識，逐步揭露彼此的生活與想法。', '現有功能'],
  ['▤', '文字聊天', '完成共鳴房間解鎖後，可與配對對象傳送文字。', '現有功能'],
];

export function HomePage() {
  return (
    <main className={styles.page}>
      <div className={styles.ambient} aria-hidden="true" />
      <header className={styles.header}>
        <a className={styles.brand} href="/" aria-label="MIRA 覓然首頁"><MiraBrandLogo size={42} subtitle="在茫茫人海，遇見剛好的你。" /></a>
        <nav className={styles.nav} aria-label="主要導覽">
          <a href="#features">平台特色</a><a href="#stages">配對機制</a><a href="/features">功能介紹</a><a href="#safety">安全守護</a><a className={styles.secondaryNav} href="#faq">常見問題</a>
        </nav>
        <div className={styles.headerActions}><a className={styles.loginButton} href="/login">登入</a><a className={styles.smallCta} href="/sign-up">會員註冊</a></div>
      </header>

      <section className={styles.hero} aria-labelledby="hero-title">
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}><span aria-hidden="true">✦</span> 為每一次相遇，留一點時間</p>
          <h1 id="hero-title">在茫茫人海，<br />遇見剛好的你。</h1>
          <p className={styles.heroDescription}>從喜歡的事聊起，再交換一段日常。一起拼完 4 塊共鳴拼圖，看看彼此的模樣。</p>
          <div className={styles.heroActions}><a className={styles.primaryButton} href="/explore">開始探索 <span aria-hidden="true">↗</span></a><a className={styles.textLink} href="#features">認識 MIRA <span aria-hidden="true">↓</span></a></div>
          <a className={styles.demoLink} href="/demo">免註冊，搶先體驗介面 <span aria-hidden="true">↗</span></a>
          <p className={styles.availability}>僅限 18 歲以上 · 探索須登入並符合啟用資格</p>
        </div>
        <div className={styles.heroVisual}><MiraPrimaryVisual variant="hero" /></div>
      </section>

      <section id="features" className={styles.features} aria-labelledby="features-title">
        <div className={styles.sectionIntro}><p className={styles.eyebrow}>MIRA · 覓然</p><h2 id="features-title">讓相遇，比滑過更有意義。</h2><p>把注意力留給真實的交流，從一點共鳴開始認識彼此。</p></div>
        <div className={styles.featureGrid}>
          <article className={styles.featureCard}><div className={styles.featureIcon} aria-hidden="true"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M20 20l-5-5 M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M10 7v6M7 10h6" /></svg></div><p className={styles.cardEyebrow}>01 · MEET WITH INTENTION</p><h3>拒絕盲目滑卡</h3><p>不靠快速滑過做決定。探索符合資格的會員，自主表達有興趣或略過，讓每次選擇更有心意。</p></article>
          <article className={styles.featureCard}><div className={styles.featureIcon} aria-hidden="true"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h6a2.5 2.5 0 1 1 5 0h5v6a2.5 2.5 0 1 0 0 5v5h-6a2.5 2.5 0 1 0-5 0H4v-5a2.5 2.5 0 1 1 0-5Z" /></svg></div><p className={styles.cardEyebrow}>02 · REVEAL IN RHYTHM</p><h3>4 塊拼圖漸進解鎖</h3><p>從興趣、作息到深度自介與頭像，依互動逐步開啟新的認識，不必一次揭露所有自己。</p></article>
          <article className={styles.featureCard}><div className={styles.featureIcon} aria-hidden="true"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M4 16a9 8 0 1 1 4 3L3 21Z M8 11h.2M12 11h.2M16 11h.2" /></svg></div><p className={styles.cardEyebrow}>03 · FIND YOUR RESONANCE</p><h3>專屬共鳴聊天室</h3><p>雙方完成三階互動後，就能在共鳴房間留言。從彼此的答案裡，找一句想接下去的話。</p></article>
        </div>
        <a className={styles.catalogLink} href="/features">查看所有功能與開放狀態 <span aria-hidden="true">↗</span></a>
      </section>

      <section id="stages" className={styles.stepsSection} aria-labelledby="steps-title">
        <div className={styles.sectionIntro}><p className={styles.eyebrow}>THREE STAGES</p><h2 id="steps-title">從初遇、共鳴，到相識。</h2><p>每一步都由雙方參與，讓了解自然發生。</p></div>
        <ol className={styles.steps}>
          <li className={styles.stepCard}><span className={styles.stepNumber}>01</span><p className={styles.stepLabel}>初遇 · FIRST HELLO</p><h3>建立真實檔案</h3><p>在符合資格的會員中自由探索，雙方有興趣時開啟配對。</p></li>
          <li className={styles.stepCard}><span className={styles.stepNumber}>02</span><p className={styles.stepLabel}>共鳴 · FIND A RHYTHM</p><h3>匹配合拍對象</h3><p>一起回答階段問題，雙方提交後才會揭露答案，逐步解鎖四塊共鳴拼圖。</p></li>
          <li className={styles.stepCard}><span className={styles.stepNumber}>03</span><p className={styles.stepLabel}>相識 · GET TO KNOW</p><h3>互動解鎖拼圖</h3><p>依階段認識彼此的深度自介與關係期待，解鎖後可在共鳴房間文字交流。</p></li>
        </ol>
      </section>

      <section id="safety" className={styles.safetySection} aria-labelledby="safety-title">
        <div className={styles.safetyCopy}><p className={styles.eyebrow}>SAFETY & TRUST</p><h2 id="safety-title">安心認識，<br />讓信任慢慢建立。</h2><p>相遇值得期待，也值得被好好守護。我們以成年會員為服務對象，並以漸進揭露與帳號存取政策支持更安心的交流。</p><a className={styles.textLink} href="/privacy">了解隱私權政策 <span aria-hidden="true">↗</span></a></div>
        <div className={styles.safetyList}>
          <article><span aria-hidden="true">18+</span><div><h3>成年會員服務</h3><p>服務僅面向年滿 18 歲的成年人。正式探索要求有效成年驗證與帳號啟用；驗證流程仍在建置中。</p></div></article>
          <article><span aria-hidden="true">◇</span><div><h3>依互動逐步揭露</h3><p>共鳴房間依階段解鎖資料；頭像使用受存取政策保護的儲存空間。</p></div></article>
          <article><span aria-hidden="true">⌁</span><div><h3>尊重與安全交流</h3><p>可封鎖會員、解除配對或提交檢舉。檢舉處理與停權功能由獲授權管理人員執行並留下稽核紀錄。</p></div></article>
        </div>
      </section>

      <section id="faq" className={styles.faqSection} aria-labelledby="faq-title"><div className={styles.sectionIntro}><p className={styles.eyebrow}>GOOD TO KNOW</p><h2 id="faq-title">常見問題</h2></div><div className={styles.faqList}>{faqs.map(([question, answer]) => <details className={styles.faqItem} key={question}><summary>{question}<span aria-hidden="true">＋</span></summary><p>{answer}</p></details>)}</div></section>

      <section className={styles.closing} aria-labelledby="closing-title"><MiraPrimaryVisual variant="brand" /><p className={styles.eyebrow}>MIRA｜覓然</p><h2 id="closing-title">讓相遇，回到剛好的步調。</h2><p>從一次真誠探索，開始認識下一個可能。</p><a className={styles.primaryButton} href="/explore">開始探索 <span aria-hidden="true">↗</span></a><a className={styles.closingDemoLink} href="/demo">免註冊，搶先體驗介面</a><small>僅限年滿 18 歲成年人；探索須符合帳號啟用資格。</small></section>
      <footer className={styles.footer}><div className={styles.footerBrand}><MiraBrandLogo showText={false} size={38} /><span>在茫茫人海，遇見剛好的你。</span></div><nav className={styles.footerLinks} aria-label="頁尾連結"><a href="/terms">服務條款</a><a href="/privacy">隱私權政策</a><a href="#safety">安全指南</a><a href="#faq">常見問題</a></nav><small>© {new Date().getFullYear()} MIRA｜覓然。僅限年滿 18 歲成年人。</small></footer>
    </main>
  );
}
