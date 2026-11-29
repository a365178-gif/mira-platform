import { afterEach, describe, expect, it, vi } from 'vitest';
import { isLocalMiraTestMode } from '../apps/web/lib/supabase/test-mode';

afterEach(() => vi.unstubAllEnvs());

function configure({ nodeEnv, mode, url }: { nodeEnv: string; mode: string; url: string }) {
  vi.stubEnv('NODE_ENV', nodeEnv);
  vi.stubEnv('MIRA_TEST_MODE', mode);
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', url);
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'local-test-key');
}

describe('local MIRA test mode guard', () => {
  it('enables only in development against loopback Supabase', () => {
    configure({ nodeEnv: 'development', mode: 'true', url: 'http://127.0.0.1:54321' });
    expect(isLocalMiraTestMode()).toBe(true);
  });

  it('rejects production even when the server flag and URL match', () => {
    configure({ nodeEnv: 'production', mode: 'true', url: 'http://localhost:54321' });
    expect(isLocalMiraTestMode()).toBe(false);
  });

  it('rejects hosted Supabase projects in development', () => {
    configure({ nodeEnv: 'development', mode: 'true', url: 'https://example.supabase.co' });
    expect(isLocalMiraTestMode()).toBe(false);
  });

  it('rejects missing or false server-only flag', () => {
    configure({ nodeEnv: 'development', mode: 'false', url: 'http://localhost:54321' });
    expect(isLocalMiraTestMode()).toBe(false);
  });
});
