import { AnimatePresence, motion } from 'motion/react';

const PARTICLES = [
  { x: -110, y: -90, color: '#FFE28A', delay: 0 },
  { x: 110, y: -85, color: '#FFBC91', delay: 0.05 },
  { x: -80, y: 70, color: '#A8D8F0', delay: 0.08 },
  { x: 95, y: 65, color: '#C9B6E8', delay: 0.04 },
  { x: 0, y: -120, color: '#A8D5A0', delay: 0.02 },
  { x: -135, y: -10, color: '#FFE28A', delay: 0.07 },
  { x: 135, y: -10, color: '#FF9EBB', delay: 0.06 },
];

export function Celebration({ show }: { show: boolean }) {
  return (
    <AnimatePresence>
      {show && (
        <div className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center overflow-hidden">
          {PARTICLES.map((p, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 1, scale: 0.3, x: 0, y: 0, rotate: 0 }}
              animate={{
                opacity: [1, 1, 0],
                scale: [0.4, 1.3, 0.8],
                x: p.x,
                y: p.y,
                rotate: idx % 2 === 0 ? 180 : -180,
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.9, delay: p.delay, ease: 'easeOut' }}
              className="absolute"
            >
              <svg width="36" height="36" viewBox="0 0 36 36">
                <polygon
                  points="18,2 22,13 34,14 25,22 27,34 18,28 9,34 11,22 2,14 14,13"
                  fill={p.color}
                />
              </svg>
            </motion.div>
          ))}
        </div>
      )}
    </AnimatePresence>
  );
}