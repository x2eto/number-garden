import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { BearGuide, type BearMood } from './GardenIllustrations';

interface BearTipCardProps {
  main: string;
  sub: string;
  /** 未传 icon 时展示小熊引导图标 */
  mood?: BearMood;
  iconSize?: number;
  /** 覆盖默认小熊图标（如「寻找数字」里的语音重播喇叭） */
  icon?: ReactNode;
  /** 传入后渲染为可点击按钮 */
  onClick?: () => void;
  className?: string;
}

/**
 * 儿童游戏页顶部引导提示卡：
 * - 宽度撑满内容区（不随文案长度左右抖动），图标不被压缩
 * - 卡片固定最小高度（两行主文案的余量）+ 文本组垂直居中：主文案折行时卡片不跳动，单行时副行紧贴主行
 * - 主文案 text-balance 均衡折行（避免孤字），副文案单行截断（避免长英文溢出卡片）
 */
export function BearTipCard({
  main,
  sub,
  mood = 'idle',
  iconSize = 62,
  icon,
  onClick,
  className = '',
}: BearTipCardProps) {
  const content = (
    <>
      <span className="flex shrink-0 items-center justify-center">
        {icon ?? <BearGuide mood={mood} size={iconSize} />}
      </span>
      <span className="min-w-0 flex-1 text-left">
        <span className="block text-balance text-[clamp(15px,4.2vw,20px)] font-extrabold leading-snug text-[#4F3A2B]">
          {main}
        </span>
        <span className="mt-1 block truncate text-[clamp(10px,3vw,12px)] font-bold leading-tight text-[#8A705D]">
          {sub}
        </span>
      </span>
    </>
  );

  // min-h 固定为「主文案两行 + 副行」的总高：一行/两行时卡片高度不变，下方游戏区不跳动；
  // 文本组通过 items-center 垂直居中，主副行距紧凑。
  const baseClass = `flex min-h-[84px] w-full max-w-md items-center gap-3 rounded-3xl border-2 border-[#EFE2CE] bg-white/90 px-5 py-2.5 text-left shadow-sm sm:min-h-[96px] ${className}`;

  if (onClick) {
    return (
      <motion.button
        type="button"
        whileTap={{ scale: 0.94 }}
        onClick={onClick}
        className={baseClass}
      >
        {content}
      </motion.button>
    );
  }

  return <div className={baseClass}>{content}</div>;
}
