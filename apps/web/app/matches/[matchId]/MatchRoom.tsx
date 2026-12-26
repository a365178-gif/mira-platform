'use client';

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { SafetyActions } from '../../components/SafetyActions';
import { MiraBrandLogo } from '../../components/MiraBrandLogo';
import { createSupabaseBrowserClient } from '../../../lib/supabase/client';
import { requestDemoReset } from '../../../lib/demo-reset';
import { createInitialTestRoomState, createResetTestRoomState, matchRoomTestData } from './match-room-test-data';
import styles from './match-room.module.css';

type Answer = { choice?: 'a' | 'b'; supplement?: string; answer?: string };
type RevealedAnswer = { userId: string; answer: Answer };
type StageAnswers = { myAnswer: Answer | null; partnerSubmitted: boolean; revealedAnswers: RevealedAnswer[] | null };
type Prompt = { question: string; optionA?: string | null; optionB?: string | null; supplementLabel?: string | null };
type Opponent = {
  id: string;
  displayName: string | null;
  city: string | null;
  interests: string[] | null;
  routine: string | null;
  deepBio: string | null;
  relationshipExpectations: string | null;
  avatarPath: string | null;
};
type Message = { id: string; userId: string; body: string; createdAt: string };

export type MatchRoomState = {
  matchId: string;
  currentStage: 1 | 2 | 3;
  unlockedPuzzles: number;
  stage1Prompt: Prompt;
  stage2Prompt: { question: string };
  stage1: StageAnswers;
  stage2: StageAnswers;
  myDateChoices: string[] | null;
  partnerDateSubmitted: boolean;
  dateConsensus: string[];
  opponent: Opponent;
  messages: Message[];
};

const microDates = [
  '散步逛街區', '咖啡店聊天', '逛書店選書', '河濱騎腳踏車',
  '夜市分食小吃', '看展覽或博物館', '公園野餐', '一起做甜點',
];
const testPartnerDates: string[] = [...matchRoomTestData.dates.partner];

