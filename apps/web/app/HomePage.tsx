import { MiraBrandLogo } from './components/MiraBrandLogo';
import styles from './home.module.css';
import { LandingDemoRoom } from './LandingDemoRoom';
import { MiraPrimaryVisual } from './components/MiraPrimaryVisual';
import { HomeResonanceCard } from './HomeResonanceCard';

const faqs = [
  ['使用 MIRA 需要付費嗎？', '目前網站未公布或收取任何費用。註冊與探索服務的實際方案，請以正式上線公告為準。'],
  ['四塊共鳴拼圖如何解鎖？', '配對後依互動階段逐步揭露興趣與作息、深度自介與關係期待，以及頭像。階段答案需雙方提交後才會揭曉；全部解鎖後可在共鳴房間傳送文字訊息。'],
  ['我的個人資料會公開嗎？', '會員資料只依服務流程與權限提供。房間內容依階段解鎖；頭像儲存在受存取政策保護的空間。請勿在自介或訊息中放入敏感個資。'],
  ['MIRA 如何保障安全？', 'MIRA 面向年滿 18 歲的成年人。正式服務須完成有效成年驗證及帳號啟用才可探索；可信任驗證流程仍在建置中，請留意上線公告。'],
];

export const platformFeatures = [
  ['✦', '每日精選推薦', '依會員偏好與探索資格提供每日精選。', '規劃中'],
  ['⌕', '自由探索', '瀏覽符合資格的會員，主動表達有興趣或略過。', '現有功能'],
  ['◇', '興趣配對', '雙方都表達興趣後，才會建立配對。', '現有功能'],
  ['✧', '三階探索', '由初遇、共鳴到相識，逐步揭露彼此的生活與想法。', '現有功能'],
  ['▤', '文字聊天', '完成共鳴房間解鎖後，可與配對對象傳送文字。', '現有功能'],
  ['▧', '照片分享', '配對後分享日常照片，並保有內容揭露選擇。', '規劃中'],
  ['◷', '個人動態', '分享近況，看看彼此生活中的新片段。', '規劃中'],
  ['♧', '好友系統', '管理你想持續聯繫的對象。', '規劃中'],
  ['⌖', '附近的人', '探索附近會員前，將清楚說明位置資料的使用方式。', '規劃中'],
  ['♫', '語音通話', '在雙方同意後，使用語音延續交流。', '規劃中'],
  ['▣', '視訊通話', '在雙方同意後，進行即時視訊交流。', '規劃中'],
  ['☷', '社群聊天室', '依共同興趣加入主題交流空間。', '規劃中'],
  ['♧', '通知系統', '掌握配對、訊息與帳號狀態更新。', '規劃中'],
];

