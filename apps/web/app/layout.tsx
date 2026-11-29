import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: 'MIRA｜覓然 — 用共鳴拼圖遇見剛好的你',
  description: '以共鳴拼圖與三階探索，讓成年單身者從興趣和生活節奏開始，逐步認識彼此。免費體驗互動展示，感受每一次解鎖帶來的靠近。',
  openGraph: {
    title: 'MIRA｜覓然 — 用共鳴拼圖遇見剛好的你',
    description: '以共鳴拼圖與三階探索，讓成年單身者從興趣和生活節奏開始，逐步認識彼此。免費體驗互動展示，感受每一次解鎖帶來的靠近。',
    siteName: 'MIRA｜覓然',
    locale: 'zh_TW',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MIRA｜覓然 — 用共鳴拼圖遇見剛好的你',
    description: '以共鳴拼圖與三階探索，讓成年單身者從興趣和生活節奏開始，逐步認識彼此。免費體驗互動展示，感受每一次解鎖帶來的靠近。',
  },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="zh-Hant">
      <body>{children}</body>
    </html>
  );
}
