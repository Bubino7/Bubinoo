import { useState, useCallback } from 'react';
import type { IntroState, KickDirection } from './types';

export function useIntroStateMachine() {
  const [state, setState] = useState<IntroState>('introAnimation');
  const [direction, setDirection] = useState<KickDirection>(null);

  const startIntro = useCallback(() => {
    if (state === 'introAnimation') {
      setTimeout(() => {
        setState('awaitingChoice');
      }, 3000); // 3s of intro animation before camera pans down
    } else if (state === 'idle') {
      setState('awaitingChoice');
    }
  }, [state]);

  const handleKickInteraction = useCallback((dir: 'left' | 'right') => {
    if (state !== 'awaitingChoice') return; // Guard to prevent spamming
    
    setDirection(dir);
    setState('shotInProgress');
    
    // Simulate the sequence of events
    setTimeout(() => {
      setState('saveMoment');
      
      setTimeout(() => {
        setState('transitionToHome');
      }, 1500); // 1.5s for save moment
      
    }, 1500); // 1.5s for the shot to reach the goal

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
