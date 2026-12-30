import { useRef, useState } from 'react';
import { Lock } from 'lucide-react';
import { motion } from 'motion/react';
import { audioService } from '../services/audioService';

interface ParentGateProps {
  onUnlock: () => void;
  label?: string;
  /** 首页使用：降低视觉权重，避免看起来像第 5 个游戏按钮（仍保持 >=44px 触控高度） */
  subtle?: boolean;
}

const HOLD_DURATION_MS = 1500;

export function ParentGate({
  onUnlock,
  label = '家长中心 · 长按进入',
  subtle = false,
}: ParentGateProps) {
  const [progress, setProgress] = useState(0);
  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);

  const startHold = () => {
    audioService.unlock();
    startTimeRef.current = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTimeRef.current;
      const pct = Math.min(1, elapsed / HOLD_DURATION_MS);
      setProgress(pct);
      if (pct >= 1) {
        rafRef.current = null;
        setProgress(0);
        audioService.playEffect('click');
        onUnlock();
      } else {
        rafRef.current = requestAnimationFrame(step);
      }
    };
    rafRef.current = requestAnimationFrame(step);
  };

  const cancelHold = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setProgress(0);
  };

  const radius = 14;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.96 }}
      onPointerDown={startHold}
      onPointerUp={cancelHold}
      onPointerLeave={cancelHold}
      onPointerCancel={cancelHold}
      className={`relative flex items-center gap-2.5 rounded-full font-bold ${
        subtle
          ? 'min-h-[48px] border border-[#E6D6C3] bg-white/55 px-4 py-2 text-sm text-[#7E6655]/90 backdrop-blur-sm active:bg-white/80'
          : 'border-2 border-[#EADBC8] bg-white/85 px-5 py-3 text-base text-[#6E5644] shadow-sm active:bg-[#FFF2DE]'
      }`}
    >
      <div className="relative flex h-8 w-8 items-center justify-center">
        <svg className="h-8 w-8 -rotate-90" viewBox="0 0 36 36">
          <circle cx="18" cy="18" r={radius} fill="none" stroke="#EFE4D6" strokeWidth="3.5" />
          <circle
            cx="18"
            cy="18"
            r={radius}
            fill="none"
            stroke="#FF9B6A"
            strokeWidth="3.5"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
          />
        </svg>
        <Lock className="absolute h-4 w-4 text-[#7E6655]" />
      </div>
      <span>{progress > 0 ? '继续按住...' : label}</span>
    </motion.button>
  );
}