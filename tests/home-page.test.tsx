import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('@mira/ui', () => ({
  Logo: ({ variant }: { variant: string }) => <span aria-label="MIRA｜覓然，在茫茫人海，遇見剛好的你。">MIRA LOGO ({variant})</span>,
}));

import { HomePage } from '../apps/web/app/HomePage';

afterEach(cleanup);

describe('MIRA public home page', () => {
  it('introduces resonance features, progressive unlocking, and the exploration flow', () => {
    render(<HomePage />);

    expect(screen.getByRole('heading', { name: '在茫茫人海，遇見剛好的你。' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: '拒絕盲目滑卡' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: '4 塊拼圖漸進解鎖' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: '專屬共鳴聊天室' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: '建立真實檔案' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: '匹配合拍對象' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: '互動解鎖拼圖' })).toBeTruthy();
    expect(screen.getAllByRole('link', { name: '開始探索' }).every((link) => link.getAttribute('href') === '/explore')).toBe(true);
  });

  it('provides four accessible FAQ disclosures and legal pages', () => {
    render(<HomePage />);

    expect(screen.getAllByText(/使用 MIRA 需要付費嗎|四塊共鳴拼圖如何解鎖|我的個人資料會公開嗎|MIRA 如何保障安全/).length).toBe(4);
    expect(screen.getByRole('link', { name: '服務條款' }).getAttribute('href')).toBe('/terms');
    expect(screen.getByRole('link', { name: '隱私權政策' }).getAttribute('href')).toBe('/privacy');
  });

  it('provides signup and login navigation', () => {
    render(<HomePage />);

    expect(screen.getAllByRole('link', { name: '開始探索' }).every((link) => link.getAttribute('href') === '/explore')).toBe(true);
    expect(screen.getByRole('link', { name: '會員註冊' }).getAttribute('href')).toBe('/sign-up');
    expect(screen.getByRole('link', { name: '功能介紹' }).getAttribute('href')).toBe('/features');
    expect(screen.getByRole('link', { name: '登入' }).getAttribute('href')).toBe('/login');
  });

  it('uses the official full brand image in the header logo', () => {
    render(<HomePage />);

    const logoLink = screen.getByRole('link', { name: 'MIRA 覓然首頁' });
    expect(logoLink.querySelector('img')?.getAttribute('src')).toContain('mira-primary-logo.png');
    expect(logoLink.querySelector('img')?.getAttribute('alt')).toBe('');
  });

  it('keeps interactive demonstration controls off the public home page', () => {
    render(<HomePage />);

    expect(screen.queryByRole('button', { name: '最近讀到哪句喜歡的話？' })).toBeNull();
    expect(screen.queryByRole('button', { name: '一鍵解鎖全部拼圖' })).toBeNull();
    expect(screen.getAllByRole('link', { name: /免註冊，搶先體驗介面/ }).every((link) => link.getAttribute('href') === '/demo')).toBe(true);
  });
});
