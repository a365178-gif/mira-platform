import type { Metadata } from 'next';
import styles from '../legal.module.css';

export const metadata: Metadata = { title: '服務條款｜MIRA 覓然', description: 'MIRA 覓然服務使用說明與會員責任。' };

export default function TermsPage() {
  return <main className={styles.page}><header className={styles.top}><a href="/">MIRA｜覓然</a></header><article className={styles.content}><p className={styles.eyebrow}>TERMS OF SERVICE</p><h1>服務條款</h1><p className={styles.updated}>最後更新：2026 年 12 月 23 日</p><p>本頁為 MIRA｜覓然服務條款摘要，供網站訪客了解服務方向。正式服務條款將於服務正式推出前補充並公告。</p><h2>服務對象</h2><p>MIRA 為年滿 18 歲成年人設計。使用探索功能須登入，並符合有效成年驗證及帳號啟用條件。不得冒用他人身分、騷擾其他會員或利用服務從事違法行為。</p><h2>會員互動</h2><p>請以尊重、誠實的方式建立檔案與互動，並尊重其他人的界線。請勿在公開檔案或對話中分享密碼、金融資訊、住址等敏感個人資料。會員可封鎖或解除配對，並提交安全檢舉。</p><h2>服務狀態</h2><p>探索、雙向配對及共鳴房間依網站所列功能與資格提供。可信任成年驗證流程仍待供應商確認。檢舉處理與停權操作只限部署端授權的管理人員使用；部分功能可能尚未開放。網站文案中的介面圖示僅為示意，不代表真實會員或實際配對紀錄。</p><h2>聯絡與更新</h2><p>正式條款及聯絡管道將於服務上線時公布。條款更新後會在本頁標示最新日期。</p></article></main>;
}
