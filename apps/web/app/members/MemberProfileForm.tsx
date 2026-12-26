'use client';

import { useState, type FormEvent, type ChangeEvent } from 'react';
import Link from 'next/link';
import { createSupabaseBrowserClient } from '../../lib/supabase/client';
import styles from './member.module.css';

export interface MemberProfileInitial {
  userId: string;
  email: string;
  nickname: string;
  bio: string;
  interests: string[];
  routine: string;
  gender: string;
  interestedIn: string;
  intention: string;
  avatarPath: string | null;
  accountStatus: 'draft' | 'active' | 'paused' | 'suspended';
  avatarUrl: string | null;
  canExplore: boolean | null;
  localTestMode: boolean;
  testModeDiagnostics: { nodeEnv: string; miraTestMode: string } | null;
}

export function MemberProfileForm({ initial }: { initial: MemberProfileInitial }) {
  const [nickname, setNickname] = useState(initial.nickname);
  const [bio, setBio] = useState(initial.bio);
  const [interests, setInterests] = useState(initial.interests.join('、'));
  const [routine, setRoutine] = useState(initial.routine);
  const [gender, setGender] = useState(initial.gender);
  const [interestedIn, setInterestedIn] = useState(initial.interestedIn);
  const [intention, setIntention] = useState(initial.intention);
  const [avatarUrl, setAvatarUrl] = useState(initial.avatarUrl);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [canExplore] = useState(initial.canExplore);
  const [explorationPaused, setExplorationPaused] = useState(initial.accountStatus === 'paused');

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setMessage('');
    if (nickname.trim().length < 2 || nickname.trim().length > 20) {
      setError('暱稱請輸入 2 至 20 個字。');
      return;
    }
    const interestList = [...new Set(interests.split(/[、,，]/).map((item) => item.trim()).filter(Boolean))];
    if (interestList.length > 10) { setError('興趣標籤最多 10 個。'); return; }
    if (routine.trim().length > 240) { setError('生活作息說明不可超過 240 個字。'); return; }
    const supabase = createSupabaseBrowserClient();
    if (!supabase) { setError('Supabase 尚未設定，資料沒有送出。'); return; }

    setBusy(true);
    const { error: updateError } = await supabase.rpc('update_current_member_profile', {
      p_display_name: nickname.trim(),
      p_bio: bio.trim() || null,
      p_interests: interestList,
      p_routine: routine.trim() || null,
      p_gender: gender || null,
      p_interested_in: interestedIn || null,
      p_intention: intention || null,
    });
    if (updateError) {
      setBusy(false);
      setError('個人資料更新失敗，請稍後再試。');
      return;
    }
    setMessage('個人資料已更新。電子郵件與生日不會公開；生日也不會保存。');
    setBusy(false);
  }

  async function uploadAvatar(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setError('');
    setMessage('');
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('頭像請使用 JPG、PNG 或 WebP 圖片。');
      return;
    }
    if (file.size > 5 * 1024 * 1024) { setError('頭像檔案不可超過 5 MB。'); return; }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) { setError('Supabase 尚未設定，頭像沒有上傳。'); return; }
    setBusy(true);
    const path = `${initial.userId}/avatar`;
    const { error: uploadError } = await supabase.storage.from('member-avatars').upload(path, file, {
      cacheControl: '300',
      contentType: file.type,
      upsert: true,
    });
    if (uploadError) {
      setBusy(false);
      setError('頭像上傳失敗，請確認資料庫 migration 已套用後再試。');
      return;
    }
    const { error: profileError } = await supabase.from('profiles')
      .update({ avatar_storage_path: path }).eq('id', initial.userId);
    if (profileError) {
      setBusy(false);
      setError('頭像已私密上傳，但個人資料連結更新失敗。請聯絡客服協助。');
      return;
    }
    const { data: signedAvatar, error: signedUrlError } = await supabase.storage
      .from('member-avatars').createSignedUrl(path, 300);
    setBusy(false);
    if (signedUrlError) { setError('頭像已上傳，但目前無法顯示預覽。'); return; }
    setAvatarUrl(signedAvatar.signedUrl);
    setMessage('頭像已存入私人儲存空間；完成共鳴階段三後，配對對象即可查看。');
  }

  async function signOut() {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) { setError('Supabase 尚未設定。'); return; }
    setBusy(true);
    const { error: signOutError } = await supabase.auth.signOut();
    setBusy(false);
    if (signOutError) { setError('登出失敗，請稍後再試。'); return; }
    window.location.assign('/');
  }

  async function toggleExploration() {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) { setError('Supabase 尚未設定。'); return; }
    setBusy(true);
    setError('');
    const { error: visibilityError } = await supabase.rpc('set_member_exploration_paused', {
      p_paused: !explorationPaused,
    });
    setBusy(false);
    if (visibilityError) {
      setError('探索狀態更新失敗；帳號可能尚未具備啟用資格。');
      return;
    }
    setExplorationPaused(!explorationPaused);
    setMessage(!explorationPaused ? '已暫停探索；你的資料不會出現在新探索推薦中。' : '已恢復探索。');
  }

  return (
    <>
      <form className={styles.card} onSubmit={saveProfile}>
        <div className={styles.profileTop}>
          <div aria-label="會員頭像" className={styles.avatar} role="img">
            {avatarUrl ? <img alt="你的會員頭像" src={avatarUrl} /> : <span aria-hidden="true">✦</span>}
          </div>
          <div>
            <p className={styles.sectionTitle}>個人頭像</p>
            <p className={styles.help}>私有儲存 · JPG、PNG 或 WebP · 最大 5 MB</p>
            <input accept="image/jpeg,image/png,image/webp" className={styles.fileInput} disabled={busy} id="avatar-upload" onChange={uploadAvatar} type="file" />
            <label className={styles.uploadButton} htmlFor="avatar-upload">{busy ? '處理中…' : '選擇並上傳頭像'}</label>
          </div>
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="member-email">電子郵件（私人）</label>
          <input className={styles.input} id="member-email" readOnly value={initial.email} />
          <p className={styles.help}>只顯示給已登入的本人，不會出現在公開個人資料。</p>
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="member-nickname">暱稱</label>
          <input autoComplete="nickname" className={styles.input} disabled={busy} id="member-nickname" maxLength={20} minLength={2} onChange={(event) => setNickname(event.target.value)} required value={nickname} />
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="member-bio">個人介紹</label>
          <textarea className={styles.textarea} disabled={busy} id="member-bio" maxLength={500} onChange={(event) => setBio(event.target.value)} rows={4} value={bio} />
          <p className={styles.help}>{bio.length}/500 · 完成共鳴階段二後，才會揭露給配對對象。</p>
        </div>
      <div className={styles.field}>
        <label className={styles.label} htmlFor="member-interests">興趣標籤</label>
        <input className={styles.input} disabled={busy} id="member-interests" maxLength={240} onChange={(event) => setInterests(event.target.value)} placeholder="例如：登山、咖啡、底片攝影" value={interests} />
        <p className={styles.help}>請用頓號或逗號分隔，最多 10 項；完成共鳴階段一後會揭露給配對對象。</p>
      </div>
      <div className={styles.field}>
        <label className={styles.label} htmlFor="member-routine">生活作息</label>
        <input className={styles.input} disabled={busy} id="member-routine" maxLength={240} onChange={(event) => setRoutine(event.target.value)} placeholder="例如：平日早起，週末喜歡慢慢吃早餐" value={routine} />
        <p className={styles.help}>完成共鳴階段一後會揭露給配對對象。</p>
      </div>
      <h2 className={styles.sectionTitle}>交友資料</h2>
        <div className={styles.fieldGrid}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="member-gender">性別（私人設定）</label>
            <select className={styles.select} disabled={busy} id="member-gender" onChange={(event) => setGender(event.target.value)} value={gender}>
              <option value="">尚未設定</option><option value="女性">女性</option><option value="男性">男性</option><option value="非二元性別">非二元性別</option><option value="暫不透露">暫不透露</option>
            </select>
          </div>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="member-interest">希望認識（私人設定）</label>
            <select className={styles.select} disabled={busy} id="member-interest" onChange={(event) => setInterestedIn(event.target.value)} value={interestedIn}>
              <option value="">尚未設定</option><option value="女性">女性</option><option value="男性">男性</option><option value="不限性別">不限性別</option>
            </select>
          </div>
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="member-intention">交友意向（私人設定）</label>
          <select className={styles.select} disabled={busy} id="member-intention" onChange={(event) => setIntention(event.target.value)} value={intention}>
            <option value="">尚未設定</option><option value="認真交往">認真交往</option><option value="先從朋友開始">先從朋友開始</option><option value="拓展社交">拓展社交</option><option value="尚未確定">尚未確定</option>
          </select>
        </div>
        <p className={styles.help}>生日不會保存。正式探索服務僅對完成可信任成年驗證並啟用的帳號開放。</p>
        {error ? <p className={styles.feedback} role="alert">{error}</p> : null}
        {message ? <p className={styles.success} role="status">{message}</p> : null}
        <div className={styles.formActions}>
          <button className={styles.submit} disabled={busy} type="submit">儲存個人資料</button>
          <button className={styles.signOut} disabled={busy} onClick={signOut} type="button">登出</button>
        </div>
      </form>
      <p className={styles.notice} role="status">
        <strong>帳號狀態：{{ draft: '資料草稿', active: '已啟用', paused: '已暫停', suspended: '已停權' }[initial.accountStatus]} · {canExplore === true ? '具探索資格' : canExplore === false ? '尚未具探索資格' : '探索資格暫時無法確認'}</strong><br />
        {canExplore === true
          ? '目前帳號已通過資料庫成年資格與啟用檢查。'
          : initial.canExplore === false
            ? '帳號資料不代表成年驗證已完成。完成可信任的成年驗證並經授權啟用前，配對探索功能不會開放。'
            : '會員資料已載入；目前無法確認成年驗證與探索啟用狀態。'}
      </p>
      {initial.testModeDiagnostics ? (
        <p className={styles.help} role="status">
          本機測試診斷：NODE_ENV={initial.testModeDiagnostics.nodeEnv}；MIRA_TEST_MODE={initial.testModeDiagnostics.miraTestMode}；
          探索資格={canExplore === true ? 'true' : canExplore === false ? 'false' : 'unknown'}；
          測試模式={initial.localTestMode ? 'enabled' : 'disabled'}；
          {initial.localTestMode
            ? '僅本機測試資料庫的固定測試會員可用；一般會員不會被測試模式啟用。'
            : '必須是 development、MIRA_TEST_MODE=true，且 Supabase URL 指向 localhost 才會開啟。'}
        </p>
      ) : null}
      {canExplore === true ? <p><Link className={styles.exploreLink} href="/explore">前往探索</Link></p> : null}
      {initial.accountStatus === 'active' || initial.accountStatus === 'paused' ? <button className={styles.signOut} disabled={busy} onClick={toggleExploration} type="button">
        {explorationPaused ? '恢復探索' : '暫停探索'}
      </button> : null}
    </>
  );
}
