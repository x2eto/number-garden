import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { RotateCcw } from 'lucide-react';
import { GardenLayout } from '../components/GardenLayout';
import { BearGuide, GardenObjectIcon } from '../components/GardenIllustrations';
import { Celebration } from '../components/Celebration';
import { getLessonById } from '../data/numbers';
import { puzzleDoneLine, puzzlePromptLine } from '../data/voiceLines';
import { audioService } from '../services/audioService';
import { useAppStore } from '../stores/useAppStore';
import { bilingual } from '../utils/bilingual';

function getNextPuzzleNum(max: number, exclude?: number): number {
  const pool = Array.from({ length: max }, (_, i) => i + 1).filter(
    (n) => n !== exclude
  );
  return pool[Math.floor(Math.random() * pool.length)] ?? 1;
}

export function NumberPuzzle() {
  const difficultyMax = useAppStore((s) => s.settings.difficultyMax);
  const preferredLanguage = useAppStore((s) => s.settings.preferredLanguage);

  const [targetNum, setTargetNum] = useState<number>(() =>
    getNextPuzzleNum(difficultyMax)
  );
  const [topPlaced, setTopPlaced] = useState(false);
  const [bottomPlaced, setBottomPlaced] = useState(false);

  const lesson = getLessonById(targetNum);
  const completed = topPlaced && bottomPlaced;

  const guide = completed
    ? bilingual(
        preferredLanguage,
        `拼出来啦！是数字 ${targetNum}（${lesson.zhPhrase}）`,
        `Yay! Number ${lesson.en}! ${lesson.enPhrase}!`
      )
    : bilingual(
        preferredLanguage,
        `点一点下面的碎片，拼出数字 ${targetNum} 吧！`,
        `Tap the pieces to build number ${lesson.en}!`
      );

  const celebrateTimerRef = useRef<number | null>(null);
  const mountedRef = useRef(true);
  /** 每换一个拼图就自增，用于丢弃上一题遗留的庆祝播报 */
  const puzzleTokenRef = useRef(0);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (celebrateTimerRef.current !== null) {
        window.clearTimeout(celebrateTimerRef.current);
        celebrateTimerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const line = puzzlePromptLine(targetNum, preferredLanguage);
    audioService.playVoice(line.text, preferredLanguage, line.clip);
  }, [targetNum, preferredLanguage]);

  const handlePlacePiece = (part: 'top' | 'bottom') => {
    audioService.playEffect('pop');
    const nextTop = part === 'top' ? true : topPlaced;
    const nextBottom = part === 'bottom' ? true : bottomPlaced;

    if (part === 'top') setTopPlaced(true);
    if (part === 'bottom') setBottomPlaced(true);

    if (nextTop && nextBottom) {
      const token = puzzleTokenRef.current;
      if (celebrateTimerRef.current !== null) {
        window.clearTimeout(celebrateTimerRef.current);
      }
      celebrateTimerRef.current = window.setTimeout(() => {
        celebrateTimerRef.current = null;
        if (!mountedRef.current || token !== puzzleTokenRef.current) return;
        const line = puzzleDoneLine(targetNum, preferredLanguage);
        audioService.playEffect('celebrate');
        audioService.playVoice(line.text, preferredLanguage, line.clip);
      }, 220);
    }
  };

  const nextPuzzle = () => {
    puzzleTokenRef.current += 1;
    if (celebrateTimerRef.current !== null) {
      window.clearTimeout(celebrateTimerRef.current);
      celebrateTimerRef.current = null;
    }
    audioService.stopVoice();
    audioService.playEffect('click');
    setTargetNum((prev) => getNextPuzzleNum(difficultyMax, prev));
    setTopPlaced(false);
    setBottomPlaced(false);
  };

  return (
    <GardenLayout title="数字拼图">
      <Celebration show={completed} />

      <div className="mx-auto flex h-full w-full max-w-2xl flex-col items-center justify-between py-2">
        <div className="flex items-center gap-3 rounded-3xl bg-white/90 px-5 py-2.5 shadow-sm border-2 border-[#EFE2CE]">
          <BearGuide mood={completed ? 'clap' : 'happy'} size={62} />
          <div className="text-left">
            <p className="text-lg font-extrabold text-[#4F3A2B] sm:text-xl">
              {guide.main}
            </p>
            <p className="text-xs font-bold text-[#8A705D] sm:text-sm">
              {guide.sub}
            </p>
          </div>
        </div>

        {/* 拼图目标轮廓框 */}
        <div className="relative flex h-56 w-56 sm:h-64 sm:w-64 items-center justify-center rounded-[2.5rem] bg-white/85 shadow-md border-4 border-dashed border-[#D9C4AE]">
          {/* 虚影底稿 */}
          <span className="select-none text-[148px] sm:text-[170px] font-black leading-none text-[#EFE4D6]">
            {targetNum}
          </span>

          {/* 上半部分 */}
          {topPlaced && (
            <motion.div
              initial={{ y: 40, scale: 0.7, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 320, damping: 18 }}
              style={{ clipPath: 'inset(0 0 50% 0)', color: lesson.accentColor }}
              className="pointer-events-none absolute inset-0 flex items-center justify-center text-[148px] sm:text-[170px] font-black leading-none"
            >
              {targetNum}
            </motion.div>
          )}

          {/* 下半部分 */}
          {bottomPlaced && (
            <motion.div
              initial={{ y: 40, scale: 0.7, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 320, damping: 18 }}
              style={{ clipPath: 'inset(50% 0 0 0)', color: lesson.accentColor }}
              className="pointer-events-none absolute inset-0 flex items-center justify-center text-[148px] sm:text-[170px] font-black leading-none"
            >
              {targetNum}
            </motion.div>
          )}
        </div>

        {/* 底部待拼碎片 或 拼好后展示对应数量物品 */}
        <div className="flex min-h-[120px] w-full items-center justify-center">
          {!completed ? (
            <div className="flex items-center gap-6">
              {!topPlaced && (
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.88 }}
                  onClick={() => handlePlacePiece('top')}
                  className="relative flex h-28 w-28 items-center justify-center rounded-3xl bg-white shadow-md border-b-4 border-[#E5D5C3]"
                >
                  <span
                    style={{ clipPath: 'inset(0 0 50% 0)', color: lesson.accentColor }}
                    className="text-[84px] font-black leading-none translate-y-4"
                  >
                    {targetNum}
                  </span>
                </motion.button>
              )}

              {!bottomPlaced && (
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.88 }}
                  onClick={() => handlePlacePiece('bottom')}
                  className="relative flex h-28 w-28 items-center justify-center rounded-3xl bg-white shadow-md border-b-4 border-[#E5D5C3]"
                >
                  <span
                    style={{ clipPath: 'inset(50% 0 0 0)', color: lesson.accentColor }}
                    className="text-[84px] font-black leading-none -translate-y-4"
                  >
                    {targetNum}
                  </span>
                </motion.button>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <div className="flex flex-wrap justify-center gap-2">
                {Array.from({ length: targetNum }).map((_, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: idx * 0.05 }}
                    className="h-11 w-11 sm:h-12 sm:w-12"
                  >
                    <GardenObjectIcon type={lesson.object.type} />
                  </motion.div>
                ))}
              </div>
              <motion.button
                type="button"
                whileTap={{ scale: 0.93 }}
                onClick={nextPuzzle}
                className="flex min-h-[56px] items-center gap-2 rounded-full bg-[#C9B6E8] px-8 py-2.5 text-lg font-extrabold text-[#472D73] shadow-md border-b-4 border-[#A68FD1]"
              >
                <RotateCcw className="h-5 w-5" />
                <span>拼下一个数字</span>
              </motion.button>
            </div>
          )}
        </div>
      </div>
    </GardenLayout>
  );
}