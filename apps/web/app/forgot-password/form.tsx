'use client';

import { useState, type FormEvent } from 'react';
import { createSupabaseBrowserClient } from '../../lib/supabase/client';
import styles from '../members/member.module.css';

export function ForgotPasswordForm({ configured }: { configured: boolean }) {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    const supabase = createSupabaseBrowserClient();
    if (!supabase) { setError('Supabase 尚未設定，重設請求沒有送出。'); return; }
    setBusy(true);
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    });
    setBusy(false);
    if (resetError) { setError('目前無法寄送重設信，請稍後再試。'); return; }
    setSent(true);
  }

  return <form className={styles.card} onSubmit={submit}>
    {!configured ? <p className={styles.notice} role="status"><strong>尚未連接正式服務</strong><br />目前沒有 Supabase 專案設定，重設功能停用中。</p> : null}
    <div className={styles.field}><label className={styles.label} htmlFor="reset-email">電子郵件</label><input autoComplete="email" className={styles.input} disabled={!configured || busy || sent} id="reset-email" onChange={(event) => setEmail(event.target.value)} required type="email" value={email} /></div>
    {error ? <p className={styles.feedback} role="alert">{error}</p> : null}
    {sent ? <p className={styles.success} role="status">若此電子郵件已註冊，重設連結將寄至信箱。請檢查收件匣與垃圾郵件匣。</p> : null}
    <button className={styles.submit} disabled={!configured || busy || sent} type="submit">{busy ? '正在寄送…' : '寄送重設連結'}</button>
  </form>;
}