export function HomePage() {
  return (
    <main className={styles.page}>
      <div className={styles.ambient} aria-hidden="true" />
      <header className={styles.header}>
        <a className={styles.brand} href="/" aria-label="MIRA 覓然首頁"><MiraBrandLogo size={42} subtitle="在茫茫人海，遇見剛好的你。" /></a>
        <nav className={styles.nav} aria-label="主要導覽">
          <a href="#features">核心特色</a><a href="/features">完整功能</a><a href="#stages">三階探索</a><a href="#safety">安全守護</a><a href="#faq">常見問題</a>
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

      <section className={styles.primaryBrandSection} aria-label="MIRA 覓然正式品牌主視覺">
        <MiraPrimaryVisual variant="hero" />
      </section>

      <LandingDemoRoom />

      <section className={styles.brandStory} aria-labelledby="brand-story-title"><p className={styles.eyebrow}>MIRA｜覓然 · OUR BELIEF</p><h2 id="brand-story-title">讓每一次相遇，<br />都有剛好的空間。</h2><p>我們相信，認識一個人不必趕著揭開全部。從簡單的初遇開始，在真誠互動中發現共鳴，再自在地走向更深的相識。</p><a className={styles.textLink} href="#stages">看看三階探索如何展開 <span aria-hidden="true">↓</span></a></section>

      <section id="features" className={styles.features} aria-labelledby="features-title">
        <div className={styles.sectionIntro}><p className={styles.eyebrow}>A more thoughtful way to meet</p><h2 id="features-title">讓相遇，比滑過更有意義。</h2><p>把注意力留給真實的交流，從一點共鳴開始認識彼此。</p></div>
        <div className={styles.featureGrid}>
          <article className={styles.featureCard}><div className={styles.featureIcon} aria-hidden="true">⌕</div><p className={styles.cardEyebrow}>01 · MEET WITH INTENTION</p><h3>拒絕盲目滑卡</h3><p>不靠快速滑過做決定。探索符合資格的會員，自主表達有興趣或略過，讓每次選擇更有心意。</p></article>
          <article className={styles.featureCard}><div className={styles.featureIcon} aria-hidden="true">◇</div><p className={styles.cardEyebrow}>02 · REVEAL IN RHYTHM</p><h3>4 塊拼圖漸進解鎖</h3><p>從興趣、作息到深度自介與頭像，依互動逐步開啟新的認識，不必一次揭露所有自己。</p></article>
          <article className={styles.featureCard}><div className={styles.featureIcon} aria-hidden="true">✧</div><p className={styles.cardEyebrow}>03 · FIND YOUR RESONANCE</p><h3>專屬共鳴聊天室</h3><p>配對後進入共鳴房間，透過雙方參與的階段互動，讓交流自然往前。聊天室功能依服務實際開放為準。</p></article>
        </div>
        <div className={styles.featureCatalog} aria-label="平台功能與開發狀態">{platformFeatures.map(([icon, title, description, status]) => <article className={styles.catalogCard} key={title}><span className={styles.catalogIcon} aria-hidden="true">{icon}</span><div><h3>{title}</h3><p>{description}</p></div><span className={status === '現有功能' ? styles.statusLive : styles.statusPlanned}>{status}</span></article>)}</div>
        <p className={styles.statusNote}>目前已提供的功能仍需符合登入、有效成年驗證及帳號啟用資格。標示「規劃中」的項目尚未開放。</p>
      </section>

      <section id="stages" className={styles.stepsSection} aria-labelledby="steps-title">
        <div className={styles.sectionIntro}><p className={styles.eyebrow}>THREE STAGES</p><h2 id="steps-title">從初遇、共鳴，到相識。</h2><p>每一步都由雙方參與，讓了解自然發生。</p></div>
        <ol className={styles.steps}>
          <li className={styles.stepCard}><span className={styles.stepNumber}>01</span><p className={styles.stepLabel}>初遇 · FIRST HELLO</p><h3>從檔案與興趣開始</h3><p>在符合資格的會員中自由探索，雙方有興趣時開啟配對。</p></li>
          <li className={styles.stepCard}><span className={styles.stepNumber}>02</span><p className={styles.stepLabel}>共鳴 · FIND A RHYTHM</p><h3>分享想法與生活節奏</h3><p>一起回答階段問題，雙方提交後才會揭露答案，逐步解鎖四塊共鳴拼圖。</p></li>
          <li className={styles.stepCard}><span className={styles.stepNumber}>03</span><p className={styles.stepLabel}>相識 · GET TO KNOW</p><h3>從共鳴走向交流</h3><p>依階段認識彼此的深度自介與關係期待，解鎖後可在共鳴房間文字交流。</p></li>
        </ol>
      </section>

      <section id="service" className={styles.serviceSection} aria-labelledby="service-title"><div className={styles.sectionIntro}><p className={styles.eyebrow}>MEMBER CARE</p><h2 id="service-title">不只相遇，也照顧長久使用。</h2><p>會員中心已提供個人資料管理；驗證狀態與使用紀錄整合仍在規劃。</p></div><div className={styles.serviceGrid}><article className={styles.serviceCard}><span aria-hidden="true">◉</span><h3>掌握帳號狀態</h3><p>查看與更新會員資料。成年驗證狀態與資料完成度的集中檢視尚在規劃。</p></article><article className={styles.serviceCard}><span aria-hidden="true">⌁</span><h3>管理隱私與資料</h3><p>了解資料如何使用，依現有會員流程管理個人資料與頭像。</p></article><article className={styles.serviceCard}><span aria-hidden="true">▤</span><h3>查看互動與通知</h3><p>互動歷程、使用紀錄查詢和會員通知中心尚未提供。</p><small className={styles.plannedLabel}>規劃中</small></article></div></section>

      <section id="safety" className={styles.safetySection} aria-labelledby="safety-title">
        <div className={styles.safetyCopy}><p className={styles.eyebrow}>SAFETY & TRUST</p><h2 id="safety-title">安心認識，<br />讓信任慢慢建立。</h2><p>相遇值得期待，也值得被好好守護。我們以成年會員為服務對象，並以漸進揭露與帳號存取政策支持更安心的交流。</p><a className={styles.textLink} href="/privacy">了解隱私權政策 <span aria-hidden="true">↗</span></a></div>
        <div className={styles.safetyList}>
          <article><span aria-hidden="true">18+</span><div><h3>成年會員服務</h3><p>服務僅面向年滿 18 歲的成年人。正式探索要求有效成年驗證與帳號啟用；驗證流程仍在建置中。</p></div></article>
          <article><span aria-hidden="true">◇</span><div><h3>依互動逐步揭露</h3><p>共鳴房間依階段解鎖資料；頭像使用受存取政策保護的儲存空間。</p></div></article>
          <article><span aria-hidden="true">⌁</span><div><h3>尊重與安全交流</h3><p>請尊重彼此界線並避免分享敏感資訊。檢舉與反騷擾處理流程將於正式服務公告；目前尚未提供站內檢舉功能。</p></div></article>
        </div>
      </section>

      <section id="support" className={styles.supportSection} aria-labelledby="support-title"><div className={styles.supportCopy}><p className={styles.eyebrow}>HELP & SUPPORT</p><h2 id="support-title">遇到問題，知道下一步怎麼做。</h2><p>客服案件中心、客服信箱與雙向訊息尚未正式設定，暫無可提交案件或追蹤進度的管道。客服上線後將提供問題分類、案件編號、進度查詢與結案回饋。</p><span className={styles.plannedLabel}>客服中心規劃中</span></div><ol className={styles.supportSteps}><li><span>01</span><p><strong>提交問題</strong><br />選擇分類並描述遇到的情況。</p></li><li><span>02</span><p><strong>追蹤案件</strong><br />以案件編號查看處理進度。</p></li><li><span>03</span><p><strong>確認處理結果</strong><br />回覆客服並提供服務意見。</p></li></ol></section>

      <section id="faq" className={styles.faqSection} aria-labelledby="faq-title"><div className={styles.sectionIntro}><p className={styles.eyebrow}>GOOD TO KNOW</p><h2 id="faq-title">常見問題</h2></div><div className={styles.faqList}>{faqs.map(([question, answer]) => <details className={styles.faqItem} key={question}><summary>{question}<span aria-hidden="true">＋</span></summary><p>{answer}</p></details>)}</div></section>

      <section className={styles.closing} aria-labelledby="closing-title"><MiraPrimaryVisual variant="brand" /><p className={styles.eyebrow}>MIRA｜覓然</p><h2 id="closing-title">讓相遇，回到剛好的步調。</h2><p>從一次真誠探索，開始認識下一個可能。</p><a className={styles.primaryButton} href="/sign-up">開始探索 <span aria-hidden="true">↗</span></a><a className={styles.closingDemoLink} href="/demo">免註冊，搶先體驗介面</a><small>僅限年滿 18 歲成年人；探索須符合帳號啟用資格。</small></section>
      <footer className={styles.footer}><div className={styles.footerBrand}><MiraBrandLogo showText={false} size={38} /><span>在茫茫人海，遇見剛好的你。</span></div><nav className={styles.footerLinks} aria-label="頁尾連結"><a href="/terms">服務條款</a><a href="/privacy">隱私權政策</a><a href="#safety">安全指南</a><a href="#support">客服中心規劃中</a></nav><small>© {new Date().getFullYear()} MIRA｜覓然。僅限年滿 18 歲成年人。</small></footer>
    </main>
  );
}
