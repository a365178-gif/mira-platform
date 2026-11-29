import type { MatchRoomState } from './MatchRoom';

export const matchRoomTestData = {
  self: {
    displayName: '林沐安（測試）',
    interests: '底片攝影・散步探店・爵士樂',
    routine: '平日早起工作，晚上留給閱讀；週末睡晚一點，再去巷口買咖啡。',
    deepBio: '喜歡把日常的小發現記下來，也珍惜能自在分享、彼此尊重步調的關係。',
    expectations: '坦誠溝通、保有空間、一起累積生活裡的小默契。',
    avatar: '自己：測試頭像占位圖（短髮、暖色背景）',
  },
  partner: {
    displayName: '陳以棠（測試）',
    interests: '獨立書店・手沖咖啡・城市夜景',
    routine: '夜貓子，午後開始工作；打烊後沿著安靜的街道散步回家。',
    deepBio: '在書店工作，喜歡從一本書開啟新的對話。慢熱但真誠，期待不必急著定義的相處。',
    expectations: '願意傾聽、尊重界線，保留各自喜歡的生活節奏。',
    avatar: '對方：測試頭像占位圖（長髮、夜色書店背景）',
  },
  stage1: {
    question: '理想的週末，你會選擇哪種節奏？',
    optionA: '在家慢慢醒來，留時間給喜歡的日常。',
    optionB: '走去沒去過的地方，讓好奇帶路。',
    supplementLabel: '補充一點想法（測試用）',
    self: { choice: 'a' as const, supplement: '我喜歡留白，但也享受偶爾說走就走。' },
    partner: { choice: 'b' as const, supplement: '出門散步時常會發現意外喜歡的小店。' },
  },
  stage2: {
    question: '分享一段最近讓你感到放鬆的日常。',
    self: { answer: '下班後把手機調成靜音，沿著河岸走一小圈再回家。' },
    partner: { answer: '打烊後泡杯熱茶，在書店窗邊讀幾頁今天剛上架的新書。' },
  },
  dates: {
    self: ['散步逛街區', '咖啡店聊天', '逛書店選書'],
    partner: ['散步逛街區', '咖啡店聊天', '看展覽或博物館'],
  },
} as const;

/** Initial local demo snapshot: both early stages revealed, third stage ready, 3/4 unlocked. */
export function createInitialTestRoomState(): MatchRoomState {
  return {
    matchId: 'local-mira-home-room',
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
        { userId: 'mira-demo-self', answer: matchRoomTestData.stage1.self },
        { userId: 'mira-demo-partner', answer: matchRoomTestData.stage1.partner },
      ],
    },
    stage2: {
      myAnswer: matchRoomTestData.stage2.self,
      partnerSubmitted: true,
      revealedAnswers: [
        { userId: 'mira-demo-self', answer: matchRoomTestData.stage2.self },
        { userId: 'mira-demo-partner', answer: matchRoomTestData.stage2.partner },
      ],
    },
    myDateChoices: [...matchRoomTestData.dates.self],
    partnerDateSubmitted: false,
    dateConsensus: [],
    opponent: {
      id: 'mira-demo-partner',
      displayName: matchRoomTestData.partner.displayName,
      city: '台南（示範資料）',
      interests: matchRoomTestData.partner.interests.split('・'),
      routine: matchRoomTestData.partner.routine,
      deepBio: matchRoomTestData.partner.deepBio,
      relationshipExpectations: matchRoomTestData.partner.expectations,
      avatarPath: null,
    },
    messages: [],
  };
}

/** Clearly empty stage-one snapshot used by the explicit reset control. */
export function createResetTestRoomState(matchId = 'local-mira-home-room'): MatchRoomState {
  const initial = createInitialTestRoomState();
  return {
    ...initial,
    matchId,
    currentStage: 1,
    unlockedPuzzles: 0,
    stage1: { myAnswer: null, partnerSubmitted: false, revealedAnswers: null },
    stage2: { myAnswer: null, partnerSubmitted: false, revealedAnswers: null },
    myDateChoices: null,
    partnerDateSubmitted: false,
    dateConsensus: [],
    messages: [],
  };
}

/** Backwards-compatible name used by the landing page demo. */
export const createFilledTestRoomState = createInitialTestRoomState;
