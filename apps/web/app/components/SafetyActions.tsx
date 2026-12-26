'use client';

import { useRef, useState, type FormEvent } from 'react';
import { createSupabaseBrowserClient } from '../../lib/supabase/client';
import styles from './SafetyActions.module.css';

const reportCategories = [
  ['harassment', '騷擾或不受歡迎的互動'],
  ['scam', '詐騙或要求金錢'],
  ['impersonation', '冒用身分'],
  ['inappropriate_content', '不當內容'],
  ['underage_concern', '疑似未成年'],
  ['other', '其他安全疑慮'],
] as const;

export function SafetyActions({ memberId, matchId }: { memberId: string; matchId?: string }) {
  const menu = useRef<HTMLDetailsElement>(null);
  function closeMenu() {
    if (!menu.current) return;
    menu.current.open = false;
    menu.current.querySelector('summary')?.focus();
  }

  const [category, setCategory] = useState<(typeof reportCategories)[number][0]>('harassment');
  const [details, setDetails] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  async function blockMember() {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) { setError('安全服務目前無法連線，請稍後再試。'); return; }
    setBusy(true); setError(''); setNotice('');
    const { error: actionError } = await supabase.rpc('block_member', { p_blocked_id: memberId });
    setBusy(false);
    if (actionError) { setError('封鎖未能完成，請稍後再試。'); return; }
    setNotice('已封鎖此會員。探索及既有配對存取已停止。');
  }

  async function endMatch() {
    if (!matchId) return;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) { setError('安全服務目前無法連線，請稍後再試。'); return; }
    setBusy(true); setError(''); setNotice('');
    const { error: actionError } = await supabase.rpc('end_match', { p_match_id: matchId });
    setBusy(false);
    if (actionError) { setError('解除配對未能完成，請稍後再試。'); return; }
    setNotice('已解除配對，共鳴房間已關閉。');
  }

  async function submitReport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const supabase = createSupabaseBrowserClient();
    if (!supabase) { setError('安全服務目前無法連線，請稍後再試。'); return; }
    setBusy(true); setError(''); setNotice('');
    const { error: actionError } = await supabase.rpc('submit_member_report', {
      p_reported_id: memberId,
      p_category: category,
      p_details: details.trim(),
      p_match_id: matchId ?? null,
    });
    setBusy(false);
    if (actionError) {
      setError(actionError.code === '23505' ? '你已提交此會員的待處理檢舉。' : '檢舉未能送出，請檢查內容後再試。');
      return;
    }
    setDetails('');
    setNotice('檢舉已送出。');
  }

  return <details ref={menu} className={styles.root} onKeyDown={(event) => {
    if (event.key === 'Escape' && event.currentTarget.open) closeMenu();
  }}>
    <summary>安全與互動選項</summary>
    <div className={styles.panel}>
      <button className={styles.close} type="button" onClick={closeMenu}>關閉選單 ×</button>
      <p className={styles.description}>你可以隨時停止互動，或向 MIRA 團隊回報安全疑慮。</p>
      {matchId ? <button className={styles.action} disabled={busy} onClick={() => void endMatch()} type="button">解除配對</button> : null}
      <button className={`${styles.action} ${styles.block}`} disabled={busy} onClick={() => void blockMember()} type="button">封鎖會員</button>
      <form className={styles.reportForm} onSubmit={submitReport}>
        <label htmlFor={`report-category-${memberId}`}>檢舉原因</label>
        <select id={`report-category-${memberId}`} value={category} onChange={(event) => setCategory(event.target.value as typeof category)}>
          {reportCategories.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        <label htmlFor={`report-details-${memberId}`}>補充說明</label>
        <textarea id={`report-details-${memberId}`} minLength={10} maxLength={2000} required value={details} onChange={(event) => setDetails(event.target.value)} placeholder="請描述發生的情況，至少 10 個字。" />
        <button className={styles.submit} disabled={busy || details.trim().length < 10} type="submit">{busy ? '處理中…' : '送出檢舉'}</button>
      </form>
      {error ? <p className={styles.error} role="alert">{error}</p> : null}
      {notice ? <div className={styles.notice} role="status"><p>{notice}</p><a href="/explore">返回探索</a></div> : null}
    </div>
  </details>;
}
