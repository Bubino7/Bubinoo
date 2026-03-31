import { useFrame, useThree } from '@react-three/fiber';
import { Vector3, MathUtils } from 'three';
import type { IntroState } from './types';

// TODO(INTRO-03): camera dolly/track transition behind ball

const IDLE_POS = new Vector3(0, 2, 8);
const AWAITING_POS = new Vector3(0, 1.5, 6);
const SHOT_POS = new Vector3(0, 2, 4);
const SAVE_POS = new Vector3(0, 1, 3);

export function useCameraController(state: IntroState, reducedMotion: boolean = false) {
  const { camera } = useThree();

  useFrame((_, delta) => {
    // Determine target position based on state
    let targetPos = IDLE_POS;

    switch (state) {
      case 'idle':
        targetPos = IDLE_POS;
        break;
      case 'awaitingChoice':
        targetPos = AWAITING_POS;
        break;
      case 'shotInProgress':
        targetPos = SHOT_POS;
        break;
      case 'saveMoment':
        targetPos = SAVE_POS;
        break;
      case 'transitionToHome':
      case 'done':
        targetPos = SAVE_POS;
        break;
    }

    if (reducedMotion) {
      // Instantly jump to avoid motion
      camera.position.copy(targetPos);
    } else {
      // Lerp for smooth scripted movement
      camera.position.lerp(targetPos, MathUtils.damp(0, 1, 4, delta));
    }
    
    // Always look at the goal area (0, 0, -5) approximately
    const targetLookAt = new Vector3(0, 1, -5);
    // Let's create a temp vector for current lookAt if needed, or just let lookAt jump
    // For smooth lookAt, we'd need to lerp a target vector. For MVP, lookAt(targetLookAt) is fine.
    camera.lookAt(targetLookAt);
  });
}
