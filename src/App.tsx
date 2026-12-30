import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Home } from './pages/Home';
import { NumberLearning } from './pages/NumberLearning';
import { CountingGame } from './pages/CountingGame';
import { NumberHunt } from './pages/NumberHunt';
import { NumberPuzzle } from './pages/NumberPuzzle';
import { ParentCenter } from './pages/ParentCenter';
import { useAppStore } from './stores/useAppStore';
import { audioService } from './services/audioService';

function AppLifecycle() {
  const location = useLocation();
  const soundEnabled = useAppStore((s) => s.settings.soundEnabled);
  const preferredLanguage = useAppStore((s) => s.settings.preferredLanguage);
  const isSleeping = useAppStore((s) => s.isSleeping);
  const tickActiveSecond = useAppStore((s) => s.tickActiveSecond);

  // 同步声音开关
  useEffect(() => {
    audioService.setSoundEnabled(soundEnabled);
  }, [soundEnabled]);

  // 同步文档语言标记，便于读屏与浏览器识别
  useEffect(() => {
    document.documentElement.lang = preferredLanguage;
  }, [preferredLanguage]);

  // 使用时长计时器（仅宝宝游玩页面计时，家长中心不计时）
  useEffect(() => {
    if (isSleeping || location.pathname === '/parent') return;
    const timer = window.setInterval(() => {
      tickActiveSecond();
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isSleeping, location.pathname, tickActiveSecond]);

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/learn" element={<NumberLearning />} />
      <Route path="/counting" element={<CountingGame />} />
      <Route path="/find" element={<NumberHunt />} />
      <Route path="/puzzle" element={<NumberPuzzle />} />
      <Route path="/parent" element={<ParentCenter />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppLifecycle />
    </BrowserRouter>
  );
}