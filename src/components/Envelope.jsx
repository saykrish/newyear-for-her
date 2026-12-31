import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

export default function Envelope({ isOpening, onOpen }) {
  const [flapOpen, setFlapOpen] = useState(false);
  const [letterRise, setLetterRise] = useState(false);

  useEffect(() => {
    if (!isOpening) return undefined;

    const t1 = window.setTimeout(() => setFlapOpen(true), 220);
    const t2 = window.setTimeout(() => setLetterRise(true), 880);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [isOpening]);

  const handleActivate = () => {
    if (!isOpening) onOpen();
  };

  return (
    <motion.div
      className={`envelope-scene ${isOpening ? 'envelope-scene--opening' : ''}`}
      onClick={handleActivate}
      onKeyDown={(e) => {
        if (!isOpening && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onOpen();
        }
      }}
      role="button"
      tabIndex={isOpening ? -1 : 0}
      aria-label="Open the letter envelope"
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: isOpening ? 1.03 : 1 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      whileHover={isOpening ? undefined : { y: -5, transition: { duration: 0.4 } }}
    >
      <div className="envelope-shadow" aria-hidden="true" />

      <div className="envelope-shell">
        {/* Back wall & blush cotton liner */}
        <div className="envelope-back" aria-hidden="true">
          <div className="envelope-liner" />
        </div>

        {/* Folded parchment letter rising out of the pocket */}
        <motion.div
          className="envelope-letter-sheet"
          aria-hidden="true"
          initial={{ y: 0, scale: 0.98 }}
          animate={
            letterRise
              ? { y: -158, scale: 1.05, boxShadow: '0 26px 56px rgba(74, 25, 42, 0.2)' }
              : { y: 0, scale: 0.98 }
          }
          transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="envelope-letter-preview-kicker">My Love,</p>
          <div className="envelope-letter-lines">
            <span />
            <span />
            <span />
            <span />
            <span />
          </div>
        </motion.div>

        {/* Front cotton-paper pocket triangles (left, right, bottom) */}
        <div className="envelope-front" aria-hidden="true">
          <svg viewBox="0 0 370 240" preserveAspectRatio="none">
            <defs>
              <linearGradient id="envLeft" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FBF3E9" />
                <stop offset="100%" stopColor="#EFE1D1" />
              </linearGradient>
              <linearGradient id="envRight" x1="1" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F8EEE3" />
                <stop offset="100%" stopColor="#EBDBC8" />
              </linearGradient>
              <linearGradient id="envBottom" x1="0.5" y1="0" x2="0.5" y2="1">
                <stop offset="0%" stopColor="#FFFBF5" />
                <stop offset="100%" stopColor="#F2E4D4" />
              </linearGradient>
            </defs>
            <polygon points="0,0 185,128 0,240" fill="url(#envLeft)" stroke="#E3D2BF" strokeWidth="0.6" />
            <polygon points="370,0 185,128 370,240" fill="url(#envRight)" stroke="#E3D2BF" strokeWidth="0.6" />
            <polygon points="0,240 185,112 370,240" fill="url(#envBottom)" stroke="#DFCEB9" strokeWidth="0.8" />
          </svg>
        </div>

        {/* Hinged top triangular flap */}
        <motion.div
          className="envelope-flap"
          style={{ zIndex: flapOpen ? 1 : 4 }}
          initial={{ rotateX: 0 }}
          animate={{ rotateX: flapOpen ? 176 : 0 }}
          transition={{ duration: 0.92, ease: [0.32, 0.72, 0.24, 1] }}
          aria-hidden="true"
        >
          <svg viewBox="0 0 370 140" preserveAspectRatio="none">
            <defs>
              <linearGradient id="envFlap" x1="0.5" y1="0" x2="0.5" y2="1">
                <stop offset="0%" stopColor="#FFFDF9" />
                <stop offset="100%" stopColor="#F1E2D0" />
              </linearGradient>
            </defs>
            <polygon points="0,0 370,0 185,138" fill="url(#envFlap)" stroke="#E2D1BC" strokeWidth="0.9" />
          </svg>
        </motion.div>

        {/* Champagne-gold wax seal */}
        <motion.div
          className="wax-seal"
          aria-hidden="true"
          animate={
            isOpening
              ? { opacity: 0, scale: 1.18, y: -12 }
              : { opacity: 1, scale: 1, y: 0 }
          }
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
        >
          2027
        </motion.div>
      </div>
    </motion.div>
  );
}
