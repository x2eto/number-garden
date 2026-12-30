import { motion } from 'motion/react';
import type { GardenObjectType } from '../data/numbers';

export type BearMood = 'idle' | 'happy' | 'clap' | 'sleep';

export function BearGuide({
  mood = 'idle',
  size = 110,
  onClick,
}: {
  mood?: BearMood;
  size?: number;
  onClick?: () => void;
}) {
  const isClapping = mood === 'clap';
  const isHappy = mood === 'happy' || mood === 'clap';
  const isSleep = mood === 'sleep';

  return (
    <motion.div
      onClick={onClick}
      whileTap={onClick ? { scale: 0.9 } : undefined}
      animate={
        isClapping
          ? { y: [0, -10, 0], rotate: [-3, 3, -3, 0] }
          : isSleep
          ? { y: [0, 2, 0] }
          : { y: [0, -4, 0] }
      }
      transition={{
        repeat: Infinity,
        duration: isClapping ? 0.65 : 2.6,
        ease: 'easeInOut',
      }}
      style={{ width: size, height: size }}
      className={onClick ? 'cursor-pointer select-none' : 'select-none'}
    >
      <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-sm">
        {/* 耳朵 */}
        <circle cx="48" cy="52" r="24" fill="#D5955E" />
        <circle cx="48" cy="52" r="13" fill="#F6C9A3" />
        <circle cx="152" cy="52" r="24" fill="#D5955E" />
        <circle cx="152" cy="52" r="13" fill="#F6C9A3" />

        {/* 身体 */}
        <ellipse cx="100" cy="158" rx="48" ry="36" fill="#D5955E" />
        <ellipse cx="100" cy="162" rx="28" ry="24" fill="#FDE5CD" />

        {/* 头部 */}
        <circle cx="100" cy="100" r="60" fill="#DF9E67" />

        {/* 腮红 */}
        <circle cx="60" cy="110" r="10" fill="#FF9E8A" opacity="0.55" />
        <circle cx="140" cy="110" r="10" fill="#FF9E8A" opacity="0.55" />

        {/* 嘴鼻区 */}
        <ellipse cx="100" cy="116" rx="28" ry="22" fill="#FFF0DF" />
        <ellipse cx="100" cy="107" rx="10" ry="7" fill="#523724" />

        {/* 眼睛 */}
        {isSleep ? (
          <>
            <path d="M68 92 Q78 99 88 92" fill="none" stroke="#4A3222" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M112 92 Q122 99 132 92" fill="none" stroke="#4A3222" strokeWidth="4.5" strokeLinecap="round" />
          </>
        ) : isHappy ? (
          <>
            <path d="M68 94 Q78 82 88 94" fill="none" stroke="#4A3222" strokeWidth="5" strokeLinecap="round" />
            <path d="M112 94 Q122 82 132 94" fill="none" stroke="#4A3222" strokeWidth="5" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="77" cy="91" r="7" fill="#4A3222" />
            <circle cx="79" cy="88" r="2.2" fill="#FFFFFF" />
            <circle cx="123" cy="91" r="7" fill="#4A3222" />
            <circle cx="125" cy="88" r="2.2" fill="#FFFFFF" />
          </>
        )}

        {/* 嘴巴 */}
        {isHappy ? (
          <path d="M88 120 Q100 135 112 120 Z" fill="#EF767A" stroke="#523724" strokeWidth="3.5" strokeLinejoin="round" />
        ) : isSleep ? (
          <circle cx="100" cy="124" r="4.5" fill="#523724" opacity="0.8" />
        ) : (
          <path d="M90 121 Q100 130 110 121" fill="none" stroke="#523724" strokeWidth="4" strokeLinecap="round" />
        )}

        {/* 小手 */}
        <motion.ellipse
          cx="46"
          cy="148"
          rx="16"
          ry="12"
          fill="#C98750"
          animate={isClapping ? { x: [0, 22, 0], y: [0, -14, 0] } : { rotate: 0 }}
          transition={{ repeat: Infinity, duration: 0.4 }}
        />
        <motion.ellipse
          cx="154"
          cy="148"
          rx="16"
          ry="12"
          fill="#C98750"
          animate={isClapping ? { x: [0, -22, 0], y: [0, -14, 0] } : { rotate: 0 }}
          transition={{ repeat: Infinity, duration: 0.4 }}
        />
      </svg>
    </motion.div>
  );
}

