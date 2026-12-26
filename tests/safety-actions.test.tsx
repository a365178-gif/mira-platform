import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

const harness = vi.hoisted(() => ({ client: null as any }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));
vi.mock('../apps/web/lib/supabase/client', () => ({ createSupabaseBrowserClient: () => harness.client }));

import { SafetyActions } from '../apps/web/app/components/SafetyActions';

afterEach(() => { cleanup(); harness.client = null; });

describe('member safety actions', () => {
  it('closes the safety panel with Escape and restores focus', () => {
    render(<SafetyActions memberId="member-b" />);
    const summary = screen.getByText('安全與互動選項');
    fireEvent.click(summary);
    fireEvent.keyDown(screen.getByLabelText('補充說明'), { key: 'Escape' });
    expect(summary.closest('details')?.open).toBe(false);
    expect(document.activeElement).toBe(summary);
  });

  it('submits a report through the server checked RPC', async () => {
    const rpc = vi.fn().mockResolvedValue({ data: 'report-1', error: null });
    harness.client = { rpc };
    render(<SafetyActions memberId="member-b" matchId="match-1" />);
    fireEvent.click(screen.getByText('安全與互動選項'));
    fireEvent.change(screen.getByLabelText('補充說明'), { target: { value: '這是一段超過十個字的安全檢舉說明。' } });
    fireEvent.click(screen.getByRole('button', { name: '送出檢舉' }));
    expect((await screen.findByRole('status')).textContent).toContain('檢舉已送出。');
    expect(rpc).toHaveBeenCalledWith('submit_member_report', {
      p_reported_id: 'member-b',
      p_category: 'harassment',
      p_details: '這是一段超過十個字的安全檢舉說明。',
      p_match_id: 'match-1',
    });
  });

  it('provides block and unmatch actions only when a match id is present', () => {
    render(<SafetyActions memberId="member-b" />);
    fireEvent.click(screen.getByText('安全與互動選項'));
    expect(screen.getByRole('button', { name: '封鎖會員' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: '解除配對' })).toBeNull();
  });
});
