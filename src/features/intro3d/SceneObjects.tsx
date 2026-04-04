import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Vector3, Mesh, Group, MathUtils } from 'three';
import { useTexture } from '@react-three/drei';
import type { IntroState, KickDirection } from './types';
import logoUrl from '../../assets/brand/logo.png';

interface BallProps {
  state: IntroState;
  direction: KickDirection;
}

export function Ball({ state, direction }: BallProps) {
  const meshRef = useRef<Mesh>(null);
  const startPos = new Vector3(0, 0.2, 2);
  const targetPosLeft = new Vector3(-2, 1, -5);
  const targetPosRight = new Vector3(2, 1, -5);

  useFrame((_, delta) => {
    if (!meshRef.current) return;

    // TODO(INTRO-13): add real ball spin + improved arc

    if (state === 'idle' || state === 'awaitingChoice') {
      // Idle state, just bounce a little or stay put
      // TODO(INTRO-02): spawn football + bounce in animation
      meshRef.current.position.copy(startPos);
    } else if (state === 'shotInProgress' || state === 'saveMoment' || state === 'transitionToHome') {
      const targetPos = direction === 'left' ? targetPosLeft : targetPosRight;

      // Simple lerp towards the target
      meshRef.current.position.lerp(targetPos, MathUtils.damp(0, 1, 5, delta));

      // Add simple spin
      meshRef.current.rotation.x -= 10 * delta;
    }
  });

  return (
    <mesh ref={meshRef} position={startPos} castShadow>
      <sphereGeometry args={[0.2, 32, 32]} />
      <meshStandardMaterial color="#ffffff" wireframe />
    </mesh>
  );
}

interface GoalkeeperProps {
  state: IntroState;
  direction: KickDirection;
}

export function Goalkeeper({ state, direction }: GoalkeeperProps) {
  const groupRef = useRef<Group>(null);
  const startPos = new Vector3(0, 1, -5);
  const divePosLeft = new Vector3(-1.5, 0.5, -4.5);
  const divePosRight = new Vector3(1.5, 0.5, -4.5);

  useFrame((_, delta) => {
    if (!groupRef.current) return;

    // TODO(INTRO-12): integrate skeletal goalkeeper animations
    // TODO(INTRO-06): trigger goalkeeper left/right jump animation

    if (state === 'idle' || state === 'awaitingChoice') {
      groupRef.current.position.lerp(startPos, MathUtils.damp(0, 1, 4, delta));
      groupRef.current.rotation.z = 0;
    } else if (state === 'shotInProgress' || state === 'saveMoment' || state === 'transitionToHome') {
      const targetPos = direction === 'left' ? divePosLeft : divePosRight;
      const targetRotationZ = direction === 'left' ? Math.PI / 4 : -Math.PI / 4;

      // Delayed reaction could be added here, simple lerp for MVP
      groupRef.current.position.lerp(targetPos, MathUtils.damp(0, 1, 6, delta));
      groupRef.current.rotation.z = MathUtils.lerp(groupRef.current.rotation.z, targetRotationZ, MathUtils.damp(0, 1, 8, delta));
    }
  });

  return (
    <group ref={groupRef} position={startPos}>
      {/* TODO(INTRO-04): render goal + goalkeeper placeholder rig */}
      <mesh castShadow>
        <boxGeometry args={[0.6, 1.8, 0.3]} />
        <meshStandardMaterial color="#ff0000" />
      </mesh>
    </group>
  );
}

export function GoalPlaceholder() {
  return (
    <group position={[0, 0, -5.2]}>
      {/* Posts */}
      <mesh position={[-3, 1.5, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.05, 0.05, 3]} />
        <meshStandardMaterial color="#dddddd" />
      </mesh>
      <mesh position={[3, 1.5, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.05, 0.05, 3]} />
        <meshStandardMaterial color="#dddddd" />
      </mesh>
      {/* Crossbar */}
      <mesh position={[0, 3, 0]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
        <cylinderGeometry args={[0.05, 0.05, 6]} />
        <meshStandardMaterial color="#dddddd" />
      </mesh>
    </group>
  );
}

interface LogoProps {
  state: IntroState;
}

export function LogoPlaceholder({ state }: LogoProps) {
  const meshRef = useRef<Mesh>(null);
  const materialRef = useRef<any>(null);
  const texture = useTexture(logoUrl);
  const basePos = useRef(new Vector3(0, 8, -2));
  const baseRotX = useRef(Math.PI / 5); // Start tilted down to face the camera looking up

  useFrame(({ clock }, delta) => {
    if (meshRef.current && materialRef.current) {
      const time = clock.getElapsedTime();
      const isIntro = state === 'introAnimation';

      // Intro targets
      const targetPos = isIntro ? new Vector3(0, 8, -2) : new Vector3(0, 4.2, -4.8);
      const targetScale = isIntro ? new Vector3(3.8, 3.8, 3.8) : new Vector3(1.27, 1.27, 1.27);
      const targetRotX = isIntro ? Math.PI / 5 : 0; // Angle down when high up so it's not squeezed by perspective

      // Lerp base position & rotation
      const lerpSpeed = isIntro ? 1 : 2; // Slower transition
      basePos.current.lerp(targetPos, MathUtils.damp(0, 1, lerpSpeed, delta));
      baseRotX.current = MathUtils.lerp(baseRotX.current, targetRotX, MathUtils.damp(0, 1, lerpSpeed, delta));

      // Apply base position + gentle floating
      meshRef.current.position.copy(basePos.current);
      if (!isIntro) {
        meshRef.current.position.y += Math.sin(time * 0.7) * 0.03;
      }

      // Lerp scale
      meshRef.current.scale.lerp(targetScale, MathUtils.damp(0, 1, lerpSpeed, delta));

      // Fade in smoothly (slower fade in during intro)
      const fadeSpeed = isIntro ? 0.6 : 1.5;
      materialRef.current.opacity = MathUtils.lerp(materialRef.current.opacity, 1, MathUtils.damp(0, 1, fadeSpeed, delta));

      // Apply base tilt + very slight floating tilt
      meshRef.current.rotation.x = baseRotX.current + Math.sin(time * 0.4) * 0.015;
      meshRef.current.rotation.z = Math.cos(time * 0.3) * 0.008;
    }
  });

  return (
    <mesh ref={meshRef} position={[0, 8, -2]} scale={[3.8, 3.8, 3.8]}>
      {/* Starting size, scale to texture aspect ratio if needed */}
      <planeGeometry args={[3.0, 2.0]} />
      <meshBasicMaterial
        ref={materialRef}
        map={texture}
        transparent={true}
        opacity={0} // Start invisible
        alphaTest={0.01} // Lowered alpha test to allow smooth fade in
        depthWrite={false}
      />
    </mesh>
  );
}
