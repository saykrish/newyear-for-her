import React from 'react';
import { motion } from 'framer-motion';
import GiftIntro from './GiftIntro.jsx';

const LETTER_PARAGRAPHS = [
  'As 2026 comes to an end, I find myself thinking about everything this year gave me. And one of the most beautiful things it gave me was you.',
  'Meeting you made this year incredibly special for me. The more I got to know you, the more I realized how deeply I care about you. I love you more than I sometimes manage to express, and having you in my life is something I truly appreciate.',
  'This year gave us so many beautiful moments, little memories, conversations and reasons to smile. Looking back, I feel grateful that I got to experience those moments with you.',
  'I know we have had our disagreements and difficult moments too. We are not perfect, and I know I have made mistakes. Sometimes I may not have understood things the way I should have, or expressed myself properly. I am sorry for the times my actions may have hurt you.',
  'What I genuinely appreciate about us is that we try to talk things through, understand each other and move forward. Even when things are difficult, I want us to keep communicating with honesty, patience and respect.',
  'I want to keep learning, keep improving and become better in the ways that matter. Not just through words, but through my actions.',
  'Thank you for the beautiful memories, the laughter, the conversations and the moments we shared throughout this year. Thank you for being part of my 2026.',
  'As we step into 2027, I hope we create even more memories, understand each other better and continue growing together.',
  'No matter what the new year brings, I want to enter it with gratitude for everything we have shared and hope for the moments still ahead.',
  'Thank you for being you.',
  'I love you so much.',
];

// Delicate pressed-floral corner illustration
function FloralCorner({ className }) {
  return (
    <svg className={className} viewBox="0 0 88 88" fill="none" aria-hidden="true">
      <path
        d="M8 78 C 14 54, 30 34, 62 18"
        stroke="rgba(122, 86, 70, 0.34)"
        strokeWidth="1.0"
        strokeLinecap="round"
      />
      <path
        d="M20 56 C 12 46, 10 34, 12 24 C 20 30, 24 42, 20 56 Z"
        fill="rgba(164, 134, 112, 0.16)"
        stroke="rgba(122, 86, 70, 0.25)"
        strokeWidth="0.65"
      />
      <path
        d="M36 38 C 48 42, 58 40, 66 34 C 56 30, 44 30, 36 38 Z"
        fill="rgba(164, 134, 112, 0.14)"
        stroke="rgba(122, 86, 70, 0.24)"
        strokeWidth="0.65"
      />
      <g transform="translate(64 16)">
        {[0, 72, 144, 216, 288].map((deg) => (
          <ellipse
            key={deg}
            cx="0"
            cy="-6"
            rx="3.8"
            ry="6.2"
            transform={`rotate(${deg})`}
            fill="rgba(200, 121, 145, 0.28)"
            stroke="rgba(148, 78, 98, 0.24)"
            strokeWidth="0.45"
          />
        ))}
        <circle cx="0" cy="0" r="2.4" fill="rgba(213, 175, 114, 0.65)" />
      </g>
    </svg>
  );
}

// Subtle vintage postal stamp & circular postmark
function PostalStamp() {
  return (
    <div className="postal-stamp-wrap" aria-hidden="true">
      <svg className="postal-postmark" viewBox="0 0 110 60" fill="none">
        <circle cx="32" cy="30" r="22" stroke="rgba(122, 74, 70, 0.36)" strokeWidth="1" />
        <circle cx="32" cy="30" r="16" stroke="rgba(122, 74, 70, 0.28)" strokeWidth="0.7" />
        <text
          x="32"
          y="28"
          textAnchor="middle"
          fill="rgba(122, 74, 70, 0.45)"
          fontSize="6.5"
          fontFamily="Georgia, serif"
          letterSpacing="1"
        >
          DEC 31
        </text>
        <text
          x="32"
          y="36"
          textAnchor="middle"
          fill="rgba(122, 74, 70, 0.45)"
          fontSize="6.2"
          fontFamily="Georgia, serif"
          letterSpacing="0.8"
        >
          2026
        </text>
        <path
          d="M54 20 Q 70 16, 86 20 T 108 20 M54 28 Q 70 24, 86 28 T 108 28 M54 36 Q 70 32, 86 36 T 108 36"
          stroke="rgba(122, 74, 70, 0.28)"
          strokeWidth="0.8"
        />
      </svg>

      <div className="postal-stamp">
        <div className="postal-stamp-inner">
          <span className="postal-stamp-year">2027</span>
          <span className="postal-stamp-label">WITH LOVE</span>
        </div>
      </div>
    </div>
  );
}

export default function PersonalLetter({ onContinue }) {
  return (
    <motion.section
      className="old-letter-stage"
      aria-label="Personal New Year letter"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Candlelight-inspired soft desk glow */}
      <div className="desk-candle-glow" aria-hidden="true" />

      <motion.article
        className="parchment-sheet"
        initial={{ opacity: 0, y: 28, rotateX: 8, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
        transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Realistic horizontal paper fold creases */}
        <div className="parchment-crease parchment-crease--1" aria-hidden="true" />
        <div className="parchment-crease parchment-crease--2" aria-hidden="true" />

        {/* Subtle botanical corner illustrations */}
        <FloralCorner className="parchment-flora parchment-flora--tl" />
        <FloralCorner className="parchment-flora parchment-flora--br" />

        {/* Vintage top header: date + stamp */}
        <div className="parchment-top">
          <div>
            <p className="parchment-date">December 31, 2026</p>
            <p className="parchment-margin-note">for the one I love</p>
          </div>
          <PostalStamp />
        </div>

        <h1 className="parchment-salutation">My Love,</h1>

        <div className="parchment-body">
          {LETTER_PARAGRAPHS.map((text, idx) => (
            <p key={idx}>{text}</p>
          ))}

          <p className="parchment-emphasis">Happy New Year 2027.</p>

          <div className="parchment-close-row">
            <div className="parchment-signature-block">
              <p className="parchment-signature">With all my love.</p>
              <span className="parchment-faded-note">always yours</span>
            </div>

            <div className="parchment-wax-seal" aria-hidden="true">
              <span>♥</span>
            </div>
          </div>
        </div>

      </motion.article>

      {/* Gift introduction directly after the love letter */}
      <GiftIntro onOpen={onContinue} lightInk />
    </motion.section>
  );
}
