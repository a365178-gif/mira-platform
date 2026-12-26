import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { MemberNavigation } from '../apps/web/app/members/MemberNavigation';

afterEach(cleanup);

describe('member primary navigation', () => {
  it('provides five usable destinations and marks the current page', () => {
    render(<MemberNavigation active="home" />);

    const navigation = screen.getByRole('navigation', { name: '會員主要導覽' });
    expect(navigation.querySelectorAll('a')).toHaveLength(5);
    expect(screen.getByRole('link', { name: '首頁' }).getAttribute('href')).toBe('/members');
    expect(screen.getByRole('link', { name: '探索' }).getAttribute('href')).toBe('/explore');
    expect(screen.getByRole('link', { name: '共鳴' }).getAttribute('href')).toBe('/members#resonance');
    expect(screen.getByRole('link', { name: '訊息' }).getAttribute('href')).toBe('/members#messages');
    expect(screen.getByRole('link', { name: '我的' }).getAttribute('href')).toBe('/members/me');
    expect(screen.getByRole('link', { name: '首頁' }).getAttribute('aria-current')).toBe('page');
  });
});
