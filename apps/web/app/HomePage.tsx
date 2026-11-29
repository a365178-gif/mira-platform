import { MiraBrandLogo } from './components/MiraBrandLogo';
import styles from './home.module.css';
import { HomeResonanceCard } from './HomeResonanceCard';
import { LandingDemoRoom } from './LandingDemoRoom';

const faqs = [
  ['使用 MIRA 需要付費嗎？', '目前網站未公布或收取任何費用。註冊與探索服務的實際方案，請以正式上線公告為準。'],
  ['四塊共鳴拼圖如何解鎖？', '配對後依互動階段逐步揭露興趣與作息、深度自介與關係期待，以及頭像與留言。階段答案需雙方提交後才會揭曉。'],
  ['我的個人資料會公開嗎？', '會員資料只依服務流程與權限提供。房間內容依階段解鎖；頭像儲存在受存取政策保護的空間。請勿在自介或訊息中放入敏感個資。'],
  ['MIRA 如何保障安全？', 'MIRA 面向年滿 18 歲的成年人。正式服務須完成有效成年驗證及帳號啟用才可探索；可信任驗證流程仍在建置中，請留意上線公告。'],
];

export function HomePage() {
  return (
    <main className={styles.page}>
      <div className={styles.ambient} aria-hidden="true" />
      <header className={styles.header}>
        <a className={styles.brand} href="/" aria-label="MIRA 覓然首頁"><MiraBrandLogo size={42} subtitle="在茫茫人海，遇見剛好的你。" /></a>
        <nav className={styles.nav} aria-label="主要導覽">
          <a href="#features">核心特色</a><a href="#unlock">解鎖機制</a><a href="#safety">安全守護</a><a href="#faq">常見問題</a>
        </nav>
        <div className={styles.headerActions}><a className={styles.loginButton} href="/login">登入</a><a className={styles.smallCta} href="/sign-up">開始探索</a></div>
      </header>

      <section className={styles.hero} aria-labelledby="hero-title">
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}><span aria-hidden="true">✦</span> 為每一次相遇，留一點時間</p>
          <h1 id="hero-title">在茫茫人海，<br />遇見剛好的你。</h1>
          <p className={styles.heroDescription}>透過「4 塊共鳴拼圖」，從靈魂與生活作息慢慢靠近。不急著看完一個人，讓每次互動都成為更懂彼此的一步。</p>
          <div className={styles.heroActions}><a className={styles.primaryButton} href="/sign-up">開始探索 <span aria-hidden="true">↗</span></a><a className={styles.textLink} href="#features">認識 MIRA <span aria-hidden="true">↓</span></a></div>
          <a className={styles.demoLink} href="/demo">免註冊，搶先體驗介面 <span aria-hidden="true">↗</span></a>
          <p className={styles.availability}>為年滿 18 歲的成年人設計 · 探索需登入並符合啟用資格</p>
        </div>
        <HomeResonanceCard />
      </section>

      <LandingDemoRoom />

      <section id="features" className={styles.features} aria-labelledby="features-title">
        <div className={styles.sectionIntro}><p className={styles.eyebrow}>A more thoughtful way to meet</p><h2 id="features-title">讓相遇，比滑過更有意義。</h2><p>把注意力留給真實的交流，從一點共鳴開始認識彼此。</p></div>
        <div className={styles.featureGrid}>
          <article className={styles.featureCard}><div className={styles.featureIcon} aria-hidden="true">⌕</div><p className={styles.cardEyebrow}>01 · MEET WITH INTENTION</p><h3>拒絕盲目滑卡</h3><p>不靠快速滑過做決定。探索符合資格的會員，自主表達有興趣或略過，讓每次選擇更有心意。</p></article>
          <article className={styles.featureCard}><div className={styles.featureIcon} aria-hidden="true">◇</div><p className={styles.cardEyebrow}>02 · REVEAL IN RHYTHM</p><h3>4 塊拼圖漸進解鎖</h3><p>從興趣、作息到深度自介與頭像，依互動逐步開啟新的認識，不必一次揭露所有自己。</p></article>
          <article className={styles.featureCard}><div className={styles.featureIcon} aria-hidden="true">✧</div><p className={styles.cardEyebrow}>03 · FIND YOUR RESONANCE</p><h3>專屬共鳴聊天室</h3><p>配對後進入共鳴房間，透過雙方參與的階段互動，讓交流自然往前。聊天室功能依服務實際開放為準。</p></article>
        </div>
      </section>

      <section id="unlock" className={styles.stepsSection} aria-labelledby="steps-title">
        <div className={styles.sectionIntro}><p className={styles.eyebrow}>HOW IT WORKS</p><h2 id="steps-title">三個步驟，靠近一點點。</h2><p>自在開始，真誠互動，慢慢看見彼此更多面向。</p></div>
        <ol className={styles.steps}>
          <li className={styles.stepCard}><span className={styles.stepNumber}>01</span><p className={styles.stepLabel}>從真實開始</p><h3>建立真實檔案</h3><p>分享興趣與生活節奏，呈現真實的自己。</p></li>
          <li className={styles.stepCard}><span className={styles.stepNumber}>02</span><p className={styles.stepLabel}>發現合拍頻率</p><h3>匹配合拍對象</h3><p>在探索中表達心意，雙方都感興趣即建立配對。</p></li>
          <li className={styles.stepCard}><span className={styles.stepNumber}>03</span><p className={styles.stepLabel}>讓了解持續發生</p><h3>互動解鎖拼圖</h3><p>逐步認識彼此，讓共鳴隨著互動一片片成形。</p></li>
        </ol>
      </section>

      <section id="safety" className={styles.safetySection} aria-labelledby="safety-title">
        <div className={styles.safetyCopy}><p className={styles.eyebrow}>SAFETY & TRUST</p><h2 id="safety-title">安心認識，<br />讓信任慢慢建立。</h2><p>相遇值得期待，也值得被好好守護。我們以成年會員為服務對象，並以漸進揭露與帳號存取政策支持更安心的交流。</p><a className={styles.textLink} href="/privacy">了解隱私權政策 <span aria-hidden="true">↗</span></a></div>
        <div className={styles.safetyList}>
          <article><span aria-hidden="true">18+</span><div><h3>成年會員服務</h3><p>服務僅面向年滿 18 歲的成年人。正式探索要求有效成年驗證與帳號啟用；驗證流程仍在建置中。</p></div></article>
          <article><span aria-hidden="true">◇</span><div><h3>依互動逐步揭露</h3><p>共鳴房間依階段解鎖資料；頭像使用受存取政策保護的儲存空間。</p></div></article>
          <article><span aria-hidden="true">⌁</span><div><h3>尊重與安全交流</h3><p>請尊重彼此界線並避免分享敏感資訊。檢舉與反騷擾處理流程將於正式服務公告；目前尚未提供站內檢舉功能。</p></div></article>
        </div>
      </section>

      <section id="faq" className={styles.faqSection} aria-labelledby="faq-title"><div className={styles.sectionIntro}><p className={styles.eyebrow}>GOOD TO KNOW</p><h2 id="faq-title">常見問題</h2></div><div className={styles.faqList}>{faqs.map(([question, answer]) => <details className={styles.faqItem} key={question}><summary>{question}<span aria-hidden="true">＋</span></summary><p>{answer}</p></details>)}</div></section>

      <section className={styles.closing} aria-labelledby="closing-title"><p className={styles.eyebrow}>MIRA｜覓然</p><h2 id="closing-title">讓相遇，回到剛好的步調。</h2><p>從一次真誠探索，開始認識下一個可能。</p><a className={styles.primaryButton} href="/sign-up">開始探索 <span aria-hidden="true">↗</span></a><a className={styles.closingDemoLink} href="/demo">免註冊，搶先體驗介面</a><small>僅限年滿 18 歲成年人；探索須符合帳號啟用資格。</small></section>
      <footer className={styles.footer}><div className={styles.footerBrand}><MiraBrandLogo showText={false} size={38} /><span>在茫茫人海，遇見剛好的你。</span></div><nav className={styles.footerLinks} aria-label="頁尾連結"><a href="/terms">服務條款</a><a href="/privacy">隱私權政策</a><a href="#safety">安全指南</a></nav><small>© {new Date().getFullYear()} MIRA｜覓然。僅限年滿 18 歲成年人。</small></footer>
    </main>
  );
}
