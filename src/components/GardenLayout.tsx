import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Moon } from 'lucide-react';
import { motion } from 'motion/react';
import { useAppStore } from '../stores/useAppStore';
import { audioService } from '../services/audioService';
import { BearGuide } from './GardenIllustrations';
import { ParentGate } from './ParentGate';

interface GardenLayoutProps {
  title?: string;
  showBack?: boolean;
  rightSlot?: ReactNode;
  children: ReactNode;
}

export function GardenLayout({
  title,
  showBack = true,
  rightSlot,
  children,
}: GardenLayoutProps) {
  const navigate = useNavigate();
  const isSleeping = useAppStore((s) => s.isSleeping);
  const wakeUp = useAppStore((s) => s.wakeUp);

  const handleBack = () => {
    audioService.playEffect('click');
    audioService.stopVoice();
    navigate('/');
  };

  return (
    <div className="relative flex h-[100dvh] w-full flex-col overflow-hidden bg-[#FFF7E9] pt-[env(safe-area-inset-top,0px)] pb-[env(safe-area-inset-bottom,0px)] pl-[env(safe-area-inset-left,0px)] pr-[env(safe-area-inset-right,0px)]">
      {/* 背景云朵与草地装饰 */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-8 -left-10 h-36 w-56 rounded-full bg-white/70 blur-[1px]" />
        <div className="absolute top-6 right-[-30px] h-28 w-48 rounded-full bg-[#A8D8F0]/25" />
        <div className="absolute -bottom-16 -left-12 h-40 w-[130%] rounded-[50%] bg-[#A8D5A0]/40" />
        <div className="absolute -bottom-20 right-[-10%] h-36 w-[80%] rounded-[50%] bg-[#A8D5A0]/55" />
      </div>

      {/* 顶部栏 */}
      {(showBack || title || rightSlot) && (
        <header className="relative z-10 flex shrink-0 items-center justify-between px-4 pt-3 pb-1 sm:px-6">
          <div className="flex items-center gap-3">
            {showBack && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={handleBack}
                aria-label="返回数字花园"
                className="flex h-14 w-14 items-center justify-center rounded-full bg-white/95 text-[#4F3A2B] shadow-md border-2 border-[#F0E3D0]"
              >
                <ArrowLeft className="h-7 w-7 stroke-[2.6]" />
              </motion.button>
            )}
            {title && (
              <h1 className="text-2xl font-extrabold tracking-wide text-[#4F3A2B] sm:text-3xl">
                {title}
              </h1>
            )}
          </div>
          <div>{rightSlot}</div>
        </header>
      )}

      {/* 主体内容区（自适应一屏，不滚动） */}
      <main className="relative z-10 flex flex-1 flex-col overflow-hidden px-4 pb-4 sm:px-8">
        {children}
      </main>

      {/* 温柔晚安退场模式（到达使用时间上限后触发） */}
      {isSleeping && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#23324D]/95 px-6 text-center text-white backdrop-blur-sm">
          <Moon className="mb-3 h-12 w-12 text-[#FFE28A]" />
          <BearGuide mood="sleep" size={160} />
          <h2 className="mt-4 text-3xl font-extrabold text-[#FFE28A]">
            天黑啦，小熊睡觉咯
          </h2>
          <p className="mt-2 max-w-xs text-lg text-white/85">
            今天已经玩够时间啦，让眼睛休息一下，明天再来数字花园玩吧！
          </p>
          <div className="mt-8">
            <ParentGate
              label="家长长按解锁"
              onUnlock={() => {
                wakeUp();
                navigate('/parent');
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}