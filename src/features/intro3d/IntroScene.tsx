import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows } from '@react-three/drei';
import type { IntroState, KickDirection } from './types';
import { useCameraController } from './camera.controller';
import { Ball, Goalkeeper, GoalPlaceholder, LogoPlaceholder, AimingSystem } from './SceneObjects';

interface IntroSceneProps {
  state: IntroState;
  direction: KickDirection;
  reducedMotion?: boolean;
  onKick?: (dir: KickDirection) => void;
}

// Separate component for the 3D content so it can use R3F hooks
function SceneContent({ state, direction, reducedMotion = false, onKick }: IntroSceneProps) {
  // Use custom camera logic
  useCameraController(state, direction, reducedMotion);

  return (
    <>
      <fog attach="fog" args={['#161210', 8, 25]} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} intensity={1} castShadow />

      <LogoPlaceholder state={state} />
      <GoalPlaceholder />
      <Goalkeeper state={state} direction={direction} />
      <Ball state={state} direction={direction} />
      <AimingSystem state={state} onKick={onKick} />

      {/* Ground and shadows */}
      <ContactShadows resolution={512} scale={20} blur={2} opacity={0.4} far={10} color="#000000" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, -0.01, 0]}>
        <planeGeometry args={[100, 100]} />
        <meshStandardMaterial color="#0f2614" transparent opacity={0.6} /> {/* Pitch green */}
      </mesh>

      {/* TODO(INTRO-05): clickable left/right zones for user kick choice */}
      {/* TODO(INTRO-10): performance budget (texture sizes, DPR clamp, shadows) */}
      {/* TODO(INTRO-11): replace placeholder meshes with GLB assets */}
      
      <Environment preset="city" />

      {/* OrbitControls len pre dev debug - could be hidden in production */}
      {import.meta.env.DEV && (
        <OrbitControls makeDefault enabled={false} /> // disabled by default so it doesn't fight our script
      )}
    </>
  );
}

export function IntroScene(props: IntroSceneProps) {
  return (
    <div className="intro-scene-wrapper" style={{ width: '100vw', height: '100vh', overflow: 'hidden' }}>
      {/* TODO(INTRO-08): add loading manager + progress UI */}
      {/* TODO(INTRO-15): loading screen tied to asset manager */}
      <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 2, 8], fov: 45 }}>
        <Suspense fallback={null}>
          <SceneContent {...props} />
        </Suspense>
      </Canvas>
    </div>
  );
}
