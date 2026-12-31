import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Mail } from 'lucide-react';
import Envelope from './Envelope.jsx';

export default function YearTransition({ onOpened }) {
  const [isOpening, setIsOpening] = useState(false);
  const doneTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (doneTimerRef.current) window.clearTimeout(doneTimerRef.current);
    };
  }, []);

  const dustMotes = useMemo(
    () =>
      Array.from({ length: 16 }, (_, idx) => ({
        id: idx,
        left: `${10 + ((idx * 41) % 80)}%`,
        top: `${12 + ((idx * 57) % 74)}%`,
        size: 2.5 + (idx % 3) * 1.4,
        dur: 4.5 + (idx % 4) * 1.1,
        delay: (idx % 6) * 0.5,
      })),
    []
  );

  const handleOpenLetter = () => {
    if (isOpening) return;
    setIsOpening(true);
    doneTimerRef.current = window.setTimeout(() => {
      onOpened();
    }, 1950);
  };

  return (
    <motion.section
      className="envelope-stage"
      aria-label="Arriving in 2027 — Envelope"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.03 }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="envelope-spotlight" aria-hidden="true" />

      <div className="sparkle-layer" aria-hidden="true">
        {dustMotes.map((m) => (
          <span
            key={m.id}
            className="sparkle-dot"
            style={{
              left: m.left,
              top: m.top,
              width: `${m.size}px`,
              height: `${m.size}px`,
              '--sp-dur': `${m.dur}s`,
              '--sp-delay': `${m.delay}s`,
            }}
          />
        ))}
      </div>

      <motion.div
        className="envelope-heading-block"
        animate={isOpening ? { opacity: 0.25, y: -14 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      >
        <motion.h1
          className="envelope-title"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
        >
          Hello, 2027.
        </motion.h1>

        <motion.p
          className="envelope-subtitle"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45, duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
        >
          Before we begin this new chapter,
          <br />
          there’s something I want you to read.
        </motion.p>
      </motion.div>

      <Envelope isOpening={isOpening} onOpen={handleOpenLetter} />

      <motion.div
        className="envelope-footer-block"
        animate={isOpening ? { opacity: 0, y: 12 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <p className="envelope-caption">A letter from me to you.</p>
        <button
          type="button"
          className="btn-editorial"
          onClick={handleOpenLetter}
          disabled={isOpening}
        >
          <Mail size={15} strokeWidth={1.7} />
          <span>Open the Letter</span>
        </button>
      </motion.div>
    </motion.section>
  );
}
