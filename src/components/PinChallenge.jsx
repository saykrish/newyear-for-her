import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Delete } from 'lucide-react';
import { SECRET_DATE_PIN } from '../data/memories.js';

const PLACEHOLDERS = ['D', 'D', 'M', 'M', 'Y', 'Y', 'Y', 'Y'];
const KEYPAD_ROWS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];

// Delicate pressed-flower botanical sprig SVG
function PressedFlower({ className, flip = false }) {
  return (
    <svg
      className={className}
      viewBox="0 0 80 120"
      fill="none"
      aria-hidden="true"
      style={flip ? { transform: 'scaleX(-1)' } : undefined}
    >
      {/* Slender stem */}
      <path
        d="M42 114 C 38 88, 40 58, 34 22"
        stroke="rgba(122, 92, 78, 0.36)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      {/* Delicate leaves */}
      <path
        d="M39 84 C 24 80, 18 70, 14 62 C 24 64, 34 70, 39 84 Z"
        fill="rgba(176, 152, 130, 0.24)"
        stroke="rgba(122, 92, 78, 0.26)"
        strokeWidth="0.7"
      />
      <path
        d="M38 66 C 52 60, 58 50, 62 42 C 52 46, 42 54, 38 66 Z"
        fill="rgba(176, 152, 130, 0.22)"
        stroke="rgba(122, 92, 78, 0.26)"
        strokeWidth="0.7"
      />
      {/* Pressed dusty-rose blossom */}
      <g transform="translate(34 22)">
        {[0, 72, 144, 216, 288].map((deg) => (
          <ellipse
            key={deg}
            cx="0"
            cy="-9"
            rx="5.4"
            ry="8.6"
            transform={`rotate(${deg})`}
            fill="rgba(200, 121, 145, 0.34)"
            stroke="rgba(160, 82, 108, 0.25)"
            strokeWidth="0.5"
          />
        ))}
        <circle cx="0" cy="0" r="3.4" fill="rgba(213, 175, 114, 0.72)" />
      </g>
      {/* Tiny secondary bud */}
      <g transform="translate(22 46) rotate(-26)">
        <ellipse cx="0" cy="-4" rx="3.4" ry="5.5" fill="rgba(244, 215, 221, 0.7)" stroke="rgba(176, 110, 130, 0.28)" strokeWidth="0.5" />
        <circle cx="0" cy="0" r="1.8" fill="rgba(213, 175, 114, 0.65)" />
      </g>
    </svg>
  );
}

// Handcrafted vintage brass padlock with unlock / snap-shut animations
function KeepsakeLock({ status }) {
  const isUnlocked = status === 'unlocked';
  const isError = status === 'error';

  return (
    <div className={`keepsake-lock ${isUnlocked ? 'keepsake-lock--unlocked' : ''} ${isError ? 'keepsake-lock--error' : ''}`}>
      {isUnlocked && (
        <div className="lock-sparkles" aria-hidden="true">
          {[0, 60, 120, 180, 240, 300].map((deg, idx) => (
            <motion.span
              key={deg}
              className="lock-spark"
              initial={{ opacity: 0, scale: 0, x: 0, y: 0 }}
              animate={{
                opacity: [0, 1, 0],
                scale: [0.4, 1.15, 0.3],
                x: Math.cos((deg * Math.PI) / 180) * 34,
                y: Math.sin((deg * Math.PI) / 180) * 30 - 6,
              }}
              transition={{ duration: 0.9, delay: idx * 0.04, ease: [0.22, 1, 0.36, 1] }}
            />
          ))}
        </div>
      )}

      <svg width="56" height="60" viewBox="0 0 56 60" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="brassBody" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={isError ? '#DC8B96' : '#E7C890'} />
            <stop offset="52%" stopColor={isError ? '#B95363' : '#C99E57'} />
            <stop offset="100%" stopColor={isError ? '#8D3645' : '#967038'} />
          </linearGradient>
          <linearGradient id="brassShackle" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={isError ? '#D97C89' : '#EDD3A4'} />
            <stop offset="100%" stopColor={isError ? '#9B404E' : '#A67F42'} />
          </linearGradient>
        </defs>

        {/* Animated Shackle */}
        <motion.path
          d="M17 28 V19 C17 12.4 21.9 7 28 7 C34.1 7 39 12.4 39 19 V28"
          stroke="url(#brassShackle)"
          strokeWidth="3.6"
          strokeLinecap="round"
          style={{ transformOrigin: '17px 26px' }}
          animate={
            isUnlocked
              ? { y: -7, rotate: -26 }
              : isError
                ? { y: [0, 3, 0], rotate: 0 }
                : { y: 0, rotate: 0 }
          }
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        />

        {/* Padlock Body */}
        <rect
          x="10"
          y="25"
          width="36"
          height="28"
          rx="8"
          fill="url(#brassBody)"
          stroke="rgba(255, 247, 233, 0.45)"
          strokeWidth="1"
        />
        <rect
          x="14"
          y="29"
          width="28"
          height="20"
          rx="5"
          stroke="rgba(72, 28, 45, 0.22)"
          strokeWidth="0.9"
          fill="none"
        />
        {/* Vintage Keyhole */}
        <circle cx="28" cy="37.5" r="3" fill={isError ? '#4E1A23' : '#481C2D'} opacity="0.82" />
        <path
          d="M26.8 39.2 L29.2 39.2 L29.9 44.5 L26.1 44.5 Z"
          fill={isError ? '#4E1A23' : '#481C2D'}
          opacity="0.82"
        />
      </svg>
    </div>
  );
}