export function MatchRoom({ initial, userId, allowPartnerSimulation = false, embedded = false, initialTestContent = false }: { initial: MatchRoomState; userId: string; allowPartnerSimulation?: boolean; embedded?: boolean; initialTestContent?: boolean }) {
  const [state, setState] = useState(() => initialTestContent ? createInitialTestRoomState() : initial);
  const [choice, setChoice] = useState<'a' | 'b' | ''>('');
  const [supplement, setSupplement] = useState('');
  const [dailyAnswer, setDailyAnswer] = useState('');
  const [selectedDates, setSelectedDates] = useState<string[]>([]);
  const [messageDraft, setMessageDraft] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [simulationActive, setSimulationActive] = useState(initialTestContent);
  const [testContentActive, setTestContentActive] = useState(initialTestContent);
  const stateRevisionRef = useRef(0);
  const messageList = useRef<HTMLDivElement>(null);
  const followMessages = useRef(true);
  const latest = state.messages.at(-1);
  useEffect(() => {
    const list = messageList.current;
    if (list && (followMessages.current || latest?.userId === userId)) {
      list.scrollTop = list.scrollHeight;
    }
  }, [latest?.id, latest?.userId, userId]);

  useEffect(() => {
    if (simulationActive) return;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    let active = true;
    const syncLatest = async () => {
      const requestRevision = stateRevisionRef.current;
      const { data, error: stateError } = await supabase.rpc('get_match_room_state', { p_match_id: state.matchId });
      if (active && requestRevision === stateRevisionRef.current && !stateError && data) setState(data as unknown as MatchRoomState);
    };
    const channel = supabase.channel(`match-room-${state.matchId}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'match_stage_answers',
        filter: `match_id=eq.${state.matchId}`,
      }, () => { void syncLatest(); })
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'match_stage_progress',
        filter: `match_id=eq.${state.matchId}`,
      }, () => { void syncLatest(); })
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'match_micro_date_choices',
        filter: `match_id=eq.${state.matchId}`,
      }, () => { void syncLatest(); })
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'match_room_messages',
        filter: `match_id=eq.${state.matchId}`,
      }, () => { void syncLatest(); })
      .subscribe();
    return () => { active = false; void supabase.removeChannel(channel); };
  }, [simulationActive, state.matchId]);

  useEffect(() => {
    let active = true;
    setAvatarUrl('');
    if (testContentActive || !state.opponent.avatarPath || state.unlockedPuzzles < 4) return () => { active = false; };
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return () => { active = false; };
    supabase.storage.from('member-avatars').createSignedUrl(state.opponent.avatarPath, 300)
      .then(({ data }) => { if (active) setAvatarUrl(data?.signedUrl ?? ''); });
    return () => { active = false; };
  }, [state.opponent.avatarPath, state.unlockedPuzzles, testContentActive]);

  async function refreshRoom(message: string) {
    setNotice(message);
    const supabase = createSupabaseBrowserClient();
    if (!supabase || simulationActive) return;
    const requestRevision = stateRevisionRef.current;
    const { data, error: stateError } = await supabase.rpc('get_match_room_state', { p_match_id: state.matchId });
    if (requestRevision !== stateRevisionRef.current) return;
    if (stateError || !data) {
      setError('已送出，但房間狀態同步稍有延遲。請稍後再試。');
      return;
    }
    setState(data as unknown as MatchRoomState);
  }

  function simulatePartner(stage: 1 | 2 | 3) {
    if (!allowPartnerSimulation) return;
    stateRevisionRef.current += 1;
    setSimulationActive(true);
    setError('');
    setNotice('測試模擬模式已啟用；後續互動只更新此畫面，不會寫入資料庫。');
    setState((current) => {
      if (stage === 1) {
        const partnerAnswer: Answer = matchRoomTestData.stage1.partner;
        const bothSubmitted = Boolean(current.stage1.myAnswer);
        return {
          ...current,
          currentStage: bothSubmitted ? 2 : 1,
          unlockedPuzzles: bothSubmitted ? 2 : current.unlockedPuzzles,
          stage1: { ...current.stage1, partnerSubmitted: true, revealedAnswers: bothSubmitted ? [
            { userId, answer: current.stage1.myAnswer! }, { userId: current.opponent.id, answer: partnerAnswer },
          ] : null },
        };
      }
      if (stage === 2) {
        const partnerAnswer: Answer = matchRoomTestData.stage2.partner;
        const bothSubmitted = Boolean(current.stage2.myAnswer);
        return {
          ...current,
          currentStage: bothSubmitted ? 3 : 2,
          unlockedPuzzles: bothSubmitted ? 3 : current.unlockedPuzzles,
          stage2: { ...current.stage2, partnerSubmitted: true, revealedAnswers: bothSubmitted ? [
            { userId, answer: current.stage2.myAnswer! }, { userId: current.opponent.id, answer: partnerAnswer },
          ] : null },
        };
      }
      const bothSubmitted = Boolean(current.myDateChoices);
      return {
        ...current,
        unlockedPuzzles: bothSubmitted ? 4 : current.unlockedPuzzles,
        partnerDateSubmitted: true,
        dateConsensus: bothSubmitted ? current.myDateChoices!.filter((item) => testPartnerDates.includes(item)) : current.dateConsensus,
      };
    });
  }

  function fillTestContent() {
    if (!allowPartnerSimulation) return;
    stateRevisionRef.current += 1;
    setSimulationActive(true);
    setTestContentActive(true);
    setChoice(matchRoomTestData.stage1.self.choice);
    setSupplement(matchRoomTestData.stage1.self.supplement);
    setDailyAnswer(matchRoomTestData.stage2.self.answer);
    setSelectedDates([...matchRoomTestData.dates.self]);
    setError('');
    setNotice('已填入雙方測試檔案與前兩階答案；目前為 3/4，按「模擬對方完成此階段」可完成行程共識。');
    setState((current) => ({
      ...current,
      currentStage: 3,
      unlockedPuzzles: 3,
      stage1Prompt: {
        question: matchRoomTestData.stage1.question,
        optionA: matchRoomTestData.stage1.optionA,
        optionB: matchRoomTestData.stage1.optionB,
        supplementLabel: matchRoomTestData.stage1.supplementLabel,
      },
      stage2Prompt: { question: matchRoomTestData.stage2.question },
      stage1: {
        myAnswer: matchRoomTestData.stage1.self,
        partnerSubmitted: true,
        revealedAnswers: [
          { userId, answer: matchRoomTestData.stage1.self },
          { userId: current.opponent.id, answer: matchRoomTestData.stage1.partner },
        ],
      },
      stage2: {
        myAnswer: matchRoomTestData.stage2.self,
        partnerSubmitted: true,
        revealedAnswers: [
          { userId, answer: matchRoomTestData.stage2.self },
          { userId: current.opponent.id, answer: matchRoomTestData.stage2.partner },
        ],
      },
      myDateChoices: [...matchRoomTestData.dates.self],
      partnerDateSubmitted: false,
      dateConsensus: [],
    }));
  }

  function unlockAllTestPuzzles() {
    if (!allowPartnerSimulation) return;
    stateRevisionRef.current += 1;
    fillTestContent();
    setState((current) => ({
      ...current,
      currentStage: 3,
      unlockedPuzzles: 4,
      stage1Prompt: {
        question: matchRoomTestData.stage1.question,
        optionA: matchRoomTestData.stage1.optionA,
        optionB: matchRoomTestData.stage1.optionB,
        supplementLabel: matchRoomTestData.stage1.supplementLabel,
      },
      stage2Prompt: { question: matchRoomTestData.stage2.question },
      stage1: { myAnswer: matchRoomTestData.stage1.self, partnerSubmitted: true, revealedAnswers: [
        { userId, answer: matchRoomTestData.stage1.self },
        { userId: current.opponent.id, answer: matchRoomTestData.stage1.partner },
      ] },
      stage2: { myAnswer: matchRoomTestData.stage2.self, partnerSubmitted: true, revealedAnswers: [
        { userId, answer: matchRoomTestData.stage2.self },
        { userId: current.opponent.id, answer: matchRoomTestData.stage2.partner },
      ] },
      myDateChoices: [...matchRoomTestData.dates.self],
      partnerDateSubmitted: true,
      dateConsensus: matchRoomTestData.dates.self.filter((date) => testPartnerDates.includes(date)),
      messages: [{
        id: 'local-test-welcome',
        userId: current.opponent.id,
        body: '模擬對方：這幾個行程我也都很喜歡，找一天一起去吧！',
        createdAt: new Date().toISOString(),
      }],
    }));
    setNotice('已在本機畫面解鎖全部拼圖；測試資料不會寫入資料庫。');
  }

  const resetTestState = useCallback(() => {
    if (!allowPartnerSimulation) return;
    stateRevisionRef.current += 1;
    setSimulationActive(true);
    setTestContentActive(true);
    setState(createResetTestRoomState(state.matchId));
    setChoice('');
    setSupplement('');
    setDailyAnswer('');
    setSelectedDates([]);
    setMessageDraft('');
    setAvatarUrl('');
    setBusy(false);
    setError('');
    setNotice('全部測試狀態已回到初始畫面：0/4，等待第一階作答。');
  }, [allowPartnerSimulation, state.matchId]);

  function replayTestStage(stage: 1 | 2 | 3) {
    if (!allowPartnerSimulation) return;
    stateRevisionRef.current += 1;
    setSimulationActive(true);
    setTestContentActive(true);
    setError('');
    if (stage === 1) {
      setChoice('');
      setSupplement('');
      setDailyAnswer('');
      setSelectedDates([]);
      setState((current) => ({
        ...current,
        currentStage: 1,
        unlockedPuzzles: 0,
        stage1: { myAnswer: null, partnerSubmitted: false, revealedAnswers: null },
        stage2: { myAnswer: null, partnerSubmitted: false, revealedAnswers: null },
        myDateChoices: null,
        partnerDateSubmitted: false,
        dateConsensus: [],
        messages: [],
      }));
    } else if (stage === 2) {
      setDailyAnswer('');
      setSelectedDates([]);
      setState((current) => ({ ...current, currentStage: 2, unlockedPuzzles: 2,
        stage2: { myAnswer: null, partnerSubmitted: false, revealedAnswers: null },
        myDateChoices: null, partnerDateSubmitted: false, dateConsensus: [], messages: [],
      }));
    } else {
      setSelectedDates([]);
      setState((current) => ({ ...current, currentStage: 3, unlockedPuzzles: 3,
        myDateChoices: null, partnerDateSubmitted: false, dateConsensus: [], messages: [],
      }));
    }
    setNotice(`已重開第 ${stage} 階，可再次作答並模擬對方完成。`);
  }

  async function submitStageAnswer(event: FormEvent<HTMLFormElement>, stage: 1 | 2) {
    event.preventDefault();
    setError('');
    const answer: Answer = stage === 1
      ? { choice: choice || undefined, supplement: supplement.trim() }
      : { answer: dailyAnswer.trim() };
    if (stage === 1 && !choice) { setError('請先選擇一個答案。'); return; }
    if (stage === 2 && !dailyAnswer.trim()) { setError('請先寫下一段日常碎片。'); return; }
    setBusy(true);
    if (simulationActive) {
      setState((current) => {
        if (stage === 1) {
          const bothSubmitted = current.stage1.partnerSubmitted;
          return { ...current, currentStage: bothSubmitted ? 2 : 1, unlockedPuzzles: bothSubmitted ? 2 : current.unlockedPuzzles, stage1: { ...current.stage1, myAnswer: answer, revealedAnswers: bothSubmitted ? [
            { userId, answer }, { userId: current.opponent.id, answer: matchRoomTestData.stage1.partner },
          ] : null } };
        }
        const bothSubmitted = current.stage2.partnerSubmitted;
        return { ...current, currentStage: bothSubmitted ? 3 : 2, unlockedPuzzles: bothSubmitted ? 3 : current.unlockedPuzzles, stage2: { ...current.stage2, myAnswer: answer, revealedAnswers: bothSubmitted ? [
          { userId, answer }, { userId: current.opponent.id, answer: matchRoomTestData.stage2.partner },
        ] : null } };
      });
      setBusy(false);
      setNotice('你的內容已在測試畫面送出。');
      return;
    }
    const supabase = createSupabaseBrowserClient();
    if (!supabase) { setBusy(false); setError('目前無法連接共鳴房間。'); return; }
    const requestRevision = stateRevisionRef.current;
    const { error: submitError } = await supabase.rpc('submit_match_stage_answer', { p_match_id: state.matchId, p_answer: answer });
    if (requestRevision !== stateRevisionRef.current) return;
    setBusy(false);
    if (submitError) { setError('答案未能鎖定，請確認房間仍有效後再試。'); return; }
    setState((current) => stage === 1
      ? { ...current, stage1: { ...current.stage1, myAnswer: answer } }
      : { ...current, stage2: { ...current.stage2, myAnswer: answer } });
    await refreshRoom('答案已鎖定；待雙方都送出後揭曉。');
  }

  async function submitDates(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    if (selectedDates.length !== 3) { setError('請選擇 3 個想去的行程。'); return; }
    setBusy(true);
    if (simulationActive) {
      setState((current) => ({ ...current, myDateChoices: selectedDates, unlockedPuzzles: current.partnerDateSubmitted ? 4 : current.unlockedPuzzles, dateConsensus: current.partnerDateSubmitted
        ? selectedDates.filter((item) => ['散步逛街區', '咖啡店聊天', '看展覽或博物館'].includes(item))
        : current.dateConsensus }));
      setBusy(false);
      setNotice('你的行程已在測試畫面鎖定。');
      return;
    }
    const supabase = createSupabaseBrowserClient();
    if (!supabase) { setBusy(false); setError('目前無法連接共鳴房間。'); return; }
    const requestRevision = stateRevisionRef.current;
    const { error: submitError } = await supabase.rpc('submit_micro_date_choices', {
      p_match_id: state.matchId,
      p_choices: selectedDates,
    });
    if (requestRevision !== stateRevisionRef.current) return;
    setBusy(false);
    if (submitError) { setError('行程選擇未能鎖定，請稍後再試。'); return; }
    setState((current) => ({ ...current, myDateChoices: selectedDates }));
    await refreshRoom('你的 3 個行程已鎖定；等對方完成後會揭曉共識。');
  }

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = messageDraft.trim();
    if (!body) return;
    setError('');
    setBusy(true);
    if (simulationActive) {
      setState((current) => ({ ...current, messages: [...current.messages, { id: `local-${Date.now()}`, userId, body, createdAt: new Date().toISOString() }] }));
      setMessageDraft('');
      setBusy(false);
      return;
    }
    const supabase = createSupabaseBrowserClient();
    if (!supabase) { setBusy(false); setError('目前無法連接共鳴房間。'); return; }
    const requestRevision = stateRevisionRef.current;
    const { error: sendError } = await supabase.from('match_room_messages').insert({
      match_id: state.matchId,
      user_id: userId,
      body,
    });
    if (requestRevision !== stateRevisionRef.current) return;
    setBusy(false);
    if (sendError) { setError('留言未能送出，請稍後再試。'); return; }
    setMessageDraft('');
    setState((current) => ({ ...current, messages: [...current.messages, { id: `pending-${Date.now()}`, userId, body, createdAt: new Date().toISOString() }] }));
    await refreshRoom('留言已送出。');
  }

  async function consentToAvatarSharing() {
    setError('');
    setBusy(true);
    const supabase = createSupabaseBrowserClient();
    if (!supabase || simulationActive) {
      setBusy(false);
      setError('目前無法送出正式頭像分享同意。');
      return;
    }
    const { error: consentError } = await supabase.rpc('set_match_avatar_share_consent', {
      p_match_id: state.matchId,
      p_consented: true,
    });
    setBusy(false);
    if (consentError) {
      setError('同意狀態未能保存，請稍後再試。');
      return;
    }
    await refreshRoom('已記錄你的頭像分享同意；只有雙方都同意後才會顯示。');
  }

  function toggleDate(date: string) {
    setSelectedDates((current) => current.includes(date)
      ? current.filter((item) => item !== date)
      : current.length < 3 ? [...current, date] : current);
  }

  const stage1Revealed = state.stage1.revealedAnswers;
  const stage2Revealed = state.stage2.revealedAnswers;
  const containsExternalLink = /(?:https?:\/\/|www\.)\S+/i.test(messageDraft);

  const RoomRoot = embedded ? 'section' : 'main';
  return <RoomRoot aria-label={embedded ? '完整共鳴拼圖測試房間' : undefined} className={`${styles.page} ${embedded ? styles.embeddedPage : ''}`}>
    <div className={styles.shell}>
      <header className={styles.header}>
        {embedded
          ? <div><p className={styles.eyebrow}>MIRA｜覓然 · 共鳴解鎖房間</p><h2 className={styles.title}>和 {testContentActive ? matchRoomTestData.partner.displayName : state.opponent.displayName || '這位會員'} 慢慢靠近</h2></div>
          : <div className={styles.headerBrand}>
              <Link href="/" aria-label="返回 MIRA 首頁"><MiraBrandLogo size={38} subtitle="在茫茫人海，遇見剛好的你。" /></Link>
              <div><p className={styles.eyebrow}>MIRA｜覓然 · 共鳴解鎖房間</p><h1 className={styles.title}>和 {testContentActive ? matchRoomTestData.partner.displayName : state.opponent.displayName || '這位會員'} 慢慢靠近</h1></div>
            </div>}
        <nav className={styles.headerActions} aria-label="房間導覽">
          {embedded ? <Link className={styles.backLink} href="/explore">前往正式探索配對</Link> : <>
            <Link className={styles.backLink} href="/">回首頁</Link>
            <Link className={styles.backLink} href="/explore">返回探索</Link>
            {!testContentActive ? <SafetyActions memberId={state.opponent.id} matchId={state.matchId} /> : null}
          </>}
        </nav>
      </header>
      {simulationActive ? <p className={styles.simulationBanner} role="status">測試模擬模式已啟用；對方答案與後續操作只在此畫面呈現，不會寫入資料庫。</p> : null}
      <section className={styles.progressSection} aria-label="共鳴解鎖進度">
        <div className={styles.progressHeader}><div><p className={styles.eyebrow}>共鳴進度</p><h2>拼圖解鎖</h2></div><span className={styles.badge}>{state.unlockedPuzzles}/4 塊</span></div>
        <div className={styles.puzzleGrid}>
          <PuzzlePiece number={1} title="興趣" unlocked={state.unlockedPuzzles >= 2}>
            {state.unlockedPuzzles >= 2 ? testContentActive
              ? <TestPieceContent self={matchRoomTestData.self.interests} partner={matchRoomTestData.partner.interests} />
              : state.opponent.interests?.join('・') || '對方尚未填寫興趣'
              : '完成階段一解鎖'}
          </PuzzlePiece>
          <PuzzlePiece number={2} title="生活作息" unlocked={state.unlockedPuzzles >= 2}>
            {state.unlockedPuzzles >= 2 ? testContentActive
              ? <TestPieceContent self={matchRoomTestData.self.routine} partner={matchRoomTestData.partner.routine} />
              : state.opponent.routine || '對方尚未填寫生活作息'
              : '完成階段一解鎖'}
          </PuzzlePiece>
          <PuzzlePiece number={3} title="深度自介與關係期待" unlocked={state.unlockedPuzzles >= 3}>
            {state.unlockedPuzzles >= 3
              ? testContentActive
                ? <TestPieceContent self={`${matchRoomTestData.self.deepBio} 關係期待：${matchRoomTestData.self.expectations}`} partner={`${matchRoomTestData.partner.deepBio} 關係期待：${matchRoomTestData.partner.expectations}`} />
                : <>{state.opponent.deepBio || '對方尚未填寫自我介紹'}<span className={styles.pieceExtra}>關係期待：{state.opponent.relationshipExpectations || '尚未設定'}</span></>
              : '完成階段二解鎖'}
          </PuzzlePiece>
          <PuzzlePiece number={4} title="清晰頭像" unlocked={state.unlockedPuzzles >= 4}>
            {testContentActive && state.unlockedPuzzles >= 4
              ? <TestPieceContent self={matchRoomTestData.self.avatar} partner={matchRoomTestData.partner.avatar} />
              : state.unlockedPuzzles >= 4 && avatarUrl
              ? <img className={styles.avatar} alt={`${state.opponent.displayName || '配對對象'}的頭像`} src={avatarUrl} />
              : state.unlockedPuzzles >= 4 ? '雙方各自同意後，才會看到彼此已上傳的頭像。' : '完成階段三後，可自行決定是否分享頭像。'}
          </PuzzlePiece>
        </div>
        {!testContentActive && state.unlockedPuzzles >= 4 ? <div className={styles.formActions}>
          <p className={styles.help}>同意可以隨時撤回；頭像只會在雙方都同意時提供給配對對象。</p>
          <button className={styles.primaryButton} disabled={busy} onClick={consentToAvatarSharing} type="button">{busy ? '儲存中…' : '同意分享我的頭像'}</button>
        </div> : null}
        <div className={styles.progressTrack} role="progressbar" aria-valuemin={0} aria-valuemax={4} aria-valuenow={state.unlockedPuzzles} aria-label="已解鎖拼圖數">
          <span style={{ width: `${state.unlockedPuzzles * 25}%` }} />
        </div>
      </section>

      {allowPartnerSimulation ? <section className={styles.testTools} aria-label="本機測試工具">
        <div className={styles.testToolsIntro}><p className={styles.eyebrow}>展示控制列 · 單人測試</p><p>虛構資料僅供目前畫面預覽，不會寫入資料庫。</p></div>
        <div className={styles.testToolButtons}>
          <button className={styles.testSimButton} onClick={fillTestContent} type="button">一鍵填入雙方測試內容</button>
          <button className={styles.testSimButton} onClick={unlockAllTestPuzzles} type="button">一鍵解鎖全部拼圖</button>
          <button className={styles.testResetButton} onClick={() => { resetTestState(); requestDemoReset(); }} type="button">全部重設</button>
        </div>
      </section> : null}

      <section className={styles.stages} aria-label="共鳴互動階段">
        <StageCard number={1} title="靈魂盲盒" subtitle="雙方鎖定答案後，翻牌揭曉並解鎖前兩塊拼圖" badge={stage1Revealed ? '已揭曉' : state.stage1.myAnswer ? '等待對方' : '待作答'} replay={allowPartnerSimulation && Boolean(stage1Revealed)} onReplay={() => replayTestStage(1)} active={state.currentStage === 1}>
          <p className={styles.question}>{state.stage1Prompt.question}</p>
          {stage1Revealed ? <AnswerReveal answers={stage1Revealed} userId={userId} optionA={state.stage1Prompt.optionA} optionB={state.stage1Prompt.optionB} /> : (
            <>
              {state.stage1.myAnswer ? <div className={styles.waitingRow}><p className={styles.status} role="status">{state.stage1.partnerSubmitted ? '對方也已鎖定，正在同步翻牌…' : '答案已鎖定，對方思考中…'}</p>{allowPartnerSimulation && !state.stage1.partnerSubmitted ? <button className={styles.testSimButton} onClick={() => simulatePartner(1)} type="button">模擬對方完成此階段</button> : null}</div>
                : state.stage1.partnerSubmitted ? <p className={styles.status} role="status">對方已鎖定答案，等你送出。</p>
                  : <div className={styles.waitingRow}><p className={styles.status} role="status">對方思考中…</p>{allowPartnerSimulation ? <button className={styles.testSimButton} onClick={() => simulatePartner(1)} type="button">模擬對方完成此階段</button> : null}</div>}
              {!state.stage1.myAnswer && state.currentStage === 1 ? <form className={styles.form} onSubmit={(event) => submitStageAnswer(event, 1)}>
                <fieldset className={styles.options} disabled={busy}>
                  <legend>選擇比較像你的答案</legend>
                  <label><input checked={choice === 'a'} name="stage-one-choice" onChange={() => setChoice('a')} type="radio" value="a" />{state.stage1Prompt.optionA}</label>
                  <label><input checked={choice === 'b'} name="stage-one-choice" onChange={() => setChoice('b')} type="radio" value="b" />{state.stage1Prompt.optionB}</label>
                </fieldset>
                <label className={styles.label} htmlFor="stage-one-supplement">{state.stage1Prompt.supplementLabel || '補充一點想法（選填）'}</label>
                <textarea className={styles.textarea} disabled={busy} id="stage-one-supplement" maxLength={300} onChange={(event) => setSupplement(event.target.value)} value={supplement} />
                <button className={styles.primaryButton} disabled={busy} type="submit">{busy ? '鎖定中…' : '鎖定答案'}</button>
              </form> : null}
            </>
          )}
        </StageCard>

        {state.currentStage >= 2 ? <StageCard number={2} title="日常反差交換" subtitle="雙方送出日常碎片後，解鎖深度自介與關係期待" badge={stage2Revealed ? '已揭曉' : state.stage2.myAnswer ? '等待對方' : '待作答'} replay={allowPartnerSimulation && Boolean(stage2Revealed)} onReplay={() => replayTestStage(2)} active={state.currentStage === 2}>
          <p className={styles.question}>{state.stage2Prompt.question}</p>
          {stage2Revealed ? <AnswerReveal answers={stage2Revealed} userId={userId} /> : (
            <>
              {state.stage2.myAnswer ? <div className={styles.waitingRow}><p className={styles.status} role="status">{state.stage2.partnerSubmitted ? '對方也已送出，正在揭曉…' : '答案已鎖定，對方思考中…'}</p>{allowPartnerSimulation && !state.stage2.partnerSubmitted ? <button className={styles.testSimButton} onClick={() => simulatePartner(2)} type="button">模擬對方完成此階段</button> : null}</div>
                : state.stage2.partnerSubmitted ? <p className={styles.status} role="status">對方已送出內容，等你提交。</p>
                  : <div className={styles.waitingRow}><p className={styles.status} role="status">對方思考中…</p>{allowPartnerSimulation ? <button className={styles.testSimButton} onClick={() => simulatePartner(2)} type="button">模擬對方完成此階段</button> : null}</div>}
              {!state.stage2.myAnswer && state.currentStage === 2 ? <form className={styles.form} onSubmit={(event) => submitStageAnswer(event, 2)}>
                <label className={styles.label} htmlFor="stage-two-answer">你的日常碎片</label>
                <textarea className={styles.textarea} disabled={busy} id="stage-two-answer" maxLength={500} onChange={(event) => setDailyAnswer(event.target.value)} placeholder="寫下你願意分享的一小段日常…" required value={dailyAnswer} />
                <button className={styles.primaryButton} disabled={busy} type="submit">{busy ? '送出中…' : '送出並鎖定'}</button>
              </form> : null}
            </>
          )}
        </StageCard> : null}

        {state.currentStage >= 3 ? <StageCard number={3} title="坦誠相見" subtitle="各選 3 個低壓力行程；雙方完成後只顯示共同選項" badge={state.unlockedPuzzles >= 4 ? '已完成' : state.myDateChoices ? '等待對方' : '待選行程'} replay={allowPartnerSimulation && state.unlockedPuzzles >= 4} onReplay={() => replayTestStage(3)} active={state.unlockedPuzzles < 4}>
          {state.unlockedPuzzles < 4 ? <>
            {state.myDateChoices ? <div className={styles.waitingRow}><p className={styles.status} role="status">{state.partnerDateSubmitted ? '雙方已完成選擇，共同心動行程已揭曉。' : '你的行程已鎖定，等待對方完成選擇…'}</p>{allowPartnerSimulation && !state.partnerDateSubmitted ? <button className={styles.testSimButton} onClick={() => simulatePartner(3)} type="button">模擬對方完成此階段</button> : null}</div> : <div className={styles.waitingRow}><p className={styles.status} role="status">{state.partnerDateSubmitted ? '對方已鎖定 3 個行程，等你完成選擇！' : '請挑選 3 個你想一起嘗試的行程。'}</p>{allowPartnerSimulation && !state.partnerDateSubmitted ? <button className={styles.testSimButton} onClick={() => simulatePartner(3)} type="button">模擬對方完成此階段</button> : null}</div>}
            {!state.myDateChoices ? <form className={styles.form} onSubmit={submitDates}>
              <fieldset className={styles.dateOptions} disabled={busy}>
                <legend>微約會暗中配對卡 · 已選 {selectedDates.length}/3</legend>
                {microDates.map((date) => <label key={date}>
                  <input checked={selectedDates.includes(date)} disabled={!selectedDates.includes(date) && selectedDates.length === 3} onChange={() => toggleDate(date)} type="checkbox" />
                  {date}
                </label>)}
              </fieldset>
              <button className={styles.primaryButton} disabled={busy || selectedDates.length !== 3} type="submit">{busy ? '鎖定中…' : '鎖定我的 3 個選擇'}</button>
            </form> : null}
          </> : <div className={styles.consensus}>
            <h3>共同心動行程</h3>
            {state.dateConsensus.length ? <ul>{state.dateConsensus.map((date) => <li key={date}>{date}</li>)}</ul> : <p>這次沒有重疊選項，也可以一起討論新的行程。</p>}
            <p>四塊拼圖已解鎖，可以開始自由留言。</p>
          </div>}
        </StageCard> : null}
      </section>

      {state.unlockedPuzzles === 4 ? <section className={styles.chat} aria-labelledby="chat-title">
        <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>你們已完成三階共鳴</p><h2 id="chat-title">自由留言</h2></div><span className={styles.badge}>拼圖 4/4</span></div>
        <div className={styles.messages} ref={messageList} role="log" aria-label="留言紀錄" aria-live="polite"
          onScroll={({ currentTarget: list }) => {
            followMessages.current = list.scrollHeight - list.scrollTop - list.clientHeight < 32;
          }}>
          {state.messages.length ? state.messages.map((message) => <article className={`${styles.message} ${message.userId === userId ? styles.ownMessage : ''}`} key={message.id}>
            <p>{message.body}</p><time dateTime={message.createdAt}>{new Date(message.createdAt).toLocaleString('zh-TW', { dateStyle: 'short', timeStyle: 'short' })}</time>
          </article>) : <p className={styles.status}>留下一句問候，開始你們的對話。</p>}
        </div>
        <form className={styles.chatForm} onSubmit={sendMessage}>
          <label className={styles.label} htmlFor="room-message">寫一則留言</label>
          <textarea className={styles.textarea} disabled={busy} id="room-message" maxLength={1000} onChange={(event) => setMessageDraft(event.target.value)} value={messageDraft} />
          {containsExternalLink ? <p className={styles.linkWarning} role="status">傳送連結前請確認對方身分，避免提供驗證碼、帳號密碼或金錢。</p> : null}
          <button className={styles.primaryButton} disabled={busy || !messageDraft.trim()} type="submit">{busy ? '送出中…' : '送出留言'}</button>
        </form>
      </section> : null}

      {error ? <p className={styles.error} role="alert">{error}</p> : null}
      {notice ? <p className={styles.status} role="status">{notice}</p> : null}
    </div>
  </RoomRoot>;
}

function StageCard({ number, title, subtitle, badge, replay = false, onReplay, active, children }: {
  number: number; title: string; subtitle: string; badge: string; replay?: boolean; onReplay?: () => void; active: boolean; children: React.ReactNode;
}) {
  return <article className={`${styles.stageCard} ${active ? styles.activeStage : ''}`}>
    <div className={styles.stageHeading}><span className={styles.stageNumber}>0{number}</span><div className={styles.stageHeadingCopy}><h2>{title}</h2><p>{subtitle}</p></div>{replay && onReplay ? <button className={styles.testSimButton} onClick={onReplay} type="button">重新測試本階段</button> : null}<span className={styles.badge}>{badge}</span></div>
    <div className={styles.stageBody}>{children}</div>
  </article>;
}

function PuzzlePiece({ number, title, unlocked, children }: { number: number; title: string; unlocked: boolean; children: React.ReactNode }) {
  return <article className={`${styles.puzzlePiece} ${unlocked ? styles.unlockedPiece : ''}`} aria-label={`拼圖 ${number}：${title}${unlocked ? '，已解鎖' : '，未解鎖'}`}>
    <span className={styles.pieceNumber}>0{number}</span>
    <h3>{title}</h3>
    <div className={styles.pieceContent}>{children}</div>
  </article>;
}

function TestPieceContent({ self, partner }: { self: string; partner: string }) {
  return <div className={styles.testPair}>
    <div><strong>自己</strong><p>{self}</p></div>
    <div><strong>對方</strong><p>{partner}</p></div>
  </div>;
}

function AnswerReveal({ answers, userId, optionA, optionB }: { answers: RevealedAnswer[]; userId: string; optionA?: string | null; optionB?: string | null }) {
  return <div className={styles.revealGrid} aria-label="雙方答案已揭曉">
    {answers.map((item) => <article className={styles.revealCard} key={item.userId}>
      <h3>{item.userId === userId ? '你的答案' : '對方的答案'}</h3>
      {item.answer.choice ? <p><strong>{item.answer.choice === 'a' ? optionA : optionB}</strong></p> : null}
      {item.answer.supplement ? <p>{item.answer.supplement}</p> : null}
      {item.answer.answer ? <p>{item.answer.answer}</p> : null}
    </article>)}
  </div>;
}
