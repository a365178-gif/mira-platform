import Link from 'next/link';
import { MatchRoom } from './matches/[matchId]/MatchRoom';
import { createInitialTestRoomState } from './matches/[matchId]/match-room-test-data';
import styles from './landing-demo-room.module.css';

export function LandingDemoRoom() {
  return <section className={styles.section} aria-labelledby="landing-room-title">
    <div className={styles.intro}>
      <p className={styles.eyebrow}>直接體驗 MIRA</p>
      <h2 id="landing-room-title">拼圖解鎖，讓認識一步步發生。</h2>
      <p>首頁已載入虛構測試資料與 3/4 解鎖狀態。你可以模擬對方完成階段、查看完整拼圖，或前往正式探索配對。</p>
      <Link className={styles.exploreCta} href="/explore">前往正式探索配對 <span aria-hidden="true">↗</span></Link>
    </div>
    <MatchRoom
      allowPartnerSimulation
      embedded
      initial={createInitialTestRoomState()}
      initialTestContent
      userId="mira-demo-self"
    />
  </section>;
}