export default function PinChallenge({ onSuccess }) {
  const [digits, setDigits] = useState('');
  const [status, setStatus] = useState('idle'); // 'idle' | 'error' | 'unlocked'
  const [shakeCount, setShakeCount] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const resetTimerRef = useRef(null);
  const successTimerRef = useRef(null);
  const delTimerRef = useRef(null);

  const isLocked = status !== 'idle';

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);
      if (successTimerRef.current) window.clearTimeout(successTimerRef.current);
      if (delTimerRef.current) window.clearTimeout(delTimerRef.current);
    };
  }, []);

  const validatePin = useCallback(
    (candidate) => {
      if (candidate === SECRET_DATE_PIN) {
        setStatus('unlocked');
        successTimerRef.current = window.setTimeout(() => {
          onSuccess();
        }, 1250);
        return;
      }

      setStatus('error');
      setShakeCount((prev) => prev + 1);

      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try {
          navigator.vibrate([70, 45, 70]);
        } catch {
          // Ignore unsupported vibration errors silently
        }
      }

      resetTimerRef.current = window.setTimeout(() => {
        setDigits('');
        setStatus('idle');
      }, 1350);
    },
    [onSuccess]
  );

  const handleDigit = useCallback(
    (num) => {
      if (isLocked || digits.length >= 8) return;
      const next = `${digits}${num}`;
      setDigits(next);
      if (next.length === 8) {
        validatePin(next);
      }
    },
    [digits, isLocked, validatePin]
  );

  const handleDelete = useCallback(() => {
    if (isLocked || digits.length === 0) return;
    setDeleting(true);
    if (delTimerRef.current) window.clearTimeout(delTimerRef.current);
    delTimerRef.current = window.setTimeout(() => setDeleting(false), 180);
    setDigits((prev) => prev.slice(0, -1));
  }, [digits.length, isLocked]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (/^[0-9]$/.test(event.key)) {
        event.preventDefault();
        handleDigit(event.key);
      } else if (event.key === 'Backspace' || event.key === 'Delete') {
        event.preventDefault();
        handleDelete();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleDigit, handleDelete]);

  // Determine active segment: 0 = DD, 1 = MM, 2 = YYYY
  const activeSegment =
    status !== 'idle' ? -1 : digits.length < 2 ? 0 : digits.length < 4 ? 1 : digits.length < 8 ? 2 : -1;

  const renderSlot = (index) => {
    const value = digits[index];
    const isActive = status === 'idle' && digits.length === index;

    return (
      <span
        key={index}
        className={`pin-slot ${value ? 'pin-slot--filled' : ''} ${isActive ? 'pin-slot--active' : ''}`}
      >
        {value ? (
          <motion.span
            key={`d-${index}-${value}`}
            initial={{ opacity: 0, y: 8, scale: 0.72 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 480, damping: 24 }}
          >
            {value}
          </motion.span>
        ) : (
          <span className="pin-placeholder-char">{PLACEHOLDERS[index]}</span>
        )}
      </span>
    );
  };

  return (
    <motion.section
      className={`pin-stage pin-stage--keepsake ${status === 'unlocked' ? 'pin-stage--unlocked' : ''}`}
      aria-label="Secret memory lock"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Pressed-flower botanical accents softly flanking the diary card */}
      <PressedFlower className="pin-flower pin-flower--left" />
      <PressedFlower className="pin-flower pin-flower--right" flip />

      <motion.div
        className={`keepsake-card ${status === 'error' ? 'keepsake-card--error' : ''} ${
          status === 'unlocked' ? 'keepsake-card--unlocked' : ''
        }`}
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Antique gold inner decorative border & corner pins */}
        <span className="keepsake-corner keepsake-corner--tl" aria-hidden="true" />
        <span className="keepsake-corner keepsake-corner--tr" aria-hidden="true" />
        <span className="keepsake-corner keepsake-corner--bl" aria-hidden="true" />
        <span className="keepsake-corner keepsake-corner--br" aria-hidden="true" />

        <p className="keepsake-hand-tag">private memory box</p>

        <KeepsakeLock status={status} />

        <h1 className="pin-heading">What day did I propose?</h1>
        <p className="pin-subheading">Some dates deserve a special place in our memories.</p>

        {/* Shakeable Date Box */}
        <motion.div
          key={shakeCount}
          className={`pin-display keepsake-date-box ${status === 'error' ? 'keepsake-date-box--error' : ''} ${
            status === 'unlocked' ? 'keepsake-date-box--unlocked' : ''
          }`}
          role="group"
          aria-label={`Entered date: ${digits || 'empty'}, format DD / MM / YYYY`}
          animate={
            shakeCount > 0 && status === 'error'
              ? { x: [0, -14, 13, -10, 8, -4, 0] }
              : { x: 0 }
          }
          transition={
            shakeCount > 0 && status === 'error'
              ? { type: 'spring', stiffness: 520, damping: 18, mass: 0.7 }
              : { duration: 0.2 }
          }
        >
          <div className={`pin-group ${activeSegment === 0 ? 'pin-group--active' : ''}`}>
            {renderSlot(0)}
            {renderSlot(1)}
          </div>
          <span className="pin-slash" aria-hidden="true">/</span>
          <div className={`pin-group ${activeSegment === 1 ? 'pin-group--active' : ''}`}>
            {renderSlot(2)}
            {renderSlot(3)}
          </div>
          <span className="pin-slash" aria-hidden="true">/</span>
          <div className={`pin-group ${activeSegment === 2 ? 'pin-group--active' : ''}`}>
            {renderSlot(4)}
            {renderSlot(5)}
            {renderSlot(6)}
            {renderSlot(7)}
          </div>
        </motion.div>

        {/* 8-dot progress strip */}
        <div className="pin-dots" aria-hidden="true">
          {PLACEHOLDERS.map((_, idx) => (
            <span
              key={idx}
              className={`pin-dot ${idx < digits.length ? 'pin-dot--filled' : ''} ${
                status === 'error' ? 'pin-dot--error' : ''
              } ${status === 'unlocked' ? 'pin-dot--unlocked' : ''}`}
            />
          ))}
        </div>

        {/* Status message area */}
        <div className="pin-error-slot" role="alert" aria-live="polite">
          <AnimatePresence mode="wait">
            {status === 'error' && (
              <motion.p
                key="msg-error"
                className="pin-error-msg"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.22 }}
              >
                Oops… that’s not quite right. Try again.
              </motion.p>
            )}
            {status === 'unlocked' && (
              <motion.p
                key="msg-ok"
                className="pin-success-msg"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                Wow, you got it! You remembered.
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* Refined custom numeric keypad */}
        <div className="pin-keypad" role="group" aria-label="Numeric keypad">
          {KEYPAD_ROWS.map((key, idx) => {
            if (key === '') {
              return <span key={`empty-${idx}`} className="pin-key pin-key--empty" aria-hidden="true" />;
            }

            if (key === 'del') {
              return (
                <motion.button
                  key="del"
                  type="button"
                  className="pin-key pin-key--muted"
                  onClick={handleDelete}
                  disabled={isLocked || digits.length === 0}
                  whileTap={{ scale: 0.9 }}
                  animate={deleting ? { x: -3 } : { x: 0 }}
                  transition={{ type: 'spring', stiffness: 520, damping: 24 }}
                  aria-label="Delete last digit"
                >
                  <Delete size={19} strokeWidth={1.65} />
                </motion.button>
              );
            }

            return (
              <motion.button
                key={key}
                type="button"
                className="pin-key keepsake-key"
                onClick={() => handleDigit(key)}
                disabled={isLocked}
                whileTap={{ scale: 0.91 }}
                transition={{ type: 'spring', stiffness: 520, damping: 26 }}
                aria-label={`Digit ${key}`}
              >
                {key}
              </motion.button>
            );
          })}
        </div>

        <p className="pin-footnote">DD / MM / YYYY · Keyboard & touch supported</p>
      </motion.div>
    </motion.section>
  );
}
