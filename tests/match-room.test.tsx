import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

const supabaseHarness = vi.hoisted(() => ({ client: null as any }));

vi.mock('next/link', () => ({ default: ({ children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => <a {...props}>{children}</a> }));
vi.mock('../apps/web/lib/supabase/client', () => ({ createSupabaseBrowserClient: () => supabaseHarness.client }));

import { MatchRoom, type MatchRoomState } from '../apps/web/app/matches/[matchId]/MatchRoom';

afterEach(() => { cleanup(); supabaseHarness.client = null; });

const initial: MatchRoomState = {
  matchId: 'match-1', currentStage: 1, unlockedPuzzles: 0,
  stage1Prompt: { question: '理想的週末節奏？', optionA: '留在家裡', optionB: '出門走走', supplementLabel: '補充' },
  stage2Prompt: { question: '最近的一段日常？' },
  stage1: { myAnswer: null, partnerSubmitted: false, revealedAnswers: null },
  stage2: { myAnswer: null, partnerSubmitted: false, revealedAnswers: null },
  myDateChoices: null, partnerDateSubmitted: false, dateConsensus: [],
  opponent: { id: 'partner-1', displayName: '展示對象', city: '台北', interests: null, routine: null, deepBio: null, relationshipExpectations: null, avatarPath: null },
  messages: [],
};

describe('MatchRoom immediate and local test interactions', () => {
  it('advances all three stages on-screen without persisting simulated partner activity', () => {
    render(<MatchRoom initial={initial} userId="viewer-1" allowPartnerSimulation />);

    fireEvent.click(screen.getAllByRole('button', { name: '模擬對方完成此階段' })[0]);
    fireEvent.click(screen.getByRole('radio', { name: '留在家裡' }));
    fireEvent.click(screen.getByRole('button', { name: '鎖定答案' }));
    expect(screen.getByText('2/4 塊')).toBeTruthy();
    expect(screen.getByRole('heading', { name: '日常反差交換' })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: '模擬對方完成此階段' }));
    fireEvent.change(screen.getByLabelText('你的日常碎片'), { target: { value: '下班後喜歡去河邊散步。' } });
    fireEvent.click(screen.getByRole('button', { name: '送出並鎖定' }));
    expect(screen.getByText('3/4 塊')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: '模擬對方完成此階段' }));
    for (const choice of ['散步逛街區', '咖啡店聊天', '逛書店選書']) {
      fireEvent.click(screen.getByRole('checkbox', { name: choice }));
    }
    fireEvent.click(screen.getByRole('button', { name: '鎖定我的 3 個選擇' }));
    expect(screen.getByText('4/4 塊')).toBeTruthy();
    expect(screen.getByText('測試模擬模式已啟用；對方答案與後續操作只在此畫面呈現，不會寫入資料庫。')).toBeTruthy();
  });

  it('does not render simulated-partner controls outside the enabled test context', () => {
    render(<MatchRoom initial={initial} userId="viewer-1" />);
    expect(screen.queryByRole('button', { name: '模擬對方完成此階段' })).toBeNull();
  });

  it('updates my locked state immediately and re-reads the room after a real submit', async () => {
    const updatedState: MatchRoomState = {
      ...initial,
      stage1: { myAnswer: { choice: 'a', supplement: '' }, partnerSubmitted: false, revealedAnswers: null },
    };
    const rpc = vi.fn(async (name: string) => name === 'submit_match_stage_answer'
      ? { data: { bothSubmitted: false, stage: 1 }, error: null }
      : { data: updatedState, error: null });
    const channel = { on: vi.fn(), subscribe: vi.fn() };
    channel.on.mockReturnValue(channel);
    channel.subscribe.mockReturnValue(channel);
    supabaseHarness.client = { rpc, channel: () => channel, removeChannel: vi.fn() };
    render(<MatchRoom initial={initial} userId="viewer-1" />);

    fireEvent.click(screen.getByRole('radio', { name: '留在家裡' }));
    fireEvent.click(screen.getByRole('button', { name: '鎖定答案' }));
    expect(await screen.findByText('答案已鎖定，對方思考中…')).toBeTruthy();
    expect(rpc).toHaveBeenNthCalledWith(1, 'submit_match_stage_answer', {
      p_match_id: 'match-1', p_answer: { choice: 'a', supplement: '' },
    });
    expect(rpc).toHaveBeenNthCalledWith(2, 'get_match_room_state', { p_match_id: 'match-1' });
  });
});
