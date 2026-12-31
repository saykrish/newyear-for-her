import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import NewYearIntro from './components/NewYearIntro.jsx';
import PinChallenge from './components/PinChallenge.jsx';
import SuccessScreen from './components/SuccessScreen.jsx';
import MemoryJourney from './components/MemoryJourney.jsx';
import PersonalLetter from './components/PersonalLetter.jsx';
import GiftUnwrap from './components/GiftUnwrap.jsx';
import SurpriseVideo from './components/SurpriseVideo.jsx';
import FinalSurprise from './components/FinalSurprise.jsx';
import MusicToggle from './components/MusicToggle.jsx';
import { JOURNEY_MEMORIES, assetPath } from './data/memories.js';

const STAGES = {
  INTRO: 'intro',
  PIN: 'pin',
  SUCCESS: 'success',
  JOURNEY: 'journey',
  LETTER: 'letter',
  GIFT: 'gift',
  VIDEO: 'video',
  ENDING: 'ending',
};

export default function App() {
  const [stage, setStage] = useState(STAGES.INTRO);
  const [mutingForGiftOpen, setMutingForGiftOpen] = useState(false);

  // Preload memory photos quietly in the background
  useEffect(() => {
    JOURNEY_MEMORIES.forEach((memory) => {
      if (!memory.image) return;
      const img = new Image();
      img.src = assetPath(memory.image);
    });
  }, []);

  // Scroll to top cleanly when changing stages
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [stage]);

  // Match browser theme-color to each stage's mood
  useEffect(() => {
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (!metaTheme) return;
    if (stage === STAGES.GIFT || stage === STAGES.VIDEO) {
      metaTheme.setAttribute('content', '#481C2D');
    } else if (stage === STAGES.ENDING) {
      metaTheme.setAttribute('content', '#0B070E');
    } else if (stage === STAGES.LETTER) {
      metaTheme.setAttribute('content', '#563B34');
    } else {
      metaTheme.setAttribute('content', '#FFF7E9');
    }
  }, [stage]);

  const goToPin = useCallback(() => setStage(STAGES.PIN), []);
  const goToSuccess = useCallback(() => setStage(STAGES.SUCCESS), []);
  const goToJourney = useCallback(() => {
    setMutingForGiftOpen(false);
    setStage(STAGES.JOURNEY);
  }, []);
  const goToLetter = useCallback(() => setStage(STAGES.LETTER), []);
  const goToGift = useCallback(() => {
    setMutingForGiftOpen(false);
    setStage(STAGES.GIFT);
  }, []);
  const goToVideo = useCallback(() => {
    setMutingForGiftOpen(false);
    setStage(STAGES.VIDEO);
  }, []);
  const goToEnding = useCallback(() => {
    setMutingForGiftOpen(false);
    setStage(STAGES.ENDING);
  }, []);
  const replayAll = useCallback(() => {
    setMutingForGiftOpen(false);
    setStage(STAGES.INTRO);
  }, []);

  const isDarkStage =
    stage === STAGES.GIFT ||
    stage === STAGES.VIDEO ||
    stage === STAGES.LETTER ||
    stage === STAGES.ENDING;
  const isVideoStage = stage === STAGES.VIDEO;

  return (
    <MotionConfig reducedMotion="user">
      <div className="app-shell">
        {/* Global subtle paper grain overlay */}
        <div
          className={`grain-overlay ${isDarkStage ? 'grain-overlay--dark' : ''}`}
          style={{ backgroundImage: `url(${assetPath('textures/grain.svg')})` }}
          aria-hidden="true"
        />

        {/* Soft romantic background song (auto-paused strictly during the surprise video) */}
        <MusicToggle
          isDark={isDarkStage}
          forcePause={isVideoStage || mutingForGiftOpen}
          hidden={isVideoStage}
        />

        {/* Single-stage cinematic experience flow:
            Intro → Secret PIN → Success → Our Journey → Love Letter → Gift Unwrap → Surprise Video → Final Ending */}
        <main>
          <AnimatePresence mode="wait">
            {stage === STAGES.INTRO && (
              <NewYearIntro key="stage-intro" onComplete={goToPin} />
            )}

            {stage === STAGES.PIN && (
              <PinChallenge key="stage-pin" onSuccess={goToSuccess} />
            )}

            {stage === STAGES.SUCCESS && (
              <SuccessScreen key="stage-success" onComplete={goToJourney} />
            )}

            {stage === STAGES.JOURNEY && (
              <MemoryJourney key="stage-journey" onContinue={goToLetter} />
            )}

            {stage === STAGES.LETTER && (
              <PersonalLetter key="stage-letter" onContinue={goToGift} />
            )}

            {stage === STAGES.GIFT && (
              <GiftUnwrap
                key="stage-gift"
                onStartUnwrap={() => setMutingForGiftOpen(true)}
                onUnwrapped={goToVideo}
              />
            )}

            {stage === STAGES.VIDEO && (
              <SurpriseVideo key="stage-video" onContinue={goToEnding} />
            )}

            {stage === STAGES.ENDING && (
              <FinalSurprise
                key="stage-ending"
                onReliveJourney={goToJourney}
                onReplay={replayAll}
              />
            )}
          </AnimatePresence>
        </main>
      </div>
    </MotionConfig>
  );
}
