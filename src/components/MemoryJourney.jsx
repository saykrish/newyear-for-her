import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { Mail, X } from 'lucide-react';
import { JOURNEY_MEMORIES, assetPath } from '../data/memories.js';

function MemoryItem({ memory, index, onPreview }) {
  const rowRef = useRef(null);
  const side = index % 2 === 0 ? 'left' : 'right';

  const { scrollYProgress } = useScroll({
    target: rowRef,
    offset: ['start end', 'end start'],
  });
  const photoY = useTransform(scrollYProgress, [0, 1], [16, -16]);

  const tapeTone =
    memory.accent === 'gold'
      ? 'washi-tape--gold'
      : memory.accent === 'blush'
        ? 'washi-tape--blush'
        : '';

  const cardClass =
    memory.orientation === 'landscape'
      ? 'polaroid-card polaroid-card--landscape'
      : memory.orientation === 'square'
        ? 'polaroid-card polaroid-card--square'
        : 'polaroid-card';

  return (
    <article
      ref={rowRef}
      className={`memory-row memory-row--clean memory-row--${side}`}
      aria-label={memory.caption}
    >
      {/* Photo column */}
      <motion.div
        className="memory-photo-col"
        style={{ y: photoY }}
        initial={{ opacity: 0, y: 30, rotate: memory.rotation * 1.35 }}
        whileInView={{ opacity: 1, y: 0, rotate: memory.rotation }}
        viewport={{ once: true, amount: 0.16 }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
      >
        <div
          className={cardClass}
          role="button"
          tabIndex={0}
          aria-label={`View photo: ${memory.caption}`}
          onClick={() => onPreview(memory)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onPreview(memory);
            }
          }}
        >
          <span
            className={`washi-tape washi-tape--${memory.tapeStyle} ${tapeTone}`}
            aria-hidden="true"
          />

          <div
            className="polaroid-media"
            style={{ aspectRatio: memory.aspectRatio }}
          >
            <img
              src={assetPath(memory.image)}
              alt={memory.alt}
              className="polaroid-img"
              loading={index < 3 ? 'eager' : 'lazy'}
              decoding="async"
              style={{ objectPosition: memory.objectPosition || '50% 30%' }}
            />
          </div>

          <p className="polaroid-caption-foot">{memory.caption}</p>
        </div>
      </motion.div>

      {/* Center timeline pearl node */}
      <motion.div
        className="memory-node"
        initial={{ scale: 0, opacity: 0 }}
        whileInView={{ scale: 1, opacity: 1 }}
        viewport={{ once: true, amount: 0.45 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        aria-hidden="true"
      />
    </article>
  );
}

export default function MemoryJourney({ onContinue }) {
  const timelineRef = useRef(null);
  const [previewMemory, setPreviewMemory] = useState(null);

  const { scrollYProgress: pageProgress } = useScroll();
  const smoothPageProgress = useSpring(pageProgress, {
    stiffness: 120,
    damping: 26,
    restDelta: 0.001,
  });

  const { scrollYProgress: railProgress } = useScroll({
    target: timelineRef,
    offset: ['start 72%', 'end 68%'],
  });
  const smoothRailProgress = useSpring(railProgress, {
    stiffness: 100,
    damping: 24,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setPreviewMemory(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <motion.section
      className="journey-stage"
      aria-label="Our Journey"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Clean sticky top bar with slim scroll progress line */}
      <header className="journey-topbar">
        <div className="journey-topbar-inner">
          <span className="journey-topbar-label">Our Journey</span>
        </div>
        <div className="journey-progress-rail" aria-hidden="true">
          <motion.div
            className="journey-progress-fill"
            style={{ scaleX: smoothPageProgress }}
          />
        </div>
      </header>

      {/* Minimal Hero */}
      <div className="journey-hero journey-hero--minimal">
        <motion.p
          className="journey-hero-kicker"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          2026 — 2027
        </motion.p>
        <motion.h1
          className="journey-hero-title"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12, duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        >
          Our Journey
        </motion.h1>
      </div>

      {/* Ordered Photo Timeline */}
      <div className="journey-timeline-wrap" ref={timelineRef}>
        <div className="timeline-rail-bg" aria-hidden="true" />
        <motion.div
          className="timeline-rail-fill"
          style={{ scaleY: smoothRailProgress }}
          aria-hidden="true"
        />

        <div className="memory-list memory-list--compact">
          {JOURNEY_MEMORIES.map((memory, index) => (
            <MemoryItem
              key={memory.id}
              memory={memory}
              index={index}
              onPreview={setPreviewMemory}
            />
          ))}
        </div>
      </div>

      {/* Clean coda leading to the vintage love letter */}
      <motion.div
        className="journey-coda"
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="journey-coda-rule" aria-hidden="true" />
        <p className="journey-coda-line1">2026 gave us memories.</p>
        <p className="journey-coda-line2">2027 gives us another chapter.</p>
        <button type="button" className="btn-editorial" onClick={onContinue}>
          <Mail size={15} strokeWidth={1.75} />
          <span>Read My Letter</span>
        </button>
      </motion.div>

      {/* Clean Photo Lightbox */}
      <AnimatePresence>
        {previewMemory && (
          <motion.div
            className="lightbox-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
            onClick={() => setPreviewMemory(null)}
            role="dialog"
            aria-modal="true"
            aria-label={previewMemory.caption}
          >
            <motion.div
              className="lightbox-card lightbox-card--wide"
              initial={{ scale: 0.92, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: 8 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="lightbox-close"
                onClick={() => setPreviewMemory(null)}
                aria-label="Close photo preview"
              >
                <X size={16} strokeWidth={1.8} />
              </button>
              <img
                src={assetPath(previewMemory.image)}
                alt={previewMemory.alt}
                className="lightbox-img lightbox-img--contain"
              />
              <div className="lightbox-meta">
                <p className="lightbox-caption">{previewMemory.caption}</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
