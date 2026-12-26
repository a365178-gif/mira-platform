// @vitest-environment node

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { createSupabaseServerClientMock } = vi.hoisted(() => ({
  createSupabaseServerClientMock: vi.fn(),
}));

vi.mock('../apps/web/lib/supabase/server', () => ({
  createSupabaseServerClient: createSupabaseServerClientMock,
}));

import { GET } from '../apps/web/app/auth/callback/route';

afterEach(() => vi.clearAllMocks());

const createAuthMock = () => ({ exchangeCodeForSession: vi.fn() });
let auth: ReturnType<typeof createAuthMock>;
const request = (url: string) => ({ url }) as never;

beforeEach(() => {
  auth = createAuthMock();
  auth.exchangeCodeForSession.mockResolvedValue({ error: null });
  createSupabaseServerClientMock.mockResolvedValue({ auth });
});

describe('Supabase Auth callback redirects', () => {
  it('accepts a same-origin relative destination after exchanging the code', async () => {
    const response = await GET(request(
      'https://mira.example/auth/callback?code=one-time-code&next=%2Freset-password',
    ));

    expect(auth.exchangeCodeForSession).toHaveBeenCalledWith('one-time-code');
    expect(response.headers.get('location')).toBe('https://mira.example/reset-password');
  });

  it.each([
    'https%3A%2F%2Fevil.example%2Ftakeover',
    '%2F%2Fevil.example%2Ftakeover',
  ])('falls back to the member page for an external or protocol-relative next value: %s', async (next) => {
    const response = await GET(request(
      `https://mira.example/auth/callback?code=one-time-code&next=${next}`,
    ));

    expect(response.headers.get('location')).toBe('https://mira.example/members/me');
  });

  it('returns to login when the code exchange fails', async () => {
    auth.exchangeCodeForSession.mockResolvedValue({ error: { message: 'private auth detail' } });

    const response = await GET(request(
      'https://mira.example/auth/callback?code=expired-code&next=%2Fmembers%2Fme',
    ));

    expect(response.headers.get('location')).toBe('https://mira.example/login?notice=verification');
  });
});
