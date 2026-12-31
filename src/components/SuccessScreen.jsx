import React, { useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';

const SUCCESS_DURATION_MS = 4100;
const CONFETTI_COLORS = ['#E5C58A', '#F7D6DF', '#D987A3', '#F3E2BE', '#792B46', '#FFFDF9'];

export default function SuccessScreen({ onComplete }) {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      onComplete();
    }, SUCCESS_DURATION_MS);

    return () => window.clearTimeout(timer);
  }, [onComplete]);

  const confettiPieces = useMemo(
    () =>
      Array.from({ length: 42 }, (_, idx) => {
        const isRibbon = idx % 3 !== 0;
        return {
          id: idx,
          left: `${4 + ((idx * 23) % 92)}%`,
          width: isRibbon ? 5 + (idx % 3) * 2 : 6,
          height: isRibbon ? 11 + (idx % 4) * 3 : 6,
          color: CONFETTI_COLORS[idx % CONFETTI_COLORS.length],
          dur: 2.9 + (idx % 5) * 0.35,
          delay: (idx % 8) * 0.08,
          drift: (idx % 2 === 0 ? 1 : -1) * (18 + (idx % 5) * 14),
          rot: (idx % 2 === 0 ? 1 : -1) * (280 + (idx % 4) * 110),
          round: !isRibbon,
        };
      }),
    []
  );

  return (
    <motion.section
      className="success-stage"
      aria-label="Correct date celebration"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -18 }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div
        className="success-aura"
        initial={{ scale: 0.65, opacity: 0 }}
        animate={{ scale: 1.08, opacity: 1 }}
        transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
      />

      {/* Refined champagne & blush confetti */}
      <div className="confetti-layer" aria-hidden="true">
        {confettiPieces.map((piece) => (
          <span
            key={piece.id}
            className="confetti-piece"
            style={{
              left: piece.left,
              width: `${piece.width}px`,
              height: `${piece.height}px`,
              backgroundColor: piece.color,
              borderRadius: piece.round ? '50%' : '2px',
              '--c-dur': `${piece.dur}s`,
              '--c-delay': `${piece.delay}s`,
              '--c-drift': `${piece.drift}px`,
              '--c-rot': `${piece.rot}deg`,
            }}
          />
        ))}
      </div>

      <div className="success-content">
        <motion.div
          className="success-check-wrap"
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        >
          <svg width="56" height="56" viewBox="0 0 56 56" fill="none" aria-hidden="true">
            <motion.circle
              cx="28"
              cy="28"
              r="24"
              stroke="#C99E57"
              strokeWidth="1.6"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            />
            <motion.path
              d="M17.5 28.5L24.8 35.8L38.5 21"
              stroke="#792B46"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ delay: 0.38, duration: 0.58, ease: [0.22, 1, 0.36, 1] }}
            />
          </svg>
        </motion.div>

        <motion.h1
          className="success-line-1"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55, duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        >
          Wow, you got it!
        </motion.h1>

        <motion.p
          className="success-line-2"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.15, duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        >
          You remembered.
        </motion.p>

        <motion.p
          className="success-line-3"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.8, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          Some moments really do stay with us.
        </motion.p>
      </div>
    </motion.section>
  );
}
