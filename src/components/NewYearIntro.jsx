import React, { useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

const INTRO_DURATION_MS = 8200;

const BALLOON_PALETTES = [
  {
    bg: 'radial-gradient(circle at 32% 28%, #FFFDF9 0%, #F9DCE5 42%, #E2A3B8 82%, #CA829B 100%)',
    knot: '#CA829B',
  },
  {
    bg: 'radial-gradient(circle at 32% 28%, #FFFDF6 0%, #F4E2BE 40%, #DEC087 82%, #BA9658 100%)',
    knot: '#BA9658',
  },
  {
    bg: 'radial-gradient(circle at 34% 26%, #FFFFFF 0%, #FBF2E6 46%, #E8D9C8 86%, #CDBBA6 100%)',
    knot: '#C4B19C',
  },
  {
    bg: 'radial-gradient(circle at 32% 28%, #FFF5F8 0%, #E7B2C4 42%, #C97F99 84%, #9F5A73 100%)',
    knot: '#9F5A73',
  },
];

const BALLOON_CONFIGS = [
  { left: '4%', size: 68, dur: 9.2, delay: 0.1, sway: 14, swayDur: 4.6, drift: 18, tilt: 3, pal: 0, opacity: 0.88, blur: 0, str: 96 },
  { left: '13%', size: 54, dur: 10.6, delay: 0.65, sway: 16, swayDur: 5.1, drift: -22, tilt: 2.5, pal: 1, opacity: 0.72, blur: 1.2, str: 84 },
  { left: '22%', size: 82, dur: 8.6, delay: 0.2, sway: 12, swayDur: 4.3, drift: 14, tilt: 3.2, pal: 2, opacity: 0.9, blur: 0, str: 108 },
  { left: '34%', size: 58, dur: 9.8, delay: 1.15, sway: 18, swayDur: 4.9, drift: -16, tilt: 2.2, pal: 3, opacity: 0.68, blur: 1.4, str: 80 },
  { left: '44%', size: 70, dur: 10.2, delay: 1.55, sway: 13, swayDur: 5.3, drift: 12, tilt: 2.8, pal: 1, opacity: 0.74, blur: 0.8, str: 92 },
  { left: '56%', size: 60, dur: 9.4, delay: 0.85, sway: 15, swayDur: 4.7, drift: -18, tilt: 3, pal: 0, opacity: 0.7, blur: 1.2, str: 82 },
  { left: '68%', size: 86, dur: 8.9, delay: 0.3, sway: 14, swayDur: 4.4, drift: -20, tilt: 3.4, pal: 3, opacity: 0.86, blur: 0, str: 112 },
  { left: '78%', size: 62, dur: 10.4, delay: 0.95, sway: 17, swayDur: 5.0, drift: 16, tilt: 2.4, pal: 2, opacity: 0.8, blur: 0.6, str: 90 },
  { left: '88%', size: 76, dur: 8.5, delay: 0.45, sway: 12, swayDur: 4.2, drift: -14, tilt: 3.1, pal: 1, opacity: 0.92, blur: 0, str: 102 },
  { left: '94%', size: 52, dur: 9.9, delay: 1.4, sway: 15, swayDur: 4.8, drift: -24, tilt: 2.8, pal: 0, opacity: 0.66, blur: 1.5, str: 78 },
  { left: '9%', size: 74, dur: 9.0, delay: 2.1, sway: 13, swayDur: 4.5, drift: 22, tilt: 3, pal: 3, opacity: 0.78, blur: 0.4, str: 98 },
  { left: '28%', size: 64, dur: 9.5, delay: 2.6, sway: 16, swayDur: 5.2, drift: 10, tilt: 2.5, pal: 1, opacity: 0.76, blur: 0.6, str: 88 },
  { left: '63%', size: 72, dur: 8.8, delay: 2.35, sway: 14, swayDur: 4.6, drift: -12, tilt: 3, pal: 2, opacity: 0.82, blur: 0.3, str: 94 },
  { left: '83%', size: 66, dur: 9.6, delay: 2.75, sway: 15, swayDur: 5.1, drift: 16, tilt: 2.6, pal: 0, opacity: 0.78, blur: 0.5, str: 92 },
];

export default function NewYearIntro({ onComplete }) {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      onComplete();
    }, INTRO_DURATION_MS);

    return () => window.clearTimeout(timer);
  }, [onComplete]);

  const sparkles = useMemo(
    () =>
      Array.from({ length: 24 }, (_, idx) => ({
        id: idx,
        left: `${6 + ((idx * 37) % 88)}%`,
        top: `${8 + ((idx * 53) % 82)}%`,
        size: 3 + (idx % 4) * 1.6,
        dur: 3.4 + (idx % 5) * 0.75,
        delay: (idx % 7) * 0.42,
      })),
    []
  );

  return (
    <motion.section
      className="intro-stage"
      aria-label="Happy New Year 2027 introduction"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.02 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div
        className="intro-ambient-glow"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: [0.35, 0.75, 0.55], scale: [0.92, 1.06, 1] }}
        transition={{ duration: 6, ease: 'easeInOut', repeat: Infinity, repeatType: 'reverse' }}
      />

      {/* Subtle golden sparkles */}
      <div className="sparkle-layer" aria-hidden="true">
        {sparkles.map((sp) => (
          <span
            key={sp.id}
            className="sparkle-dot"
            style={{
              left: sp.left,
              top: sp.top,
              width: `${sp.size}px`,
              height: `${sp.size}px`,
              '--sp-dur': `${sp.dur}s`,
              '--sp-delay': `${sp.delay}s`,
            }}
          />
        ))}
      </div>

      {/* Layered realistic floating balloons */}
      <div className="intro-balloons-layer" aria-hidden="true">
        {BALLOON_CONFIGS.map((b, index) => {
          const palette = BALLOON_PALETTES[b.pal];
          return (
            <div
              key={index}
              className="balloon-track"
              style={{
                left: b.left,
                animationDuration: `${b.dur}s`,
                animationDelay: `${b.delay}s`,
                '--drift-x': `${b.drift}px`,
                '--balloon-opacity': b.opacity,
                filter: b.blur ? `blur(${b.blur}px)` : 'none',
              }}
            >
              <div
                className="balloon-sway"
                style={{
                  '--sway-amp': `${b.sway}px`,
                  '--sway-dur': `${b.swayDur}s`,
                  '--tilt': `${b.tilt}deg`,
                }}
              >
                <div
                  className="balloon-body"
                  style={{
                    '--b-size': `${b.size}px`,
                    background: palette.bg,
                  }}
                />
                <div
                  className="balloon-knot"
                  style={{ '--knot-color': palette.knot }}
                />
                <svg
                  className="balloon-string"
                  style={{ '--string-len': `${b.str}px` }}
                  viewBox="0 0 18 100"
                  fill="none"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M9 0 C 3 22, 15 44, 8 68 C 5 80, 11 90, 9 100"
                    stroke="#8F6E79"
                    strokeWidth="1"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>
          );
        })}
      </div>

      {/* Center Typography Sequence */}
      <div className="intro-content">
        <motion.p
          className="intro-kicker"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 0.78, y: 0 }}
          transition={{ delay: 0.9, duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
        >
          Welcome to
        </motion.p>

        <motion.h1
          className="intro-year"
          initial={{ opacity: 0, y: 26, scale: 0.94, letterSpacing: '0.2em' }}
          animate={{ opacity: 1, y: 0, scale: 1, letterSpacing: '0.1em' }}
          transition={{ delay: 1.35, duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
        >
          2027
        </motion.h1>

        <motion.div
          className="intro-divider"
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ delay: 2.35, duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
        />

        <motion.h2
          className="intro-title"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2.85, duration: 1.25, ease: [0.22, 1, 0.36, 1] }}
        >
          Happy New Year
        </motion.h2>

        <motion.p
          className="intro-subtitle"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 3.9, duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
        >
          A new year. A beautiful new chapter.
        </motion.p>
      </div>

      <button type="button" className="intro-skip" onClick={onComplete}>
        <span>Skip Intro</span>
        <ArrowRight size={13} strokeWidth={1.75} />
      </button>

      <div className="intro-progress" aria-hidden="true">
        <motion.div
          className="intro-progress-fill"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: INTRO_DURATION_MS / 1000, ease: 'linear' }}
        />
      </div>
    </motion.section>
  );
}
