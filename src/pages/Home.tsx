import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { BookOpen, Sparkles, Search, Puzzle } from 'lucide-react';
import { GardenLayout } from '../components/GardenLayout';
import { BearGuide, type BearMood } from '../components/GardenIllustrations';
import { ParentGate } from '../components/ParentGate';
import { audioService } from '../services/audioService';
import { useAppStore } from '../stores/useAppStore';

const GAME_ENTRIES = [
  {
    path: '/learn',
    title: '认识数字',
    subtitle: '1～10 中英双语',
    bg: 'bg-[#A8D8F0]',
    border: 'border-[#7EC1E3]',
    iconBg: 'bg-white/85 text-[#2E7BA6]',
    Icon: BookOpen,
  },
  {
    path: '/counting',
    title: '快乐数数',
    subtitle: '点一点有几个',
    bg: 'bg-[#A8D5A0]',
    border: 'border-[#82BE78]',
    iconBg: 'bg-white/85 text-[#3B7D32]',
    Icon: Sparkles,
  },
  {
    path: '/find',
    title: '寻找数字',
    subtitle: '听声音找数字',
    bg: 'bg-[#FFBC91]',
    border: 'border-[#F29C66]',
    iconBg: 'bg-white/85 text-[#B5541F]',
    Icon: Search,
  },
  {
    path: '/puzzle',
    title: '数字拼图',
    subtitle: '拼出好看的数字',
    bg: 'bg-[#C9B6E8]',
    border: 'border-[#AB93D6]',
    iconBg: 'bg-white/85 text-[#62439C]',
    Icon: Puzzle,
  },
];

export function Home() {
  const navigate = useNavigate();
  const preferredLanguage = useAppStore((s) => s.settings.preferredLanguage);
  const [bearMood, setBearMood] = useState<BearMood>('idle');

  const handleBearTap = () => {
    audioService.playEffect('pop');
    setBearMood('happy');
    if (preferredLanguage === 'en-US') {
      audioService.playVoice('Welcome to Number Garden!', 'en-US');
    } else {
      audioService.playVoice('欢迎来到数字花园！我们一起玩吧！', 'zh-CN');
    }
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
            <h1 className="text-2xl font-extrabold text-[#4F3A2B] sm:text-3xl">
              {preferredLanguage === 'en-US' ? 'Number Garden' : '数字花园'}
            </h1>
            <p className="text-sm font-semibold text-[#8A705D] sm:text-base">
              点一点小熊，开始认识 1～10 吧！
            </p>
          </div>
        </div>

        {/* 中间四大游戏入口 */}
        <div className="grid w-full grid-cols-2 gap-3.5 sm:gap-5 my-2">
          {GAME_ENTRIES.map(({ path, title, subtitle, bg, border, iconBg, Icon }) => (
            <motion.button
              key={path}
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.93 }}
              transition={{ type: 'spring', stiffness: 420, damping: 18 }}
              onClick={() => handleEnterGame(path)}
              className={`flex min-h-[128px] sm:min-h-[156px] flex-col items-center justify-center rounded-[2rem] border-b-[6px] ${bg} ${border} p-4 shadow-md`}
            >
              <div
                className={`mb-2 flex h-14 w-14 items-center justify-center rounded-2xl shadow-sm ${iconBg}`}
              >
                <Icon className="h-8 w-8 stroke-[2.4]" />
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