export type GameEntryKind = 'learn' | 'counting' | 'find' | 'puzzle';

/** 首页四个游戏入口的“玩法预览”插画：宝宝不识字也能凭画面猜出玩法 */
export function GameEntryArt({ kind }: { kind: GameEntryKind }) {
  if (kind === 'learn') {
    return (
      <svg viewBox="0 0 124 56" className="h-full w-full" aria-hidden="true">
        <g
          fontFamily="'Nunito', 'PingFang SC', 'Microsoft YaHei', sans-serif"
          fontWeight="900"
          textAnchor="middle"
        >
          <text x="26" y="43" fontSize="40" fill="#FF8A65" transform="rotate(-10 26 30)">
            1
          </text>
          <text x="62" y="41" fontSize="44" fill="#F59E0B" transform="rotate(5 62 28)">
            2
          </text>
          <text x="98" y="43" fontSize="40" fill="#2E9BD6" transform="rotate(-6 98 30)">
            3
          </text>
        </g>
      </svg>
    );
  }

  if (kind === 'counting') {
    return (
      <div className="flex h-full items-end justify-center gap-0.5" aria-hidden="true">
        <div className="h-12 w-12 -scale-x-100">
          <GardenObjectIcon type="duck" />
        </div>
        <div className="h-12 w-12">
          <GardenObjectIcon type="duck" />
        </div>
      </div>
    );
  }

  if (kind === 'find') {
    return (
      <svg viewBox="0 0 124 56" className="h-full w-full" aria-hidden="true">
        <circle cx="26" cy="15" r="9" fill="#D5955E" />
        <circle cx="26" cy="15" r="4.5" fill="#F6C9A3" />
        <circle cx="52" cy="13" r="9" fill="#D5955E" />
        <circle cx="52" cy="13" r="4.5" fill="#F6C9A3" />
        <circle cx="39" cy="31" r="21" fill="#DF9E67" />
        <ellipse cx="39" cy="38" rx="11" ry="8.5" fill="#FFF0DF" />
        <ellipse cx="39" cy="35" rx="4.2" ry="3" fill="#523724" />
        <circle cx="30" cy="27" r="3" fill="#4A3222" />
        <circle cx="48" cy="27" r="3" fill="#4A3222" />
        <line
          x1="92"
          y1="40"
          x2="110"
          y2="52"
          stroke="#B88A64"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <circle cx="82" cy="28" r="18" fill="#EDF7FC" stroke="#B88A64" strokeWidth="4.5" />
        <circle cx="75" cy="20" r="3.2" fill="#FFFFFF" opacity="0.9" />
        <text
          x="82"
          y="38"
          textAnchor="middle"
          fontSize="26"
          fontWeight="900"
          fill="#B5541F"
          fontFamily="'Nunito', 'PingFang SC', sans-serif"
        >
          2
        </text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 124 56" className="h-full w-full" aria-hidden="true">
      <rect x="26" y="5" width="32" height="32" rx="8" fill="#FFE28A" />
      <circle cx="59" cy="21" r="8" fill="#FFE28A" />
      <circle cx="36" cy="15" r="3" fill="#FFF6D6" opacity="0.9" />
      <rect x="68" y="21" width="32" height="32" rx="8" fill="#FF9EBB" />
      <circle cx="67" cy="37" r="8" fill="#FF9EBB" />
      <circle cx="78" cy="31" r="3" fill="#FFD3E0" opacity="0.9" />
    </svg>
  );
}

export function GardenObjectIcon({
  type,
  className = 'w-full h-full',
}: {
  type: GardenObjectType;
  className?: string;
}) {
  switch (type) {
    case 'rabbit':
      return (
        <svg viewBox="0 0 120 120" className={className}>
          <ellipse cx="42" cy="30" rx="11" ry="26" fill="#FFFFFF" stroke="#E2D5C8" strokeWidth="3" />
          <ellipse cx="42" cy="32" rx="5" ry="16" fill="#FFB5C2" />
          <ellipse cx="78" cy="30" rx="11" ry="26" fill="#FFFFFF" stroke="#E2D5C8" strokeWidth="3" />
          <ellipse cx="78" cy="32" rx="5" ry="16" fill="#FFB5C2" />
          <circle cx="60" cy="72" r="34" fill="#FFFFFF" stroke="#E2D5C8" strokeWidth="3" />
          <circle cx="47" cy="68" r="4.5" fill="#4A3525" />
          <circle cx="73" cy="68" r="4.5" fill="#4A3525" />
          <ellipse cx="60" cy="76" rx="5" ry="3.5" fill="#FF8DA1" />
          <circle cx="38" cy="77" r="6" fill="#FFD1DC" />
          <circle cx="82" cy="77" r="6" fill="#FFD1DC" />
          <path d="M53 83 Q60 89 67 83" fill="none" stroke="#4A3525" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'duck':
      return (
        <svg viewBox="0 0 120 120" className={className}>
          <ellipse cx="62" cy="80" rx="34" ry="25" fill="#FFE066" stroke="#F4B400" strokeWidth="2.5" />
          <circle cx="52" cy="46" r="24" fill="#FFE066" stroke="#F4B400" strokeWidth="2.5" />
          <path d="M22 48 Q32 42 36 52 Q26 58 22 48 Z" fill="#FF8C42" />
          <circle cx="46" cy="41" r="4" fill="#4A3525" />
          <circle cx="47" cy="39.5" r="1.3" fill="#FFF" />
          <ellipse cx="68" cy="79" rx="16" ry="10" fill="#FFD23F" />
          <path d="M50 104 L46 112 M68 104 L64 112" stroke="#FF8C42" strokeWidth="4.5" strokeLinecap="round" />
        </svg>
      );
    case 'apple':
      return (
        <svg viewBox="0 0 120 120" className={className}>
          <path d="M60 32 Q62 16 70 14" fill="none" stroke="#7A5230" strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="75" cy="23" rx="14" ry="7" transform="rotate(-20 75 23)" fill="#88D47C" />
          <path
            d="M60 36 C38 26 20 44 22 68 C24 94 42 106 55 103 C59 102 61 102 65 103 C78 106 96 94 98 68 C100 44 82 26 60 36 Z"
            fill="#FF6B6B"
            stroke="#E04F4F"
            strokeWidth="2.5"
          />
          <ellipse cx="40" cy="54" rx="6" ry="12" transform="rotate(20 40 54)" fill="#FFA8A8" opacity="0.65" />
        </svg>
      );
    case 'balloon':
      return (
        <svg viewBox="0 0 120 120" className={className}>
          <path d="M60 84 Q54 98 62 114" fill="none" stroke="#B89F8D" strokeWidth="3" strokeLinecap="round" />
          <polygon points="60,79 54,87 66,87" fill="#4FC3F7" />
          <ellipse cx="60" cy="48" rx="30" ry="34" fill="#6ECBF5" stroke="#39A9DB" strokeWidth="2.5" />
          <ellipse cx="46" cy="36" rx="7" ry="12" transform="rotate(20 46 36)" fill="#BCEBFF" opacity="0.7" />
        </svg>
      );
    case 'star':
      return (
        <svg viewBox="0 0 120 120" className={className}>
          <polygon
            points="60,14 73,42 104,46 81,68 87,99 60,84 33,99 39,68 16,46 47,42"
            fill="#FFD95A"
            stroke="#F4B400"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <circle cx="51" cy="58" r="3.5" fill="#4A3525" />
          <circle cx="69" cy="58" r="3.5" fill="#4A3525" />
          <path d="M54 66 Q60 72 66 66" fill="none" stroke="#4A3525" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'fish':
      return (
        <svg viewBox="0 0 120 120" className={className}>
          <polygon points="84,60 108,40 108,80" fill="#70C1FF" stroke="#3D9BE9" strokeWidth="2.5" strokeLinejoin="round" />
          <ellipse cx="54" cy="60" rx="36" ry="25" fill="#89CEFF" stroke="#3D9BE9" strokeWidth="2.5" />
          <path d="M54 35 Q62 20 68 37" fill="#70C1FF" />
          <circle cx="34" cy="55" r="5" fill="#4A3525" />
          <circle cx="35.5" cy="53.5" r="1.6" fill="#FFF" />
          <path d="M24 67 Q32 72 38 66" fill="none" stroke="#3D9BE9" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M54 44 Q62 60 54 76" fill="none" stroke="#E0F4FF" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'flower':
      return (
        <svg viewBox="0 0 120 120" className={className}>
          <path d="M60 66 L60 110" stroke="#7BC96F" strokeWidth="6" strokeLinecap="round" />
          <ellipse cx="46" cy="92" rx="12" ry="6" transform="rotate(-25 46 92)" fill="#7BC96F" />
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <circle
              key={deg}
              cx={60 + 22 * Math.cos((deg * Math.PI) / 180)}
              cy={48 + 22 * Math.sin((deg * Math.PI) / 180)}
              r="14"
              fill="#FF9EBB"
            />
          ))}
          <circle cx="60" cy="48" r="14" fill="#FFE066" />
          <circle cx="55" cy="46" r="2.5" fill="#4A3525" />
          <circle cx="65" cy="46" r="2.5" fill="#4A3525" />
          <path d="M56 52 Q60 56 64 52" fill="none" stroke="#4A3525" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'butterfly':
      return (
        <svg viewBox="0 0 120 120" className={className}>
          <ellipse cx="38" cy="46" rx="22" ry="18" transform="rotate(-20 38 46)" fill="#C9B6E8" stroke="#9F7AEA" strokeWidth="2.5" />
          <ellipse cx="82" cy="46" rx="22" ry="18" transform="rotate(20 82 46)" fill="#C9B6E8" stroke="#9F7AEA" strokeWidth="2.5" />
          <ellipse cx="42" cy="76" rx="16" ry="14" transform="rotate(15 42 76)" fill="#E3D5FA" stroke="#9F7AEA" strokeWidth="2.5" />
          <ellipse cx="78" cy="76" rx="16" ry="14" transform="rotate(-15 78 76)" fill="#E3D5FA" stroke="#9F7AEA" strokeWidth="2.5" />
          <rect x="55" y="34" width="10" height="54" rx="5" fill="#5D4777" />
          <path d="M57 35 Q48 20 42 22 M63 35 Q72 20 78 22" fill="none" stroke="#5D4777" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'orange':
      return (
        <svg viewBox="0 0 120 120" className={className}>
          <ellipse cx="68" cy="24" rx="13" ry="7" transform="rotate(-25 68 24)" fill="#7BC96F" />
          <circle cx="60" cy="66" r="35" fill="#FFA94D" stroke="#F76707" strokeWidth="2.5" />
          <ellipse cx="44" cy="52" rx="6" ry="10" transform="rotate(25 44 52)" fill="#FFD8A8" opacity="0.6" />
          <circle cx="74" cy="78" r="2.2" fill="#E8590C" opacity="0.5" />
          <circle cx="64" cy="84" r="2.2" fill="#E8590C" opacity="0.5" />
        </svg>
      );
    case 'candy':
      return (
        <svg viewBox="0 0 120 120" className={className}>
          <polygon points="28,60 12,44 12,76" fill="#FF9EBB" stroke="#EC4899" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="92,60 108,44 108,76" fill="#FF9EBB" stroke="#EC4899" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="28" y="36" width="64" height="48" rx="24" fill="#6EE7B7" stroke="#10B981" strokeWidth="2.5" />
          <path d="M46 38 Q54 60 46 82 M64 38 Q72 60 64 82" fill="none" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" opacity="0.7" />
        </svg>
      );
  }
}