import { useState, useCallback, useRef } from 'react';
import type { IntroState, KickDirection } from './types';

export function useIntroStateMachine() {
  const [state, setState] = useState<IntroState>('introAnimation');
  const [direction, setDirection] = useState<KickDirection>(null);
  const isKicking = useRef(false);

  const startIntro = useCallback(() => {
    if (state === 'introAnimation') {
      setTimeout(() => {
        setState('awaitingChoice');
      }, 3000); // 3s of intro animation before camera pans down
    } else if (state === 'idle') {
      setState('awaitingChoice');
    }
  }, [state]);

  const handleKickInteraction = useCallback((dir: KickDirection) => {
    if (state !== 'awaitingChoice' || isKicking.current) return; // Guard to prevent spamming
    isKicking.current = true; // Lock interactions
    
    setDirection(dir);
    setState('shotInProgress');
    
    const isMiss = dir === 'missLeft' || dir === 'missRight' || dir === 'missOverLeft' || dir === 'missOverRight';
    
    if (isMiss) {
      // Miss sequence
      setTimeout(() => {
        setState('missMoment'); // Text fades in slightly earlier
      }, 900); 
      
      setTimeout(() => {
        setState('idle'); // Text fades out, ball & camera slowly reset
        setDirection(null); 
        setTimeout(() => {
          setState('awaitingChoice'); // Ready for next kick
          isKicking.current = false; // Unlock interactions
        }, 2000); // 2s to let ball return smoothly
      }, 3500); // 1500ms flight + 2000ms reading text
    } else {
      // Success sequence (no replays)
      setTimeout(() => {
        setState('saveMoment'); // Camera accelerates zooming in
        setTimeout(() => {
          setState('transitionToHome'); // Fade to black
        }, 1500); // Wait 1.5s for zoom in before fading to black
      }, 1500); // Initial ball flight time
    }

  }, [state]);

  return {
    state,
    setState,
    direction,
    setDirection,
    startIntro,
    handleKickInteraction
  };
}
