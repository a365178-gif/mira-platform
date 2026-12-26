import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { MemberProfileUnavailable } from '../apps/web/app/members/MemberProfileUnavailable';

afterEach(cleanup);

describe('member profile loading errors', () => {
  it('shows a safe message without exposing database details', () => {
    render(<MemberProfileUnavailable />);

    expect(screen.getByRole('alert').textContent).toContain('會員資料暫時無法讀取');
    expect(screen.getByRole('alert').textContent).toContain('請稍後再試');
    expect(screen.queryByText(/Supabase|SQLSTATE|RPC|database/i)).toBeNull();
  });
});
