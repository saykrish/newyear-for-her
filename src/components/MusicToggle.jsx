import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Volume2, VolumeX } from 'lucide-react';
import { assetPath } from '../data/memories.js';

// Warm, comfortable romantic background volume
const TARGET_VOLUME = 0.42;

export default function MusicToggle({ isDark = false, forcePause = false, hidden = false }) {
  const audioRef = useRef(null);
  const fadeFrameRef = useRef(null);
  const hintTimerRef = useRef(null);
  const userMutedRef = useRef(false);
  const forcePauseRef = useRef(forcePause);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hint, setHint] = useState('');

  useEffect(() => {
    forcePauseRef.current = forcePause;
  }, [forcePause]);

  const showHint = useCallback((message) => {
    setHint(message);
    if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
    hintTimerRef.current = window.setTimeout(() => {
      setHint('');
    }, 3000);
  }, []);

  const clearFade = useCallback(() => {
    if (fadeFrameRef.current) {
      window.clearInterval(fadeFrameRef.current);
      fadeFrameRef.current = null;
    }
  }, []);

  const getAudio = useCallback(() => {
    if (!audioRef.current) {
      const audio = new Audio(assetPath('audio/background.mp3'));
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = 0;
      audioRef.current = audio;
    }
    return audioRef.current;
  }, []);

  const fadeTo = useCallback(
    (audio, target, durationMs, onDone) => {
      clearFade();
      const startVol = audio.volume;
      const steps = Math.max(8, Math.round(durationMs / 30));
      const stepMs = durationMs / steps;
      let currentStep = 0;

      fadeFrameRef.current = window.setInterval(() => {
        currentStep += 1;
        const progress = Math.min(currentStep / steps, 1);
        audio.volume = Math.max(0, Math.min(1, startVol + (target - startVol) * progress));

        if (progress >= 1) {
          clearFade();
          if (onDone) onDone();
        }
      }, stepMs);
    },
    [clearFade]
  );

  const startMusicSoftly = useCallback(async () => {
    if (userMutedRef.current || forcePauseRef.current) return false;
    const audio = getAudio();
    if (!audio.paused && audio.volume > 0) return true;

    try {
      audio.muted = false;
      audio.volume = 0;
      await audio.play();
      setIsPlaying(true);
      setHint('');
      fadeTo(audio, TARGET_VOLUME, 1400);
      return true;
    } catch {
      setIsPlaying(false);
      return false;
    }
  }, [fadeTo, getAudio]);

  // Try starting gently on load; if blocked by autoplay policy, start on very first user gesture
  useEffect(() => {
    let gestureAttached = false;

    const cleanupGestureListeners = () => {
      if (!gestureAttached) return;
      gestureAttached = false;
      window.removeEventListener('pointerdown', onFirstGesture, true);
      window.removeEventListener('keydown', onFirstGesture, true);
      window.removeEventListener('touchstart', onFirstGesture, true);
    };

    const onFirstGesture = async (event) => {
      // Do not compete with manual mute toggle click
      if (event?.target?.closest?.('.music-toggle')) return;
      const started = await startMusicSoftly();
      if (started || userMutedRef.current) {
        cleanupGestureListeners();
      }
    };

    startMusicSoftly().then((started) => {
      if (!started && !gestureAttached) {
        gestureAttached = true;
        window.addEventListener('pointerdown', onFirstGesture, true);
        window.addEventListener('keydown', onFirstGesture, true);
        window.addEventListener('touchstart', onFirstGesture, true);
      }
    });

    return () => {
      cleanupGestureListeners();
      clearFade();
      if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [clearFade, startMusicSoftly]);

  // Pause background music strictly while the surprise video is active; gently resume after (unless manually muted)
  useEffect(() => {
    const audio = audioRef.current;
    if (forcePause) {
      if (audio) {
        clearFade();
        audio.volume = 0;
        audio.pause();
      }
      setIsPlaying(false);
      return;
    }

    if (!userMutedRef.current && audio && audio.paused) {
      startMusicSoftly();
    }
  }, [clearFade, forcePause, startMusicSoftly]);

  const handleToggle = useCallback(async () => {
    if (forcePause) return;
    const audio = getAudio();

    if (isPlaying) {
      userMutedRef.current = true;
      setIsPlaying(false);
      fadeTo(audio, 0, 480, () => {
        audio.pause();
      });
      return;
    }

    userMutedRef.current = false;
    const ok = await startMusicSoftly();
    if (!ok) {
      showHint('Tap again to enable music');
    }
  }, [fadeTo, forcePause, getAudio, isPlaying, showHint, startMusicSoftly]);

  if (hidden) return null;

  return (
    <div className="music-toggle-wrap">
      <button
        type="button"
        className={`music-toggle ${isDark ? 'music-toggle--dark' : ''} ${
          isPlaying ? 'music-toggle--playing' : ''
        }`}
        onClick={handleToggle}
        aria-label={isPlaying ? 'Mute background music' : 'Play background music'}
        aria-pressed={isPlaying}
        title={isPlaying ? 'Mute music' : 'Play music'}
      >
        {isPlaying ? (
          <span className="music-bars" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        ) : (
          <VolumeX size={18} strokeWidth={1.65} />
        )}
      </button>

      <AnimatePresence>
        {hint && (
          <motion.span
            className={`music-hint ${isDark ? 'music-hint--dark' : ''}`}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.22 }}
            role="status"
          >
            <Volume2 size={11} style={{ display: 'inline', marginRight: 5, verticalAlign: '-1px' }} />
            {hint}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}
