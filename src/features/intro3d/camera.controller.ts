import { useFrame, useThree } from '@react-three/fiber';
import { Vector3, MathUtils } from 'three';
import { useRef } from 'react';
import type { IntroState } from './types';

// TODO(INTRO-03): camera dolly/track transition behind ball

const IDLE_POS = new Vector3(0, 2, 8);
const AWAITING_POS = new Vector3(0, 1.5, 6);
const SHOT_POS = new Vector3(0, 2, 4);
const SAVE_POS = new Vector3(0, 1, 3);

// For intro camera looking up
const INTRO_POS = new Vector3(0, 1, 8);
const INTRO_LOOK_AT = new Vector3(0, 8, -2);
const NORMAL_LOOK_AT = new Vector3(0, 1, -5);

export function useCameraController(state: IntroState, reducedMotion: boolean = false) {
  const { camera } = useThree();
  const currentLookAt = useRef(new Vector3(0, 8, -2));

  useFrame((_, delta) => {
    // Determine target position based on state
    let targetPos = IDLE_POS;
    let targetLookAt = NORMAL_LOOK_AT;

    switch (state) {
      case 'introAnimation':
        targetPos = INTRO_POS;
        targetLookAt = INTRO_LOOK_AT;
        break;
      case 'idle':
        targetPos = IDLE_POS;
        targetLookAt = NORMAL_LOOK_AT;
        break;
      case 'awaitingChoice':
        targetPos = AWAITING_POS;
        targetLookAt = NORMAL_LOOK_AT;
        break;
      case 'shotInProgress':
        targetPos = SHOT_POS;
        targetLookAt = NORMAL_LOOK_AT;
        break;
      case 'saveMoment':
        targetPos = SAVE_POS;
        targetLookAt = NORMAL_LOOK_AT;
        break;
      case 'transitionToHome':
      case 'done':
        targetPos = SAVE_POS;
        targetLookAt = NORMAL_LOOK_AT;
        break;
    }

    if (reducedMotion) {
      // Instantly jump to avoid motion
      camera.position.copy(targetPos);
      currentLookAt.current.copy(targetLookAt);
    } else {
      // Lerp for smooth scripted movement
      // Make panning slightly slower to feel more cinematic
      const lerpFactor = state === 'awaitingChoice' ? 2 : 4;
      camera.position.lerp(targetPos, MathUtils.damp(0, 1, lerpFactor, delta));
      currentLookAt.current.lerp(targetLookAt, MathUtils.damp(0, 1, lerpFactor, delta));
    }
    
    // Apply interpolated lookAt
    camera.lookAt(currentLookAt.current);
  });
}
