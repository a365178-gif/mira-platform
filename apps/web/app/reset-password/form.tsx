'use client';

import { useState, type FormEvent } from 'react';
import { createSupabaseBrowserClient } from '../../lib/supabase/client';
import styles from '../members/member.module.css';

export function ResetPasswordForm({ configured }: { configured: boolean }) {
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    if (password.length < 12) { setError('密碼至少需要 12 個字元。'); return; }
    if (password !== confirmation) { setError('兩次輸入的密碼不一致。'); return; }
    const supabase = createSupabaseBrowserClient();
    if (!supabase) { setError('Supabase 尚未設定，密碼沒有變更。'); return; }
    setBusy(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (updateError) { setError('密碼更新失敗，請重新開啟最新的重設連結。'); return; }
    setSaved(true);
  }

  return <form className={styles.card} onSubmit={submit}>
    {!configured ? <p className={styles.notice} role="status"><strong>尚未連接正式服務</strong><br />目前沒有 Supabase 專案設定，密碼更新停用中。</p> : null}
    <div className={styles.field}><label className={styles.label} htmlFor="new-password">新密碼</label><input autoComplete="new-password" className={styles.input} disabled={!configured || busy || saved} id="new-password" minLength={12} onChange={(event) => setPassword(event.target.value)} required type="password" value={password} /></div>
    <div className={styles.field}><label className={styles.label} htmlFor="confirm-password">再次輸入新密碼</label><input autoComplete="new-password" className={styles.input} disabled={!configured || busy || saved} id="confirm-password" onChange={(event) => setConfirmation(event.target.value)} required type="password" value={confirmation} /></div>
    {error ? <p className={styles.feedback} role="alert">{error}</p> : null}
    {saved ? <p className={styles.success} role="status">密碼已更新。<a href="/members/me">前往會員中心</a></p> : null}
    <button className={styles.submit} disabled={!configured || busy || saved} type="submit">{busy ? '正在更新…' : '更新密碼'}</button>
  </form>;
}
