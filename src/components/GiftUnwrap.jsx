import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';

/**
 * Multi-stage realistic 3D-layered gift unwrapping choreography:
 * Phase 0 ('idle'):    Closed blush/ivory keepsake box with wine-red satin ribbon & bow
 * Phase 1 ('shake'):   Gentle excited box shake
 * Phase 2 ('ribbon'):  Bow lifts & separates, satin cross-ribbon loosens and falls away
 * Phase 3 ('lid'):     Lid lifts smoothly upward and tilts backward in 3D space
 * Phase 4 ('glow'):    Warm golden radiance & delicate stardust spill upward from inside
 * → Automatically transitions into SurpriseVideo once complete
 */
export default function GiftUnwrap({ onStartUnwrap, onUnwrapped }) {
  const [phase, setPhase] = useState('idle');
  const timersRef = useRef([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const dustMotes = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        id: i,
        left: `${10 + ((i * 37) % 80)}%`,
        top: `${12 + ((i * 53) % 72)}%`,
        size: 2 + (i % 3) * 1.1,
        dur: 5.5 + (i % 4) * 1.4,
        delay: (i % 6) * 0.5,
      })),
    []
  );

  const burstParticles = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => {
        const angle = -Math.PI * 0.88 + (i / 23) * Math.PI * 0.76;
        const dist = 110 + (i % 5) * 42;
        return {
          id: i,
          x: Math.cos(angle) * dist,
          y: Math.sin(angle) * dist - 40,
          size: 3 + (i % 3) * 1.8,
          delay: (i % 6) * 0.055,
          color: i % 3 === 0 ? '#FFF7E4' : i % 2 === 0 ? '#D5AF72' : '#F4D7DD',
        };
      }),
    []
  );

  const handleUnwrap = () => {
    if (phase !== 'idle') return;
    if (onStartUnwrap) onStartUnwrap();
    setPhase('shake');

    const schedule = (fn, ms) => {
      const id = window.setTimeout(fn, ms);
      timersRef.current.push(id);
    };

    schedule(() => setPhase('ribbon'), 540);
    schedule(() => setPhase('lid'), 1280);
    schedule(() => setPhase('glow'), 1880);
    schedule(() => {
      onUnwrapped();
    }, 3150);
  };

  const ribbonGone = phase === 'ribbon' || phase === 'lid' || phase === 'glow';
  const lidOpen = phase === 'lid' || phase === 'glow';
  const showGlow = phase === 'glow';

  return (
    <motion.section
      className="gift-stage"
      aria-label="Unwrap your gift"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Subtle ambient rose lighting */}
      <div className="gift-ambient-top" aria-hidden="true" />
      <div className="gift-ambient-floor" aria-hidden="true" />

      {/* Sparse golden dust motes */}
      <div className="gift-dust-layer" aria-hidden="true">
        {dustMotes.map((d) => (
          <span
            key={d.id}
            className="gift-dust-dot"
            style={{
              left: d.left,
              top: d.top,
              width: `${d.size}px`,
              height: `${d.size}px`,
              '--sp-dur': `${d.dur}s`,
              '--sp-delay': `${d.delay}s`,
            }}
          />
        ))}
      </div>

      {/* Header copy */}
      <motion.div
        className="gift-heading-block"
        animate={lidOpen ? { opacity: 0.25, y: -14 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <p className="gift-kicker">A Special Surprise</p>
        <h1 className="gift-title">A Little Gift for You</h1>
        <p className="gift-subtitle">Go on… unwrap it.</p>
      </motion.div>

      {/* Interactive 3D-layered Gift Box */}
      <div className="gift-box-area">
        <motion.button
          type="button"
          className={`gift-interactive ${phase !== 'idle' ? 'gift-interactive--busy' : ''}`}
          onClick={handleUnwrap}
          disabled={phase !== 'idle'}
          aria-label="Tap the gift to open"
          animate={
            phase === 'shake'
              ? {
                  rotate: [0, -3.5, 3.8, -3.0, 2.5, -1.2, 0],
                  scale: [1, 1.02, 1.01, 1.03, 1.01, 1],
                }
              : { rotate: 0, scale: 1 }
          }
          transition={
            phase === 'shake'
              ? { duration: 0.54, ease: 'easeInOut' }
              : { duration: 0.4 }
          }
          whileHover={phase === 'idle' ? { y: -6, transition: { duration: 0.35 } } : undefined}
        >
          {/* Ground contact shadow */}
          <motion.div
            className="gift-shadow"
            animate={showGlow ? { scale: 1.18, opacity: 0.32 } : { scale: 1, opacity: 0.55 }}
            transition={{ duration: 0.9 }}
            aria-hidden="true"
          />

          {/* Warm golden light beam radiating from inside when lid opens */}
          <motion.div
            className="gift-inner-light"
            aria-hidden="true"
            initial={{ opacity: 0, scaleY: 0.15 }}
            animate={
              lidOpen
                ? { opacity: showGlow ? 1 : 0.72, scaleY: showGlow ? 1.5 : 0.9 }
                : { opacity: 0, scaleY: 0.15 }
            }
            transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
          />

          {/* Golden burst particles released from open box */}
          {lidOpen && (
            <div className="gift-burst-layer" aria-hidden="true">
              {burstParticles.map((p) => (
                <motion.span
                  key={p.id}
                  className="gift-burst-dot"
                  style={{
                    width: `${p.size}px`,
                    height: `${p.size}px`,
                    backgroundColor: p.color,
                    boxShadow: `0 0 12px ${p.color}`,
                  }}
                  initial={{ opacity: 0, x: 0, y: 0, scale: 0.4 }}
                  animate={{
                    opacity: [0, 1, 0.9, 0],
                    x: p.x,
                    y: p.y,
                    scale: [0.5, 1.25, 0.3],
                  }}
                  transition={{
                    duration: 1.35,
                    delay: p.delay,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                />
              ))}
            </div>
          )}

          {/* Box Body (Blush & warm ivory textured paper with subtle side shadow depth) */}
          <div className="gift-body">
            <div className="gift-interior-glow" aria-hidden="true" />
            <div className="gift-paper-texture" aria-hidden="true" />
            <div className="gift-gold-frame" aria-hidden="true" />

            {/* Vertical satin ribbon wrapping the front */}
            <motion.div
              className="gift-ribbon-v"
              aria-hidden="true"
              animate={
                ribbonGone
                  ? { y: 120, rotate: 8, opacity: 0, scaleY: 0.7 }
                  : { y: 0, rotate: 0, opacity: 1, scaleY: 1 }
              }
              transition={{ duration: 0.78, ease: [0.45, 0, 0.75, 0.4] }}
            />

            {/* Horizontal satin belly band loosening sideways */}
            <motion.div
              className="gift-ribbon-h"
              aria-hidden="true"
              animate={
                ribbonGone
                  ? { y: 92, x: -24, rotate: -6, opacity: 0 }
                  : { y: 0, x: 0, rotate: 0, opacity: 1 }
              }
              transition={{ duration: 0.72, delay: 0.08, ease: [0.45, 0, 0.75, 0.4] }}
            />
          </div>

          {/* Box Lid (lifts smoothly upward and tilts back with 3D perspective) */}
          <motion.div
            className="gift-lid"
            aria-hidden="true"
            animate={
              lidOpen
                ? {
                    y: -158,
                    x: 28,
                    rotateZ: 14,
                    rotateX: 28,
                    opacity: showGlow ? 0.14 : 0.92,
                  }
                : { y: 0, x: 0, rotateZ: 0, rotateX: 0, opacity: 1 }
            }
            transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="gift-paper-texture" />
            <div className="gift-lid-trim" />
            <motion.div
              className="gift-lid-ribbon"
              animate={ribbonGone ? { opacity: 0, scaleX: 1.35 } : { opacity: 1, scaleX: 1 }}
              transition={{ duration: 0.45 }}
            />
          </motion.div>

          {/* Sculpted Wine-Red Satin Ribbon Bow separating upward on open */}
          <motion.div
            className="gift-bow"
            aria-hidden="true"
            animate={
              ribbonGone
                ? { y: -145, rotate: -18, scale: 0.86, opacity: 0 }
                : { y: 0, rotate: 0, scale: 1, opacity: 1 }
            }
            transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
          >
            <svg viewBox="0 0 180 86" width="100%" height="100%" fill="none">
              <defs>
                <linearGradient id="bowLoopL" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#893150" />
                  <stop offset="50%" stopColor="#5C1F34" />
                  <stop offset="100%" stopColor="#350E1C" />
                </linearGradient>
                <linearGradient id="bowLoopR" x1="1" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#923857" />
                  <stop offset="50%" stopColor="#5C1F34" />
                  <stop offset="100%" stopColor="#350E1C" />
                </linearGradient>
                <linearGradient id="bowGold" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#F2DCB0" />
                  <stop offset="100%" stopColor="#B88E4A" />
                </linearGradient>
              </defs>

              {/* Soft inner trailing ribbon tails */}
              <path d="M84 56 C 68 70, 56 76, 42 82 L 54 84 C 66 77, 78 68, 90 58 Z" fill="#461626" />
              <path d="M96 56 C 112 70, 124 76, 138 82 L 126 84 C 114 77, 102 68, 90 58 Z" fill="#461626" />

              {/* Left sculpted satin loop */}
              <motion.g
                style={{ transformOrigin: '90px 54px' }}
                animate={ribbonGone ? { rotate: -26, x: -24 } : { rotate: 0, x: 0 }}
                transition={{ duration: 0.6 }}
              >
                <path
                  d="M89 55 C 58 8, 12 18, 22 44 C 28 60, 62 62, 89 55 Z"
                  fill="url(#bowLoopL)"
                  stroke="url(#bowGold)"
                  strokeWidth="1.2"
                />
                <path
                  d="M82 52 C 62 28, 38 28, 36 42"
                  stroke="rgba(255, 240, 232, 0.28)"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </motion.g>

              {/* Right sculpted satin loop */}
              <motion.g
                style={{ transformOrigin: '90px 54px' }}
                animate={ribbonGone ? { rotate: 26, x: 24 } : { rotate: 0, x: 0 }}
                transition={{ duration: 0.6 }}
              >
                <path
                  d="M91 55 C 122 8, 168 18, 158 44 C 152 60, 118 62, 91 55 Z"
                  fill="url(#bowLoopR)"
                  stroke="url(#bowGold)"
                  strokeWidth="1.2"
                />
                <path
                  d="M98 52 C 118 28, 142 28, 144 42"
                  stroke="rgba(255, 240, 232, 0.28)"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </motion.g>

              {/* Center silk knot */}
              <rect
                x="78"
                y="42"
                width="24"
                height="20"
                rx="7"
                fill="url(#bowLoopL)"
                stroke="url(#bowGold)"
                strokeWidth="1.3"
              />
            </svg>
          </motion.div>
        </motion.button>
      </div>

      {/* Subtle instruction prompt */}
      <motion.p
        className="gift-instruction"
        animate={phase !== 'idle' ? { opacity: 0 } : { opacity: [0.65, 1, 0.65] }}
        transition={
          phase !== 'idle'
            ? { duration: 0.3 }
            : { duration: 2.8, repeat: Infinity, ease: 'easeInOut' }
        }
      >
        Tap the gift to open
      </motion.p>

      {/* Final expanding warm golden veil leading smoothly into the video */}
      <motion.div
        className="gift-portal-veil"
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={showGlow ? { opacity: 1 } : { opacity: 0 }}
        transition={{ delay: 0.45, duration: 0.78, ease: [0.22, 1, 0.36, 1] }}
      />
    </motion.section>
  );
}
