import Link from 'next/link';
import styles from './member.module.css';

const items = [
  { href: '/members', label: '首頁', key: 'home' },
  { href: '/explore', label: '探索', key: 'explore' },
  { href: '/members#resonance', label: '共鳴', key: 'resonance' },
  { href: '/members#messages', label: '訊息', key: 'messages' },
  { href: '/members/me', label: '我的', key: 'me' },
] as const;

export function MemberNavigation({ active }: { active: (typeof items)[number]['key'] }) {
  return (
    <nav className={styles.memberNavigation} aria-label="會員主要導覽">
      {items.map((item) => (
        <Link
          aria-current={item.key === active ? 'page' : undefined}
          className={item.key === active ? styles.memberNavigationActive : undefined}
          href={item.href}
          key={item.key}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
