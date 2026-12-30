import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, Volume2 } from 'lucide-react';
import { GardenLayout } from '../components/GardenLayout';
import { GardenObjectIcon } from '../components/GardenIllustrations';
import { getLessonById, NUMBER_LESSONS } from '../data/numbers';
import {
  learnNumberLine,
  learnSentenceLine,
  numberWordLine,
} from '../data/voiceLines';
import { audioService } from '../services/audioService';
import { useAppStore } from '../stores/useAppStore';

const SWIPE_DISTANCE = 60;
const SWIPE_VELOCITY = 500;

export function NumberLearning() {
  const [currentId, setCurrentId] = useState(1);
  const [bouncedIdx, setBouncedIdx] = useState<number | null>(null);
  const recordExposure = useAppStore((s) => s.recordExposure);
  const preferredLanguage = useAppStore((s) => s.settings.preferredLanguage);
  const lesson = getLessonById(currentId);
  /** 刚刚发生过滑动手势时，屏蔽紧随其后的子元素点击，避免滑页时误触发朗读 */
  const draggingRef = useRef(false);

  useEffect(() => {
    recordExposure(currentId);
  }, [currentId, recordExposure]);

  const playZhNumber = () => {
    if (draggingRef.current) return;
    const line = learnNumberLine(lesson.id);
    audioService.playEffect('pop');
    audioService.playVoice(line.text, 'zh-CN', line.clip);
  };

  const playZhSentence = () => {
    if (draggingRef.current) return;
    const line = learnSentenceLine(lesson.id, 'zh-CN');
    audioService.playEffect('click');
    audioService.playVoice(line.text, 'zh-CN', line.clip);
  };

  const playEnSentence = () => {
    if (draggingRef.current) return;
    const line = learnSentenceLine(lesson.id, 'en-US');
    audioService.playEffect('click');
    audioService.playVoice(line.text, 'en-US', line.clip);
  };

  const handleTapObject = (index: number) => {
    if (draggingRef.current) return;
    setBouncedIdx(index);
    audioService.playEffect('pop');
    const line = numberWordLine(index + 1, preferredLanguage);
    audioService.playVoice(line.text, preferredLanguage, line.clip);
    setTimeout(() => setBouncedIdx(null), 450);
  };

  const goPrev = () => {
    audioService.playEffect('click');
    setCurrentId((id) => (id > 1 ? id - 1 : 10));
  };

  const goNext = () => {
    audioService.playEffect('click');
    setCurrentId((id) => (id < 10 ? id + 1 : 1));
  };

  return (
    <GardenLayout
      title="认识数字"
      rightSlot={
        <span className="rounded-full bg-white/90 px-4 py-1.5 text-base font-extrabold text-[#6E5644] shadow-sm border border-[#EADBC8]">
          {currentId} / 10
        </span>
      }
    >
      <div className="mx-auto flex h-full w-full max-w-2xl flex-col items-center justify-between py-1">
        {/* 顶部数字快速条：10 个数字一屏等分展示，避免裁切与横向滚动条 */}
        <div className="grid w-full grid-cols-10 gap-0.5 px-1 py-1 sm:gap-1.5">
          {NUMBER_LESSONS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                audioService.playEffect('click');
                setCurrentId(item.id);
              }}
              className={`flex h-9 min-w-0 items-center justify-center rounded-full text-xs font-extrabold transition sm:h-10 sm:text-sm ${
                item.id === currentId
                  ? 'relative z-10 bg-[#FFBC91] text-[#4F3A2B] scale-110 shadow-sm'
                  : 'bg-white/75 text-[#8B7361]'
              }`}
            >
              {item.id}
            </button>
          ))}
        </div>

        {/* 核心数字与双语卡片（可左右滑动翻页） */}
        <AnimatePresence mode="wait">
          <motion.div
            key={lesson.id}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.2 }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.16}
            dragTransition={{ bounceStiffness: 480, bounceDamping: 32 }}
            onDragStart={() => {
              draggingRef.current = true;
            }}
            onDragEnd={(_, info) => {
              const swipe = info.offset.x;
              const velocity = info.velocity.x;
              window.setTimeout(() => {
                draggingRef.current = false;
              }, 80);
              if (swipe <= -SWIPE_DISTANCE || velocity <= -SWIPE_VELOCITY) {
                goNext();
              } else if (swipe >= SWIPE_DISTANCE || velocity >= SWIPE_VELOCITY) {
                goPrev();
              }
            }}
            className="flex w-full flex-1 flex-col items-center justify-evenly rounded-[2.2rem] bg-white/90 p-4 shadow-md border-4 border-white my-2"
          >
            {/* 大数字 + 双语 */}
            <div className="flex flex-col items-center">
              <motion.button
                type="button"
                whileTap={{ scale: 0.88 }}
                onClick={playZhNumber}
                style={{ color: lesson.accentColor, backgroundColor: lesson.cardBg }}
                className="flex h-32 w-32 sm:h-40 sm:w-40 items-center justify-center rounded-[2rem] text-[84px] sm:text-[108px] font-black leading-none shadow-inner"
              >
                {lesson.id}
              </motion.button>
              <div className="mt-2 text-2xl font-extrabold text-[#4F3A2B] sm:text-3xl">
                {lesson.zh} · {lesson.en}
              </div>
              <div className="text-sm font-bold text-[#8A705D] sm:text-base">
                {lesson.zhPhrase} / {lesson.enPhrase}
              </div>
            </div>

            {/* 物品展示区（点一点也能数） */}
            <div
              className={`flex max-w-md flex-wrap items-center justify-center gap-2 sm:gap-3 rounded-3xl px-4 py-3 ${
                lesson.id > 6 ? 'bg-[#FFFDF8]' : ''
              }`}
            >
              {Array.from({ length: lesson.id }).map((_, idx) => (
                <motion.button
                  key={idx}
                  type="button"
                  whileTap={{ scale: 0.85 }}
                  animate={
                    bouncedIdx === idx ? { y: [0, -16, 0], scale: [1, 1.15, 1] } : {}
                  }
                  onClick={() => handleTapObject(idx)}
                  className={
                    lesson.id <= 4
                      ? 'h-16 w-16 sm:h-20 sm:w-20'
                      : lesson.id <= 7
                      ? 'h-14 w-14 sm:h-16 sm:w-16'
                      : 'h-12 w-12 sm:h-14 sm:w-14'
                  }
                >
                  <GardenObjectIcon type={lesson.object.type} />
                </motion.button>
              ))}
            </div>

            {/* 中英文语音按钮 */}
            <div className="flex w-full max-w-md items-center justify-center gap-3">
              <motion.button
                type="button"
                whileTap={{ scale: 0.93 }}
                onClick={playZhSentence}
                className="flex min-h-[60px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-2xl bg-[#FFE28A] px-4 py-3 text-lg font-extrabold text-[#4F3A2B] shadow-sm border-b-4 border-[#ECC55C]"
              >
                <Volume2 className="h-6 w-6 shrink-0" />
                <span>中文</span>
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.93 }}
                onClick={playEnSentence}
                className="flex min-h-[60px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-2xl bg-[#A8D8F0] px-4 py-3 text-lg font-extrabold text-[#2A536B] shadow-sm border-b-4 border-[#7EC1E3]"
              >
                <Volume2 className="h-6 w-6 shrink-0" />
                <span>English</span>
              </motion.button>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* 底部翻页按钮 */}
        <div className="flex w-full items-center justify-between gap-4 pt-1">
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={goPrev}
            className="flex min-h-[64px] min-w-[110px] items-center justify-center gap-1 rounded-2xl bg-white px-5 text-lg font-extrabold text-[#4F3A2B] shadow-md border-2 border-[#EDE0CE]"
          >
            <ChevronLeft className="h-6 w-6" />
            <span>上一个</span>
          </motion.button>

          <span className="hidden text-sm font-bold text-[#8A705D] sm:inline">
            点一点数字，或左右滑动翻页！
          </span>

          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={goNext}
            className="flex min-h-[64px] min-w-[110px] items-center justify-center gap-1 rounded-2xl bg-[#A8D5A0] px-5 text-lg font-extrabold text-[#2F5729] shadow-md border-b-4 border-[#82BE78]"
          >
            <span>下一个</span>
            <ChevronRight className="h-6 w-6" />
          </motion.button>
        </div>
      </div>
    </GardenLayout>
  );
}
