import React from 'react';
import { motion } from 'framer-motion';
import { Gift } from 'lucide-react';

// Small, handcrafted wrapped gift SVG illustration with gentle floating motion
function MiniGiftIllustration() {
  return (
    <motion.div
      className="mini-gift-wrap"
      aria-hidden="true"
      animate={{ y: [0, -7, 0] }}
      transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
    >
      <div className="mini-gift-shadow" />
      <svg width="118" height="114" viewBox="0 0 118 114" fill="none">
        <defs>
          <linearGradient id="mgBoxFront" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFF7EE" />
            <stop offset="100%" stopColor="#EFD5DC" />
          </linearGradient>
          <linearGradient id="mgBoxLid" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFBF4" />
            <stop offset="100%" stopColor="#F3D8DF" />
          </linearGradient>
          <linearGradient id="mgRibbon" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#7C2D49" />
            <stop offset="55%" stopColor="#581E33" />
            <stop offset="100%" stopColor="#3B1221" />
          </linearGradient>
          <linearGradient id="mgGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F0D8A6" />
            <stop offset="100%" stopColor="#B88E4A" />
          </linearGradient>
        </defs>

        {/* Bow loops */}
        <path
          d="M59 34 C 46 14, 24 16, 30 30 C 33 36, 48 36, 59 34 Z"
          fill="url(#mgRibbon)"
          stroke="url(#mgGold)"
          strokeWidth="0.9"
        />
        <path
          d="M59 34 C 72 14, 94 16, 88 30 C 85 36, 70 36, 59 34 Z"
          fill="url(#mgRibbon)"
          stroke="url(#mgGold)"
          strokeWidth="0.9"
        />
        {/* Ribbon tails */}
        <path d="M56 35 L42 46 L48 48 L59 37 Z" fill="url(#mgRibbon)" />
        <path d="M62 35 L76 46 L70 48 L59 37 Z" fill="url(#mgRibbon)" />

        {/* Box body */}
        <rect
          x="18"
          y="46"
          width="82"
          height="56"
          rx="5"
          fill="url(#mgBoxFront)"
          stroke="rgba(213, 175, 114, 0.55)"
          strokeWidth="1"
        />
        {/* Vertical wine-red satin ribbon on body */}
        <rect x="52" y="46" width="14" height="56" fill="url(#mgRibbon)" />
        {/* Antique gold edge piping */}
        <line x1="52" y1="46" x2="52" y2="102" stroke="url(#mgGold)" strokeWidth="0.9" />
        <line x1="66" y1="46" x2="66" y2="102" stroke="url(#mgGold)" strokeWidth="0.9" />

        {/* Lid */}
        <rect
          x="13"
          y="33"
          width="92"
          height="16"
          rx="4"
          fill="url(#mgBoxLid)"
          stroke="rgba(213, 175, 114, 0.65)"
          strokeWidth="1"
        />
        <rect x="52" y="33" width="14" height="16" fill="url(#mgRibbon)" />
        <line x1="13" y1="49" x2="105" y2="49" stroke="rgba(72, 28, 45, 0.14)" strokeWidth="2" />

        {/* Bow center knot */}
        <rect x="53" y="28" width="12" height="10" rx="3.5" fill="url(#mgRibbon)" stroke="url(#mgGold)" strokeWidth="1" />
      </svg>
    </motion.div>
  );
}

export default function GiftIntro({ onOpen, lightInk = false }) {
  return (
    <motion.div
      className={`journey-coda gift-intro-coda ${lightInk ? 'gift-intro-coda--desk' : ''}`}
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="journey-coda-rule" aria-hidden="true" />

      <MiniGiftIllustration />

      <h2 className="gift-intro-title">A Little Gift for You</h2>
      <p className="gift-intro-sub">
        Because some memories deserve more than just words.
      </p>

      <button
        type="button"
        className={`btn-editorial ${lightInk ? 'btn-editorial--gold' : ''}`}
        onClick={onOpen}
      >
        <Gift size={16} strokeWidth={1.75} />
        <span>Open My Surprise</span>
      </button>
    </motion.div>
  );
}
