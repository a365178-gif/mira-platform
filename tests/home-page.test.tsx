import { cleanup, fireEvent, render, screen } from '@testing-library/react';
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
    expect(screen.getByText(/本卡為互動展示/)).toBeTruthy();
    expect(screen.getAllByRole('link', { name: '開始探索' }).every((link) => link.getAttribute('href') === '/sign-up')).toBe(true);
  });

  it('provides four accessible FAQ disclosures and legal pages', () => {
    render(<HomePage />);

    expect(screen.getAllByText(/使用 MIRA 需要付費嗎|四塊共鳴拼圖如何解鎖|我的個人資料會公開嗎|MIRA 如何保障安全/).length).toBe(4);
    expect(screen.getByRole('link', { name: '服務條款' }).getAttribute('href')).toBe('/terms');
    expect(screen.getByRole('link', { name: '隱私權政策' }).getAttribute('href')).toBe('/privacy');
  });

  it('provides signup and login navigation', () => {
    render(<HomePage />);

    expect(screen.getAllByRole('link', { name: '開始探索' }).every((link) => link.getAttribute('href') === '/sign-up')).toBe(true);
    expect(screen.getByRole('link', { name: '登入' }).getAttribute('href')).toBe('/login');
  });

  it('uses the official full brand image in the header logo', () => {
    render(<HomePage />);

    const logoLink = screen.getByRole('link', { name: 'MIRA 覓然首頁' });
    expect(logoLink.querySelector('img')?.getAttribute('src')).toContain('mira-primary-logo.png');
    expect(logoLink.querySelector('img')?.getAttribute('alt')).toBe('');
  });

  it('unlocks the interactive Hero room locally through four topic clicks', () => {
    render(<HomePage />);

    expect(screen.getByText('0 / 4')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: '最近讀到哪句喜歡的話？' }));
    expect(screen.getByText('1 / 4')).toBeTruthy();
    expect(screen.getByText(/林希：「重要的不是抵達/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: '你喜歡什麼樣的夜晚？' }));
    fireEvent.click(screen.getByRole('button', { name: '理想的週末怎麼過？' }));
    fireEvent.click(screen.getByRole('button', { name: '最近讀到哪句喜歡的話？' }));
    expect(screen.getByText('4 / 4')).toBeTruthy();
    expect(screen.getByText('✦ 共鳴達成！已解鎖完整檔案')).toBeTruthy();
  });

  it('renders the full prefilled resonance room on the home route', () => {
    render(<HomePage />);

    expect(screen.getByRole('heading', { name: '拼圖解鎖，讓認識一步步發生。' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: '靈魂盲盒' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: '日常反差交換' })).toBeTruthy();
    expect(screen.getByText('3/4 塊')).toBeTruthy();
    expect(screen.getByText('我喜歡留白，但也享受偶爾說走就走。')).toBeTruthy();
    expect(screen.getAllByRole('link', { name: /前往正式探索配對/ }).every((link) => link.getAttribute('href') === '/explore')).toBe(true);
    expect(screen.getByRole('button', { name: '一鍵解鎖全部拼圖' })).toBeTruthy();
  });
});
