import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { assetPath } from '../data/memories.js';

const formatTime = (seconds) => {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, '0')}`;
};

export default function SurpriseVideo({ onContinue }) {
  const frameRef = useRef(null);
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [needsUserPlay, setNeedsUserPlay] = useState(false);
  const [hasEnded, setHasEnded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const videoSrc = assetPath('videos/video-surprise.mp4');

  // Force audible audio settings on the media element (NEVER silently mute!)
  const ensureAudible = useCallback((video) => {
    if (!video) return;
    video.defaultMuted = false;
    video.muted = false;
    if (video.volume < 0.05) {
      video.volume = 1;
      setVolume(1);
    }
    setIsMuted(false);
  }, []);

  // Attempt audible playback immediately on mount; if blocked by browser, prompt clearly
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;

    ensureAudible(video);
    video.currentTime = 0;

    let cancelled = false;
    const attemptPlay = async () => {
      try {
        await video.play();
        if (!cancelled) {
          // Double-check the browser didn't silently mute it
          if (video.muted || video.volume === 0) {
            video.pause();
            setIsPlaying(false);
            setNeedsUserPlay(true);
            return;
          }
          setIsPlaying(true);
          setNeedsUserPlay(false);
        }
      } catch {
        if (!cancelled) {
          setIsPlaying(false);
          setNeedsUserPlay(true);
        }
      }
    };

    // Slight delay so the stage fade-in completes smoothly
    const timer = window.setTimeout(attemptPlay, 120);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      video.pause();
    };
  }, [ensureAudible]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handlePlayExplicit = useCallback(async () => {
    const video = videoRef.current;
    if (!video) return;
    try {
      ensureAudible(video);
      video.load();
      video.muted = false;
      video.volume = 1;
      setVolume(1);
      setIsMuted(false);
      await video.play();
      setIsPlaying(true);
      setNeedsUserPlay(false);
      setHasEnded(false);
    } catch {
      try {
        ensureAudible(video);
        await video.play();
        setIsPlaying(true);
        setNeedsUserPlay(false);
        setHasEnded(false);
      } catch {
        setNeedsUserPlay(true);
      }
    }
  }, [ensureAudible]);

  const handleResumeExplicit = useCallback(async () => {
    const video = videoRef.current;
    if (!video) return;
    try {
      ensureAudible(video);
      await video.play();
      setIsPlaying(true);
      setNeedsUserPlay(false);
      setHasEnded(false);
    } catch {
      await handlePlayExplicit();
    }
  }, [ensureAudible, handlePlayExplicit]);

  const togglePlayPause = useCallback(async () => {
    const video = videoRef.current;
    if (!video) return;

    if (hasEnded) {
      video.currentTime = 0;
      await handleResumeExplicit();
      return;
    }

    if (video.paused || video.muted) {
      await handleResumeExplicit();
    } else {
      video.pause();
      setIsPlaying(false);
    }
  }, [handleResumeExplicit, hasEnded]);

  const handleReplay = useCallback(async () => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    setHasEnded(false);
    await handleResumeExplicit();
  }, [handleResumeExplicit]);

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !video.muted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
    if (!nextMuted && video.volume === 0) {
      video.volume = 1;
      setVolume(1);
    }
  }, []);

  const handleVolumeChange = useCallback((event) => {
    const video = videoRef.current;
    if (!video) return;
    const val = Number(event.target.value);
    video.volume = val;
    setVolume(val);
    const shouldMute = val === 0;
    video.muted = shouldMute;
    setIsMuted(shouldMute);
  }, []);

  const handleSeek = useCallback(
    (event) => {
      const video = videoRef.current;
      if (!video || !duration) return;
      const nextTime = Number(event.target.value);
      video.currentTime = nextTime;
      setCurrentTime(nextTime);
      if (hasEnded) setHasEnded(false);
    },
    [duration, hasEnded]
  );

  const toggleFullscreen = useCallback(async () => {
    const container = frameRef.current;
    if (!container) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (container.requestFullscreen) {
        await container.requestFullscreen();
      } else if (videoRef.current?.webkitEnterFullscreen) {
        videoRef.current.webkitEnterFullscreen();
      }
    } catch {
      // Ignore fullscreen denial quietly
    }
  }, []);

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <motion.section
      className="video-stage"
      aria-label="Surprise video"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="video-ambient-glow" aria-hidden="true" />

      <div className="video-shell">
        <motion.div
          className="video-header"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="video-kicker">Made Just For You</span>
          <h1 className="video-title">Your Surprise</h1>
          {!hasError && (
            <button
              type="button"
              className={`video-sound-pill ${isMuted || volume === 0 ? 'video-sound-pill--muted' : ''}`}
              onClick={isMuted || volume === 0 || needsUserPlay ? handleResumeExplicit : toggleMute}
            >
              {isMuted || volume === 0 || needsUserPlay ? (
                <>
                  <VolumeX size={13} strokeWidth={1.8} />
                  <span>Tap for Sound</span>
                </>
              ) : (
                <>
                  <Volume2 size={13} strokeWidth={1.8} />
                  <span>Sound On</span>
                </>
              )}
            </button>
          )}
        </motion.div>

        <div className="video-frame" ref={frameRef}>
          {hasError ? (
            <div className="video-fallback">
              <p className="video-fallback-title">We couldn’t load the surprise video.</p>
              <p className="video-fallback-sub">
                Make sure <code>public/videos/video-surprise.mp4</code> is available and try again.
              </p>
              <button type="button" className="btn-editorial btn-editorial--gold" onClick={onContinue}>
                <span>Continue</span>
                <ArrowRight size={15} strokeWidth={1.75} />
              </button>
            </div>
          ) : (
            <>
              <video
                ref={videoRef}
                className="video-element"
                src={videoSrc}
                playsInline
                preload="auto"
                onClick={togglePlayPause}
                onLoadedMetadata={(e) => {
                  const v = e.currentTarget;
                  setDuration(v.duration || 0);
                  setIsMuted(v.muted);
                  setVolume(v.volume);
                }}
                onVolumeChange={(e) => {
                  const v = e.currentTarget;
                  setIsMuted(v.muted);
                  setVolume(v.volume);
                }}
                onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
                onPlay={() => {
                  setIsPlaying(true);
                  setNeedsUserPlay(false);
                }}
                onPause={() => setIsPlaying(false)}
                onEnded={() => {
                  setIsPlaying(false);
                  setHasEnded(true);
                }}
                onError={() => setHasError(true)}
              />

              {/* Audible autoplay blocked fallback — never plays muted silently */}
              <AnimatePresence>
                {needsUserPlay && !hasEnded && (
                  <motion.div
                    className="video-overlay"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <button
                      type="button"
                      className="btn-editorial btn-editorial--gold"
                      onClick={handleResumeExplicit}
                    >
                      <Play size={16} fill="currentColor" strokeWidth={1.5} />
                      <span>Play Your Surprise</span>
                    </button>
                    <p className="video-overlay-note">Tap to play with original audio on</p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Finished overlay with Continue to Final Ending & Replay */}
              <AnimatePresence>
                {hasEnded && (
                  <motion.div
                    className="video-overlay video-overlay--ended"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.45 }}
                  >
                    <p className="video-ended-note">Happy New Year 2027.</p>
                    <div className="video-ended-actions">
                      <button
                        type="button"
                        className="btn-editorial btn-editorial--gold"
                        onClick={onContinue}
                      >
                        <span>One Last Thing</span>
                        <ArrowRight size={15} strokeWidth={1.75} />
                      </button>
                      <button type="button" className="btn-ghost-light" onClick={handleReplay}>
                        <RotateCcw size={14} strokeWidth={1.75} />
                        <span>Replay Video</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Custom cinematic controls bar */}
              <div className="video-controls" role="group" aria-label="Video controls">
                <button
                  type="button"
                  className="video-ctrl-btn"
                  onClick={togglePlayPause}
                  aria-label={isPlaying ? 'Pause video' : 'Play video'}
                >
                  {isPlaying ? <Pause size={16} /> : <Play size={16} fill="currentColor" />}
                </button>

                <span className="video-time">
                  {formatTime(currentTime)} / {formatTime(duration)}
                </span>

                <input
                  type="range"
                  className="video-scrubber"
                  min={0}
                  max={duration || 0}
                  step={0.1}
                  value={currentTime}
                  onChange={handleSeek}
                  aria-label="Seek video"
                  style={{ '--seek-pct': `${progressPct}%` }}
                />

                <button
                  type="button"
                  className="video-ctrl-btn"
                  onClick={toggleMute}
                  aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                >
                  {isMuted || volume === 0 ? <VolumeX size={16} /> : <Volume2 size={16} />}
                </button>

                <input
                  type="range"
                  className="video-volume"
                  min={0}
                  max={1}
                  step={0.05}
                  value={isMuted ? 0 : volume}
                  onChange={handleVolumeChange}
                  aria-label="Video volume"
                />

                <button
                  type="button"
                  className="video-ctrl-btn"
                  onClick={toggleFullscreen}
                  aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                >
                  {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
                </button>
              </div>
            </>
          )}
        </div>

        <div className="video-below-actions">
          {hasEnded ? (
            <span className="video-below-hint">Ready for the night sky?</span>
          ) : (
            <button type="button" className="video-skip-link" onClick={onContinue}>
              <span>Continue to Finale</span>
              <ArrowRight size={13} strokeWidth={1.7} />
            </button>
          )}
        </div>
      </div>
    </motion.section>
  );
}
