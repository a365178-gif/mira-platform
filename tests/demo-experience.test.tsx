import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('@mira/ui', () => ({
  Logo: () => <span aria-label="MIRA｜覓然">MIRA LOGO</span>,
}));

import { DemoExperience } from '../apps/web/app/demo/DemoExperience';

afterEach(cleanup);

describe('MIRA visitor demo', () => {
  it('switches fictional rooms and unlocks profile fragments through local interaction', () => {
    render(<DemoExperience />);

    expect(screen.getByText('0 / 4')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /周予安/ }));
    expect(screen.getByRole('heading', { name: '周予安 晨型人' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /最近最喜歡哪一株植物/ }));
    expect(screen.getByText('1 / 4')).toBeTruthy();
    expect(screen.getByText(/窗邊那盆龜背芋長出新葉/)).toBeTruthy();
  });

  it('supports simulated chat without leaving the display experience', () => {
    render(<DemoExperience />);

    fireEvent.change(screen.getByRole('textbox', { name: '輸入一段示範訊息' }), { target: { value: '你好，很高興認識你' } });
    fireEvent.click(screen.getByRole('button', { name: '傳送' }));
    expect(screen.getByText('你好，很高興認識你')).toBeTruthy();
    expect(screen.getByText('聽起來很舒服，謝謝你分享這些日常。')).toBeTruthy();
    expect(screen.getByText(/資料不會儲存/)).toBeTruthy();
  });
});
