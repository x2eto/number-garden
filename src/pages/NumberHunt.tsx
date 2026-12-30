import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Volume2 } from 'lucide-react';
import { GardenLayout } from '../components/GardenLayout';
import { BearGuide, type BearMood } from '../components/GardenIllustrations';
import { Celebration } from '../components/Celebration';
import { getLessonById } from '../data/numbers';
import { audioService } from '../services/audioService';
import { useAppStore } from '../stores/useAppStore';
import { bilingual } from '../utils/bilingual';

interface HuntRound {
  target: number;
  choices: number[];
}

function createRound(max: number, excludeTarget?: number): HuntRound {
  const all = Array.from({ length: max }, (_, i) => i + 1);
  const candidates = all.filter((n) => n !== excludeTarget);
  const target = candidates[Math.floor(Math.random() * candidates.length)] ?? 1;

  const distractors = all
    .filter((n) => n !== target)
    .sort(() => Math.random() - 0.5)
    .slice(0, 2);

  const choices = [target, ...distractors].sort(() => Math.random() - 0.5);
  return { target, choices };
}

const CARD_STYLES = [
  'bg-[#A8D8F0] border-[#7EC1E3] text-[#214B63]',
  'bg-[#FFE28A] border-[#E7C254] text-[#5C4115]',
  'bg-[#FFBC91] border-[#EC9A67] text-[#5F2C12]',
];

export function NumberHunt() {
  const difficultyMax = useAppStore((s) => s.settings.difficultyMax);
  const preferredLanguage = useAppStore((s) => s.settings.preferredLanguage);
  const recordMatchAttempt = useAppStore((s) => s.recordMatchAttempt);

  const [round, setRound] = useState<HuntRound>(() => createRound(difficultyMax));
  const [bearMood, setBearMood] = useState<BearMood>('idle');
  const [status, setStatus] = useState<'prompt' | 'correct' | 'wrong'>('prompt');
  const [shakingId, setShakingId] = useState<number | null>(null);
  const [solved, setSolved] = useState(false);

  const targetLesson = getLessonById(round.target);

  const hint = (() => {
    if (status === 'correct') {
      return bilingual(
        preferredLanguage,
        `答对啦！这就是数字 ${round.target}！`,
        `Awesome! That is ${targetLesson.en}!`
      );
    }
    if (status === 'wrong') {
      return bilingual(
        preferredLanguage,
        '我们再听一次吧，找找看！',
        `Let's listen again! Find number ${targetLesson.en}.`
      );
    }
    return bilingual(
      preferredLanguage,
      `宝宝，请找到数字 ${round.target}！`,
      `Baby, can you find number ${targetLesson.en}?`
    );
  })();

  const timersRef = useRef<number[]>([]);
  const mountedRef = useRef(true);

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

  const speakPrompt = useCallback(
    (num: number) => {
      const l = getLessonById(num);
      if (preferredLanguage === 'en-US') {
        audioService.playVoice(`Baby, can you find number ${l.en}?`, 'en-US');
      } else {
        audioService.playVoice(`宝宝，请找到数字${l.zh}！`, 'zh-CN');
      }
    },
    [preferredLanguage]
  );

  useEffect(() => {
    speakPrompt(round.target);
  }, [round, speakPrompt]);

  const handleChoice = (choice: number) => {
    if (solved) return;

    if (choice === round.target) {
      setSolved(true);
      setBearMood('clap');
      setStatus('correct');
      recordMatchAttempt(round.target, true);
      audioService.playEffect('correct');

      // 先等音效响一下，再播报庆祝语；等庆祝语完整播完后再切下一题，
      // 否则下一题的「请找到数字…」会打断庆祝语音，导致播报不完整
      schedule(() => {
        const spoken =
          preferredLanguage === 'en-US'
            ? audioService.playVoice(`Awesome! That is ${targetLesson.en}!`, 'en-US')
            : audioService.playVoice(`太棒了！这就是数字${targetLesson.zh}！`, 'zh-CN');
        void spoken.then(() => {
          if (!mountedRef.current) return;
          const waitThenNextRound = () => {
            if (!mountedRef.current) return;
            // 宝宝主动点小喇叭重听时，等这次播报结束再切下一题，避免把重听语音掐断
            if (audioService.isSpeaking) {
              schedule(waitThenNextRound, 300);
              return;
            }
            setSolved(false);
            setBearMood('idle');
            setStatus('prompt');
            setRound((prev) => createRound(difficultyMax, prev.target));
          };
          schedule(waitThenNextRound, 800);
        });
      }, 280);
    } else {
      // 无红色叉号、无惩罚，温柔提示再听一次
      setShakingId(choice);
      recordMatchAttempt(round.target, false);
      audioService.playEffect('tryAgain');
      setStatus('wrong');
      if (preferredLanguage === 'en-US') {
        audioService.playVoice(
          `Let's listen again! Find number ${targetLesson.en}.`,
          'en-US'
        );
      } else {
        audioService.playVoice(`我们再听一次吧，找数字${targetLesson.zh}！`, 'zh-CN');
      }
      schedule(() => setShakingId(null), 500);
    }
  };

  return (
    <GardenLayout title="寻找数字">
      <Celebration show={solved} />

      <div className="mx-auto flex h-full w-full max-w-2xl flex-col items-center justify-evenly py-2">
        {/* 小熊语音引导区 */}
        <div className="flex flex-col items-center gap-3 text-center">
          <BearGuide
            mood={bearMood}
            size={112}
            onClick={() => speakPrompt(round.target)}
          />
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => {
              audioService.playEffect('click');
              speakPrompt(round.target);
            }}
            className="flex items-center gap-2.5 rounded-3xl bg-white/95 px-6 py-3.5 text-left text-[#4F3A2B] shadow-md border-2 border-[#EFE2CE]"
          >
            <Volume2 className="h-7 w-7 shrink-0 text-[#FF8A65]" />
            <span className="flex flex-col">
              <span className="text-xl font-extrabold leading-snug">{hint.main}</span>
              <span className="text-xs font-bold leading-snug text-[#8A705D]">
                {hint.sub}
              </span>
            </span>
          </motion.button>
        </div>

        {/* 三个大号数字卡片 */}
        <div className="grid w-full grid-cols-3 gap-3 sm:gap-6">
          {round.choices.map((num, idx) => {
            const isCorrectSolved = solved && num === round.target;
            const isShaking = shakingId === num;
            return (
              <motion.button
                key={`${round.target}-${num}`}
                type="button"
                whileTap={{ scale: 0.9 }}
                animate={
                  isCorrectSolved
                    ? { scale: [1, 1.18, 1.08], y: [0, -14, 0] }
                    : isShaking
                    ? { x: [-8, 8, -6, 6, 0] }
                    : { scale: 1, x: 0 }
                }
                transition={{ duration: 0.4 }}
                onClick={() => handleChoice(num)}
                className={`flex min-h-[150px] sm:min-h-[190px] items-center justify-center rounded-[2rem] border-b-[8px] text-[72px] sm:text-[96px] font-black shadow-lg ${
                  CARD_STYLES[idx % CARD_STYLES.length]
                }`}
              >
                {num}
              </motion.button>
            );
          })}
        </div>

        <p className="text-sm font-bold text-[#8A705D] sm:text-base">
          点一点小喇叭，可以再听一遍哦！
        </p>
      </div>
    </GardenLayout>
  );
}