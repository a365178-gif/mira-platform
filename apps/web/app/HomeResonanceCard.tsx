'use client';

import { useEffect, useState } from 'react';
import { DEMO_RESET_EVENT } from '../lib/demo-reset';
import styles from './home.module.css';

const topics = ['最近讀到哪句喜歡的話？', '你喜歡什麼樣的夜晚？', '理想的週末怎麼過？'];
const replies = [
  '「重要的不是抵達，而是沿途重新看見。」我把它抄在收銀台旁邊了。',
  '店打烊後買杯熱茶，沿著巷子慢慢走。沒有目的地也很好。',
  '睡到自然醒，去市場買點菜，晚上在家看一部老電影。',
  '有客人把看完的書還回來，說那段話陪她度過很難的一週。',
];
const pieces = ['興趣', '生活作息', '深度自介', '頭像'];

export function HomeResonanceCard() {
  const [count, setCount] = useState(0);
  const [messages, setMessages] = useState<string[]>([]);

  useEffect(() => {
    const reset = () => { setCount(0); setMessages([]); };
    window.addEventListener(DEMO_RESET_EVENT, reset);
    return () => window.removeEventListener(DEMO_RESET_EVENT, reset);
  }, []);

  function ask(topic: string) {
    if (count >= 4) return;
    setMessages((current) => [...current, `你：${topic}`, `林希：${replies[count]}`]);
    setCount((current) => current + 1);
  }

  return (
    <div className={styles.heroArt}>
      <div className={styles.roomGlow} aria-hidden="true" />
      <section className={styles.roomCard} aria-label="互動共鳴拼圖展示房間">
        <div className={styles.roomHeader}>
          <div className={styles.demoAvatar} style={{ filter: `blur(${[16, 10, 4, 0, 0][count]}px)` }} aria-hidden="true"><span>希</span></div>
          <div><p className={styles.roomKicker}>示範對象 · 虛構人物</p><h2>林希 <small>夜貓子・獨立書店店員</small></h2></div>
        </div>
        <div className={styles.puzzleProgress}><span>共鳴拼圖</span><strong>{count} / 4</strong></div>
        <div className={styles.puzzleGrid}>
          {pieces.map((piece, index) => <div className={`${styles.puzzleTile} ${index < count ? styles.unlocked : ''}`} key={piece}><span className={styles.tileIcon}>{['♫', '☾', '✧', '◉'][index]}</span><span>{piece}</span><small>{index < count ? '已解鎖' : '等待互動'}</small></div>)}
        </div>
        {messages.length > 0 ? <div className={styles.heroChat} aria-live="polite">{messages.slice(-4).map((message, index) => <p className={message.startsWith('你：') ? styles.chatMine : styles.chatReply} key={`${message}-${index}`}>{message}</p>)}</div> : <p className={styles.roomHint}>選一個話題，開始一段慢慢靠近的對話。</p>}
        {count < 4 ? <div className={styles.icebreakers} aria-label="預設破冰話題">{topics.map((topic) => <button key={topic} type="button" onClick={() => ask(topic)}>{topic}</button>)}</div> : <div className={styles.demoComplete} role="status"><strong>✦ 共鳴達成！已解鎖完整檔案</strong><a href="/sign-up">立即註冊體驗真實配對 ↗</a></div>}
        {count > 0 ? <button className={styles.previewReset} onClick={() => { setCount(0); setMessages([]); }} type="button">重設展示進度</button> : null}
        <p className={styles.previewNote}>本卡為互動展示 · 對話與人物均為虛構，不會儲存</p>
      </section>
      <span className={`${styles.star} ${styles.starOne}`} aria-hidden="true">✦</span><span className={`${styles.star} ${styles.starTwo}`} aria-hidden="true">✧</span>
    </div>
  );
}
