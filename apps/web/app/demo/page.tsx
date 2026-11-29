import type { Metadata } from 'next';
import { DemoExperience } from './DemoExperience';

export const metadata: Metadata = {
  title: '免註冊互動展示｜MIRA 覓然',
  description: '免註冊體驗 MIRA 的共鳴拼圖與漸進解鎖互動。畫面中的人物和對話皆為虛構展示資料。',
  openGraph: {
    title: 'MIRA｜覓然 — 用共鳴拼圖遇見剛好的你',
    description: '免註冊互動展示 MIRA 的共鳴拼圖玩法，探索興趣、生活作息與逐步解鎖的檔案。人物及對話皆為虛構展示資料。',
    siteName: 'MIRA｜覓然', locale: 'zh_TW', type: 'website',
  },
};

export default function DemoPage() { return <DemoExperience />; }
