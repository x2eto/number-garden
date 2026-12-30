import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { GardenLayout } from '../components/GardenLayout';
import {
  BearGuide,
  GameEntryArt,
  type BearMood,
  type GameEntryKind,
} from '../components/GardenIllustrations';
import { ParentGate } from '../components/ParentGate';
import { homeWelcomeLine } from '../data/voiceLines';
import { audioService } from '../services/audioService';
import { useAppStore } from '../stores/useAppStore';

interface GameEntry {
  path: string;
  title: string;
  subtitle: string;
  bg: string;
  border: string;
  art: GameEntryKind;
}

const GAME_ENTRIES: GameEntry[] = [
  {
    path: '/learn',
    title: '认识数字',
    subtitle: '1～10 中英双语',
    bg: 'bg-[#A8D8F0]',
    border: 'border-[#7EC1E3]',
    art: 'learn',
  },
  {
    path: '/counting',
    title: '快乐数数',
    subtitle: '点一点有几个',
    bg: 'bg-[#A8D5A0]',
    border: 'border-[#82BE78]',
    art: 'counting',
  },
  {
    path: '/find',
    title: '寻找数字',
    subtitle: '听声音找数字',
    bg: 'bg-[#FFBC91]',
    border: 'border-[#F29C66]',
    art: 'find',
  },
  {
    path: '/puzzle',
    title: '数字拼图',
    subtitle: '拼出好看的数字',
    bg: 'bg-[#C9B6E8]',
    border: 'border-[#AB93D6]',
    art: 'puzzle',
  },
];

export function Home() {
  const navigate = useNavigate();
  const preferredLanguage = useAppStore((s) => s.settings.preferredLanguage);
  const [bearMood, setBearMood] = useState<BearMood>('idle');

  const handleBearTap = () => {
    audioService.playEffect('pop');
    setBearMood('happy');
    const welcome = homeWelcomeLine(preferredLanguage);
    audioService.playVoice(welcome.text, preferredLanguage, welcome.clip);
    setTimeout(() => setBearMood('idle'), 1500);
  };

  const handleEnterGame = (path: string) => {
    audioService.unlock();
    audioService.playEffect('click');
    navigate(path);
  };

  return (
    <GardenLayout showBack={false}>
      <div className="mx-auto flex h-full w-full max-w-2xl flex-col items-center justify-between py-2 sm:py-4">
        {/* 顶部小熊与欢迎语 */}
        <div className="flex flex-col items-center text-center">
          <BearGuide mood={bearMood} size={118} onClick={handleBearTap} />
          <div className="mt-1 rounded-3xl bg-white/90 px-5 py-2 shadow-sm border-2 border-[#F1E2CE]">
            <h1 className="text-xl font-extrabold text-[#4F3A2B] sm:text-3xl">
              数字花园 · Number Garden
            </h1>
            <p className="text-sm font-semibold text-[#8A705D] sm:text-base">
              点一点小熊，开始认识 1～10 吧！
            </p>
          </div>
        </div>

        {/* 中间四大游戏入口 */}
        <div className="grid w-full grid-cols-2 gap-3.5 sm:gap-5 my-2">
          {GAME_ENTRIES.map(({ path, title, subtitle, bg, border, art }) => (
            <motion.button
              key={path}
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.93 }}
              transition={{ type: 'spring', stiffness: 420, damping: 18 }}
              onClick={() => handleEnterGame(path)}
              aria-label={`${title}：${subtitle}`}
              className={`flex min-h-[128px] sm:min-h-[156px] flex-col items-center justify-center rounded-[2rem] border-b-[6px] ${bg} ${border} p-3 shadow-md sm:p-4`}
            >
              <div className="mb-1.5 flex h-14 w-full max-w-[136px] items-center justify-center overflow-hidden rounded-2xl bg-white/85 px-1 shadow-sm">
                <GameEntryArt kind={art} />
              </div>
              <span className="text-xl font-extrabold text-[#3E2C1E] sm:text-2xl">
                {title}
              </span>
              <span className="mt-0.5 text-xs font-bold text-[#4F3A2B]/75 sm:text-sm">
                {subtitle}
              </span>
            </motion.button>
          ))}
        </div>

        {/* 底部家长中心入口（长按防误触） */}
        <div className="pb-1">
          <ParentGate onUnlock={() => navigate('/parent')} />
        </div>
      </div>
    </GardenLayout>
  );
}
