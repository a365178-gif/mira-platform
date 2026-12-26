'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { MiraBrandLogo } from '../components/MiraBrandLogo';
import { demoPeople } from './demo-data';
import { DEMO_RESET_EVENT, requestDemoReset } from '../../lib/demo-reset';
import styles from './demo.module.css';

export function DemoExperience() {
  const [personId, setPersonId] = useState(demoPeople[0].id);
  const [asked, setAsked] = useState<number[]>([]);
  const [chat, setChat] = useState<{ from: 'you' | 'them'; text: string }[]>([]);
  const [draft, setDraft] = useState('');
  const unlocked = asked.length;
  const messages = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const list = messages.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [chat]);

  const person = demoPeople.find(({ id }) => id === personId) ?? demoPeople[0];

  useEffect(() => {
    const reset = () => { setPersonId(demoPeople[0].id); setAsked([]); setChat([]); setDraft(''); };
    window.addEventListener(DEMO_RESET_EVENT, reset);
    return () => window.removeEventListener(DEMO_RESET_EVENT, reset);
  }, []);

  function switchPerson(id: string) {
    if (id === personId) return;
    setPersonId(id); setAsked([]); setChat([]); setDraft('');
  }

  function unlockTopic(index: number) {
    if (asked.includes(index)) return;
    const topic = person.topics[index];
    setAsked((items) => [...items, index]);
    setChat((items) => [...items, { from: 'you', text: topic.question }, { from: 'them', text: topic.answer }]);
  }

  function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setChat((items) => [...items, { from: 'you', text }, { from: 'them', text: person.chatReply }]);
    setDraft('');
  }

  const fragments = [
    { label: '興趣', icon: '♫', content: person.interests.join('・') },
    { label: '生活作息', icon: '☾', content: person.routine },
    { label: '深度自介', icon: '✧', content: person.bio },
    { label: '頭像', icon: '◉', content: '一起聊過幾個話題後，現在可以看見示範頭像。' },
  ];

  return <main className={styles.page}>
    <div className={styles.shell}>
      <div className={styles.banner} role="status"><span>目前為展示體驗模式（資料不會儲存）</span><span aria-hidden="true">｜</span><Link href="/sign-up">立即建立正式帳號 ↗</Link></div>
      <header className={styles.header}><Link href="/" aria-label="返回 MIRA 首頁"><MiraBrandLogo size={40} subtitle="在茫茫人海，遇見剛好的你。" /></Link><Link className={styles.homeLink} href="/">返回首頁</Link></header>
      <section className={styles.intro}><p className={styles.eyebrow}>MIRA｜覓然 · 互動展示</p><h1>一片一片，慢慢認識。</h1><p>選一位示範對象，聊聊下方的話題，看看共鳴拼圖如何逐步解鎖。</p></section>
      <div className={styles.demoControls}><span>展示控制</span><button onClick={requestDemoReset} type="button">全部重設</button></div>
      <section className={styles.people} aria-label="切換示範對象">{demoPeople.map((item) => <button aria-pressed={person.id === item.id} className={`${styles.personTab} ${person.id === item.id ? styles.personTabActive : ''}`} key={item.id} onClick={() => switchPerson(item.id)} type="button"><span className={`${styles.miniAvatar} ${styles[item.color]}`}>{item.name.slice(0, 1)}</span><span>{item.name}<small>{item.tagline}・{item.occupation}</small></span></button>)}</section>
      <div className={styles.roomLayout}>
        <section className={styles.profileCard} aria-label={`${person.name}的示範檔案`}>
          <div className={`${styles.portrait} ${styles[person.color]}`}>
            {unlocked === 4 ? <div className={styles.monogram} role="img" aria-label={person.name + "的示範頭像"}>{person.name.slice(0, 1)}</div> :
              <svg className={styles.constellation} viewBox="0 0 200 160" aria-hidden="true">
                <ellipse cx="100" cy="80" rx="96" ry="34" transform="rotate(-26 100 80)" />
                <ellipse cx="100" cy="80" rx="76" ry="59" transform="rotate(28 100 80)" />
                <path d="M54 80 87 44 138 67 116 116Z" />
                {[[54,80],[87,44],[138,67],[116,116]].map(([x,y], i) =>
                  <path key={x} transform={`translate(${x} ${y})`} fill={i < unlocked ? 'currentColor' : 'var(--mira-card-background)'} d="M0-9 Q1-1 8 0 Q1 1 0 9 Q-1 1-8 0 Q-1-1 0-9Z" />)}
              </svg>}
            <span className={styles.portraitTag}>虛構人物</span></div>
          <p className={styles.profileEyebrow}>目前探索對象</p><h2>{person.name} <small>{person.tagline}</small></h2><p className={styles.occupation}>{person.occupation}</p>
          <div className={styles.progressLine} aria-live="polite"><span>拼圖解鎖進度</span><strong>{unlocked} / 4</strong><div><i style={{ width: `${unlocked * 25}%` }} /></div></div>
          <p className={styles.hint}>完成話題互動，逐步看見更多檔案內容。</p>
        </section>
        <section className={styles.contentCard} aria-label="共鳴拼圖與模擬聊天">
          <p className={styles.sectionLabel}>共鳴拼圖</p>
          <div className={styles.puzzleList}>{fragments.map((fragment, index) => <article className={`${styles.fragment} ${index < unlocked ? styles.fragmentOpen : ''}`} key={fragment.label}><span className={styles.fragmentIcon}>{fragment.icon}</span><div><h3>{fragment.label}<span>{index < unlocked ? '已解鎖' : '尚未解鎖'}</span></h3>{index < unlocked ? <p>{fragment.content}</p> : <p className={styles.lockedCopy}>第 {index + 1} 個話題後揭曉</p>}</div></article>)}</div>
          {unlocked < 4 ? <div className={styles.topicArea}><p className={styles.sectionLabel}>選一個話題開始聊</p><div className={styles.topicButtons}>{person.topics.map((topic, index) => <button disabled={asked.includes(index)} key={topic.question} onClick={() => unlockTopic(index)} type="button">{asked.includes(index) ? '✓ ' : '＋ '}{topic.question}</button>)}</div></div> : <p className={styles.complete} role="status">✦ 共鳴達成！已解鎖完整檔案</p>}
          <div className={styles.chatBox}><p className={styles.sectionLabel}>模擬對話</p><div className={styles.messages} ref={messages} role="log" aria-label="模擬對話紀錄" aria-live="polite">{chat.length === 0 ? <p className={styles.emptyChat}>這裡會顯示你們的示範對話。</p> : chat.map((message, index) => <p className={message.from === 'you' ? styles.mine : styles.theirs} key={index}>{message.text}</p>)}</div><form className={styles.chatForm} onSubmit={sendMessage}><label className={styles.srOnly} htmlFor="demo-message">輸入一段示範訊息</label><input id="demo-message" maxLength={1000} onChange={(event) => setDraft(event.target.value)} placeholder="試著傳一句話…" value={draft} /><button disabled={!draft.trim()} type="submit">傳送</button></form><p className={styles.disclaimer}>訊息只在目前畫面暫存；切換對象或離開頁面後即清除。</p></div>
        </section>
      </div>
      <footer className={styles.footer}><span>所有人物、互動內容與頭像皆為虛構示範資料</span><Link href="/sign-up">開始正式註冊 ↗</Link></footer>
    </div>
  </main>;
}
