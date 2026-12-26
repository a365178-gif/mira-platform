'use client';

import { useState } from 'react';
import { createSupabaseBrowserClient } from '../../../lib/supabase/client';
import styles from './admin.module.css';

export type ModerationReport = {
  id: string;
  reporter_id: string;
  reported_id: string;
  match_id: string | null;
  category: string;
  details: string;
  status: 'open' | 'in_review' | 'resolved' | 'dismissed';
  created_at: string;
};

const statusLabels: Record<ModerationReport['status'], string> = {
  open: '待處理', in_review: '處理中', resolved: '已處理', dismissed: '不成立',
};
const categoryLabels: Record<string, string> = {
  harassment: '騷擾或不受歡迎的互動', scam: '詐騙或要求金錢',
  impersonation: '冒用身分', inappropriate_content: '不當內容',
  underage_concern: '疑似未成年', other: '其他安全疑慮',
};

export function ModerationQueue({ initialReports }: { initialReports: ModerationReport[] }) {
  const [reports, setReports] = useState(initialReports);
  const [nextStatus, setNextStatus] = useState<Record<string, ModerationReport['status']>>({});
  const [busyId, setBusyId] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  async function updateReport(report: ModerationReport, status: ModerationReport['status']) {
    if (status === 'open') return;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) { setError('安全服務目前無法連線。'); return; }
    setBusyId(report.id); setError(''); setNotice('');
    const { error: updateError } = await supabase.rpc('moderate_member_report', {
      p_report_id: report.id, p_status: status, p_suspend_reported_member: false,
    });
    setBusyId('');
    if (updateError) { setError('案件狀態未能更新，請重新載入後再試。'); return; }
    setReports((current) => current.map((item) => item.id === report.id ? { ...item, status } : item));
    setNotice(`案件已更新為「${statusLabels[status]}」。`);
  }

  async function setSuspension(report: ModerationReport, suspended: boolean) {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) { setError('安全服務目前無法連線。'); return; }
    setBusyId(report.id); setError(''); setNotice('');
    const { error: updateError } = await supabase.rpc('moderate_member_suspension', {
      p_member_id: report.reported_id, p_suspended: suspended,
    });
    setBusyId('');
    if (updateError) { setError('會員狀態未能更新，請檢查目前狀態後再試。'); return; }
    setNotice(suspended ? '會員已停權，操作已記錄。' : '停權已解除；是否重新開放探索由有效成年驗證狀態決定。');
  }

  return <section className={styles.queue} aria-label="檢舉案件列表">
    <div className={styles.queueHeader}><h2>案件紀錄</h2><span>{reports.length} 件</span></div>
    {error ? <p className={styles.error} role="alert">{error}</p> : null}
    {notice ? <p className={styles.success} role="status">{notice}</p> : null}
    {!reports.length ? <p className={styles.empty}>目前沒有檢舉案件。</p> : <div className={styles.reportList}>
      {reports.map((report) => {
        const selectedStatus = nextStatus[report.id] ?? report.status;
        const busy = busyId === report.id;
        return <article className={styles.report} key={report.id}>
          <div className={styles.reportHead}><div><p className={styles.reportId}>案件 {report.id.slice(0, 8)}</p><h3>{categoryLabels[report.category] ?? '其他安全疑慮'}</h3></div><span className={styles.status}>{statusLabels[report.status]}</span></div>
          <p className={styles.meta}>建立於 <time dateTime={report.created_at}>{new Date(report.created_at).toLocaleString('zh-TW')}</time> · 檢舉會員 {report.reporter_id.slice(-8)} · 涉及會員 {report.reported_id.slice(-8)}</p>
          {report.match_id ? <p className={styles.meta}>相關配對 {report.match_id.slice(0, 8)}</p> : null}
          <details className={styles.details}><summary>查看檢舉說明</summary><p>{report.details}</p></details>
          <div className={styles.controls}>
            <label htmlFor={`status-${report.id}`}>案件狀態</label>
            <select id={`status-${report.id}`} value={selectedStatus} onChange={(event) => setNextStatus((current) => ({ ...current, [report.id]: event.target.value as ModerationReport['status'] }))}>
              {Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
            <button disabled={busy || selectedStatus === report.status || selectedStatus === 'open'} onClick={() => void updateReport(report, selectedStatus)} type="button">{busy ? '更新中…' : '更新案件'}</button>
            <button className={styles.secondaryButton} disabled={busy} onClick={() => void setSuspension(report, true)} type="button">停權涉及會員</button>
            <button className={styles.secondaryButton} disabled={busy} onClick={() => void setSuspension(report, false)} type="button">解除停權</button>
          </div>
        </article>;
      })}
    </div>}
  </section>;
}
