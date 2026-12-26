import styles from './member.module.css';

export function MemberProfileUnavailable() {
  return (
    <p className={styles.notice} role="alert">
      <strong>會員資料暫時無法讀取</strong>
      <br />請稍後再試。
    </p>
  );
}
