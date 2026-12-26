import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { createSupabaseBrowserClientMock } = vi.hoisted(() => ({
  createSupabaseBrowserClientMock: vi.fn(),
}));

vi.mock('../apps/web/lib/supabase/client', () => ({
  createSupabaseBrowserClient: createSupabaseBrowserClientMock,
}));

import { LoginForm } from '../apps/web/app/login/LoginForm';
import { SignUpForm } from '../apps/web/app/sign-up/SignUpForm';
import { ForgotPasswordForm } from '../apps/web/app/forgot-password/form';
import { ResetPasswordForm } from '../apps/web/app/reset-password/form';
import { MemberProfileForm, type MemberProfileInitial } from '../apps/web/app/members/MemberProfileForm';

afterEach(cleanup);

const createAuthMock = () => ({
  signInWithPassword: vi.fn(),
  signUp: vi.fn(),
  resetPasswordForEmail: vi.fn(),
  updateUser: vi.fn(),
  signOut: vi.fn(),
});

let auth: ReturnType<typeof createAuthMock>;

beforeEach(() => {
  auth = createAuthMock();
  createSupabaseBrowserClientMock.mockReturnValue({ auth });
});

afterEach(() => vi.clearAllMocks());

describe('MIRA member auth pages without Supabase configuration', () => {
  it('keeps signup data entry disabled and explains that nothing is sent', () => {
    render(<SignUpForm configured={false} />);

    expect(screen.getByRole('status').textContent).toContain('不會送出或保存資料');
    expect(screen.getByRole('button', { name: '建立會員帳號' }).hasAttribute('disabled')).toBe(true);
    expect(screen.getByLabelText('出生年份').hasAttribute('disabled')).toBe(true);
  });

  it('keeps login disabled until a Supabase project is configured', () => {
    render(<LoginForm configured={false} />);

    expect(screen.getByRole('status').textContent).toContain('資料不會送出');
    expect(screen.getByRole('button', { name: '登入 MIRA' }).hasAttribute('disabled')).toBe(true);
  });

  it('submits login credentials and shows a generic error when Auth rejects them', async () => {
    auth.signInWithPassword.mockResolvedValue({ error: { message: 'internal auth detail' } });
    render(<LoginForm configured />);

    fireEvent.change(screen.getByLabelText('電子郵件'), { target: { value: 'member@example.test' } });
    fireEvent.change(screen.getByLabelText('密碼'), { target: { value: 'not-a-real-password' } });
    fireEvent.submit(screen.getByRole('button', { name: '登入 MIRA' }).closest('form')!);

    await waitFor(() => expect(auth.signInWithPassword).toHaveBeenCalledWith({
      email: 'member@example.test',
      password: 'not-a-real-password',
    }));
    expect((await screen.findByRole('alert')).textContent).toContain('登入未完成');
    expect(screen.queryByText(/internal auth detail/)).toBeNull();
  });

  it('registers through Auth with a same-origin confirmation callback and no birth date metadata', async () => {
    auth.signUp.mockResolvedValue({ data: { session: null }, error: null });
    render(<SignUpForm configured localTestMode={false} />);

    fireEvent.change(screen.getByLabelText('暱稱'), { target: { value: '測試會員' } });
    fireEvent.change(screen.getByLabelText('電子郵件'), { target: { value: 'signup@example.test' } });
    fireEvent.change(screen.getByLabelText('密碼'), { target: { value: 'a-temporary-test-password' } });
    fireEvent.change(screen.getByLabelText('出生年份'), { target: { value: '1990' } });
    fireEvent.change(screen.getByLabelText('出生月份'), { target: { value: '06' } });
    fireEvent.change(screen.getByLabelText('出生日期'), { target: { value: '15' } });
    fireEvent.change(screen.getByLabelText('性別'), { target: { value: '暫不透露' } });
    fireEvent.change(screen.getByLabelText('希望認識'), { target: { value: '不限性別' } });
    fireEvent.change(screen.getByLabelText('交友意向'), { target: { value: '認真交往' } });
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.submit(screen.getByRole('button', { name: '建立會員帳號' }).closest('form')!);

    await waitFor(() => expect(auth.signUp).toHaveBeenCalledTimes(1));
    const [credentials] = auth.signUp.mock.calls[0];
    expect(credentials.email).toBe('signup@example.test');
    expect(credentials.options.emailRedirectTo).toContain('/auth/callback?next=/members/me');
    expect(credentials.options.data).toMatchObject({ nickname: '測試會員', gender: '暫不透露' });
    expect(credentials.options.data).not.toHaveProperty('dateOfBirth');
    expect(credentials.options.data).not.toHaveProperty('date_of_birth');
    expect(await screen.findByText(/請至信箱完成確認/)).toBeTruthy();
  });

  it('sends password recovery to the reset callback without disclosing account existence', async () => {
    auth.resetPasswordForEmail.mockResolvedValue({ error: null });
    render(<ForgotPasswordForm configured />);

    fireEvent.change(screen.getByLabelText('電子郵件'), { target: { value: 'member@example.test' } });
    fireEvent.submit(screen.getByRole('button', { name: '寄送重設連結' }).closest('form')!);

    await waitFor(() => expect(auth.resetPasswordForEmail).toHaveBeenCalledWith(
      'member@example.test',
      { redirectTo: `${window.location.origin}/auth/callback?next=/reset-password` },
    ));
    expect((await screen.findByRole('status')).textContent).toContain('若此電子郵件已註冊');
  });

  it('requires matching 12-character passwords before updating Auth', async () => {
    auth.updateUser.mockResolvedValue({ error: null });
    render(<ResetPasswordForm configured />);

    fireEvent.change(screen.getByLabelText('新密碼'), { target: { value: 'a-temporary-test-password' } });
    fireEvent.change(screen.getByLabelText('再次輸入新密碼'), { target: { value: 'different-test-password' } });
    fireEvent.submit(screen.getByRole('button', { name: '更新密碼' }).closest('form')!);
    expect((await screen.findByRole('alert')).textContent).toContain('兩次輸入的密碼不一致');
    expect(auth.updateUser).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText('再次輸入新密碼'), { target: { value: 'a-temporary-test-password' } });
    fireEvent.submit(screen.getByRole('button', { name: '更新密碼' }).closest('form')!);
    await waitFor(() => expect(auth.updateUser).toHaveBeenCalledWith({ password: 'a-temporary-test-password' }));
    expect((await screen.findByRole('status')).textContent).toContain('密碼已更新');
  });

  it('calls Supabase Auth to sign out and does not expose its raw failure details', async () => {
    auth.signOut.mockResolvedValue({ error: { message: 'internal sign-out detail' } });
    const initial: MemberProfileInitial = {
      userId: 'local-test-user',
      email: 'member@example.test',
      nickname: '測試會員',
      bio: '',
      interests: [],
      routine: '',
      gender: '',
      interestedIn: '',
      intention: '',
      avatarPath: null,
      accountStatus: 'draft',
      avatarUrl: null,
      canExplore: false,
      localTestMode: false,
      testModeDiagnostics: null,
    };
    render(<MemberProfileForm initial={initial} />);

    fireEvent.click(screen.getByRole('button', { name: '登出' }));

    await waitFor(() => expect(auth.signOut).toHaveBeenCalledTimes(1));
    expect((await screen.findByRole('alert')).textContent).toContain('登出失敗');
    expect(screen.queryByText(/internal sign-out detail/)).toBeNull();
  });
});
