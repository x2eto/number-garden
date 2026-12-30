import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { RotateCcw } from 'lucide-react';
import { GardenLayout } from '../components/GardenLayout';
import { BearGuide, GardenObjectIcon } from '../components/GardenIllustrations';
import { Celebration } from '../components/Celebration';
import { getLessonById } from '../data/numbers';
import {
  countingDoneLine,
  countingIntroLine,
  numberWordLine,
} from '../data/voiceLines';
import { audioService } from '../services/audioService';
import { useAppStore } from '../stores/useAppStore';
import { bilingual } from '../utils/bilingual';

function pickRandomTarget(max: number, exclude?: number): number {
  const pool: number[] = [];
  for (let i = 1; i <= max; i++) {
    if (i !== exclude) pool.push(i);
  }
  return pool[Math.floor(Math.random() * pool.length)] ?? 1;
}

export function CountingGame() {
  const difficultyMax = useAppStore((s) => s.settings.difficultyMax);
  const preferredLanguage = useAppStore((s) => s.settings.preferredLanguage);
  const recordCounting = useAppStore((s) => s.recordCounting);

  const [targetNum, setTargetNum] = useState<number>(() =>
    pickRandomTarget(difficultyMax)
  );
  // 记录每个物体被点击的顺序（null 表示未数过，防止重复点击同一物体）
  const [countedOrder, setCountedOrder] = useState<(number | null)[]>(() =>
    Array(targetNum).fill(null)
  );
  const [currentCount, setCurrentCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const lesson = getLessonById(targetNum);

  const guide = finished
    ? bilingual(
        preferredLanguage,
        `太棒了！一共有 ${targetNum} ${lesson.object.unitZh}${lesson.object.nameZh}！`,
        `Great job! ${lesson.enPhrase}!`
      )
    : bilingual(
        preferredLanguage,
        `点一点${lesson.object.nameZh}，看看有几个？`,
        `Tap each ${lesson.object.nameEnSingular} to count!`
      );

  const timersRef = useRef<number[]>([]);
  const mountedRef = useRef(true);
  /** 每换一组数字就自增，用于丢弃上一组遗留的异步播报 */
  const roundTokenRef = useRef(0);

  const schedule = useCallback((fn: () => void, delay: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, delay);
    timersRef.current.push(id);
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const startRound = useCallback(
    (nextNum?: number) => {
      const chosen = nextNum ?? pickRandomTarget(difficultyMax, targetNum);
      setTargetNum(chosen);
      setCountedOrder(Array(chosen).fill(null));
      setCurrentCount(0);
      setFinished(false);
    },
    [difficultyMax, targetNum]
  );

  useEffect(() => {
    roundTokenRef.current += 1;
    const intro = countingIntroLine(targetNum, preferredLanguage);
    audioService.playVoice(intro.text, preferredLanguage, intro.clip);
  }, [targetNum, preferredLanguage]);

  const handleTapItem = (idx: number) => {
    if (finished) return;

    // 如果已经数过，轻轻晃动提示，不再增加计数（确保一一对应）
    if (countedOrder[idx] !== null) {
      audioService.playEffect('click');
      return;
    }

    const nextCount = currentCount + 1;
    const nextOrder = [...countedOrder];
    nextOrder[idx] = nextCount;

    setCountedOrder(nextOrder);
    setCurrentCount(nextCount);
    audioService.playEffect('pop');

    const countLine = numberWordLine(nextCount, preferredLanguage);
    const spoken = audioService.playVoice(
      countLine.text,
      preferredLanguage,
      countLine.clip
    );

    if (nextCount === targetNum) {
      setFinished(true);
      recordCounting(targetNum);
      const token = roundTokenRef.current;
      // 等最后一个数字完整念完再播庆祝语，避免「三」还没念完就被「太棒了…」掐断
      void spoken.then(() => {
        if (!mountedRef.current || token !== roundTokenRef.current) return;
        schedule(() => {
          if (!mountedRef.current || token !== roundTokenRef.current) return;
          const doneLine = countingDoneLine(targetNum, preferredLanguage);
          audioService.playEffect('celebrate');
          audioService.playVoice(doneLine.text, preferredLanguage, doneLine.clip);
        }, 300);
      });
    }
  };

  return (
    <GardenLayout
      title="快乐数数"
      rightSlot={
        <div className="rounded-full bg-white/90 px-4 py-1.5 text-base font-extrabold text-[#4F3A2B] shadow-sm border border-[#EADBC8]">
          已数 {currentCount} / {targetNum}
        </div>
      }
    >
      <Celebration show={finished} />

      <div className="mx-auto flex h-full w-full max-w-2xl flex-col items-center justify-between py-2">
        {/* 小熊引导提示 */}
        <div className="flex items-center gap-3 rounded-3xl bg-white/90 px-5 py-2.5 shadow-sm border-2 border-[#EFE2CE]">
          <BearGuide mood={finished ? 'clap' : 'idle'} size={64} />
          <div className="text-left">
            <p className="text-lg font-extrabold text-[#4F3A2B] sm:text-xl">
              {guide.main}
            </p>
            <p className="text-xs font-bold text-[#8A705D] sm:text-sm">
              {guide.sub}
            </p>
          </div>
        </div>

        {/* 安全不重叠的数数舞台 */}
        <div className="relative flex w-full flex-1 items-center justify-center">
          <div className="flex max-w-xl flex-wrap items-center justify-center gap-4 sm:gap-6 rounded-[2.5rem] bg-[#E8F6E3]/80 p-6 shadow-inner border-4 border-white/80">
            {countedOrder.map((badgeNum, idx) => {
              const isCounted = badgeNum !== null;
              return (
                <motion.button
                  key={`${targetNum}-${idx}`}
                  type="button"
                  whileTap={{ scale: 0.85 }}
                  animate={
                    isCounted
                      ? { y: [0, -14, -4], scale: 1.05 }
                      : { y: [0, -3, 0] }
                  }
                  transition={
                    isCounted
                      ? { duration: 0.4 }
                      : { repeat: Infinity, duration: 2.2, delay: idx * 0.15 }
                  }
                  onClick={() => handleTapItem(idx)}
                  className={`relative flex items-center justify-center rounded-3xl p-2 transition ${
                    targetNum <= 5
                      ? 'h-24 w-24 sm:h-28 sm:w-28'
                      : 'h-[74px] w-[74px] sm:h-22 sm:w-22'
                  } ${
                    isCounted
                      ? 'bg-white/90 shadow-md ring-4 ring-[#FFE28A]'
                      : 'bg-white/45 hover:bg-white/70'
                  }`}
                >
                  <GardenObjectIcon type={lesson.object.type} />
                  {isCounted && (
                    <motion.span
                      initial={{ scale: 0, y: 10 }}
                      animate={{ scale: 1, y: 0 }}
                      className="absolute -top-3 -right-2 flex h-9 w-9 items-center justify-center rounded-full bg-[#FF8A65] text-lg font-black text-white shadow-md border-2 border-white"
                    >
                      {badgeNum}
                    </motion.span>
                  )}
                </motion.button>
              );
            })}
          </div>

          {/* 数完后的数字符号强化：把“点出来的数量”和“数字的长相”强绑定 */}
          <AnimatePresence>
            {finished && (
              <motion.div
                initial={{ scale: 0.3, opacity: 0, y: 18 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.5, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 16 }}
                className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
              >
                <div className="flex flex-col items-center rounded-[2rem] border-4 border-[#FFE28A] bg-white px-7 py-3 shadow-xl">
                  <span
                    style={{ color: lesson.accentColor }}
                    className="text-[84px] font-black leading-none sm:text-[104px]"
                  >
                    {lesson.id}
                  </span>
                  <span className="mt-1 text-lg font-extrabold text-[#4F3A2B] sm:text-xl">
                    {lesson.zh} · {lesson.en}
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* 底部操作区 */}
        <div className="flex h-20 items-center justify-center">
          {finished ? (
            <motion.button
              type="button"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              whileTap={{ scale: 0.93 }}
              onClick={() => {
                audioService.playEffect('click');
                startRound();
              }}
              className="flex min-h-[64px] items-center gap-2 rounded-full bg-[#FFE28A] px-10 py-3 text-xl font-extrabold text-[#4F3A2B] shadow-md border-b-4 border-[#E8C050]"
            >
              <RotateCcw className="h-6 w-6" />
              <span>再数一组！</span>
            </motion.button>
          ) : (
            <p className="text-base font-bold text-[#8A705D]">
              小提示：每只{lesson.object.nameZh}点一次哦～
            </p>
          )}
        </div>
      </div>
    </GardenLayout>
  );
}