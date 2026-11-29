import type { Metadata } from 'next';
import styles from '../legal.module.css';

export const metadata: Metadata = { title: '隱私權政策｜MIRA 覓然', description: '了解 MIRA 覓然如何處理會員資料與保護隱私。' };

export default function PrivacyPage() {
  return <main className={styles.page}><header className={styles.top}><a href="/">MIRA｜覓然</a></header><article className={styles.content}><p className={styles.eyebrow}>PRIVACY</p><h1>隱私權政策</h1><p className={styles.updated}>最後更新：2026 年 11 月 29 日</p><p>本頁說明 MIRA｜覓然網站目前的資料處理方式。完整政策將於服務正式推出前補充並公告。</p><h2>我們處理的資料</h2><p>註冊登入由 Supabase Auth 處理；會員檔案及服務互動資料存於 Supabase。電子郵件保留於 Auth，不複製到公開會員資料。生日只在註冊畫面當下用於年齡計算，不會因此保存或傳送。</p><h2>資料可見範圍</h2><p>個人檔案依服務功能及資料庫存取政策提供。性別與交友偏好屬本人可讀寫資料；頭像存放於受存取政策保護的私人儲存空間。共鳴房間資料依互動階段與雙方提交狀態揭露。</p><h2>資料用途與保存</h2><p>資料用於登入、會員檔案、探索、配對及共鳴房間等已提供功能。尚未登入的本機示範資料只保存在當前分頁 sessionStorage，關閉分頁後即不保留。正式帳號資料依服務所需及適用政策保存。</p><h2>安全與聯絡</h2><p>網站使用資料庫存取政策限制資料讀寫。請勿分享密碼或在個人檔案中提供敏感資訊。資料查詢、更正、刪除及正式聯絡管道將於正式服務政策中公布。</p></article></main>;
}
