import { getSupabasePublicConfig } from './config';

/** Test mode is server-only and requires a loopback Supabase project. */
export function isLocalMiraTestMode() {
  if (process.env.NODE_ENV !== 'development' || process.env.MIRA_TEST_MODE !== 'true') return false;
  const config = getSupabasePublicConfig();
  if (!config) return false;
  try {
    const hostname = new URL(config.url).hostname.toLowerCase();
    return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]';
  } catch {
    return false;
  }
}
