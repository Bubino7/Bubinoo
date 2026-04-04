import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Vector3, Mesh, Group, MathUtils } from 'three';
import { useTexture, Line } from '@react-three/drei';
import type { IntroState, KickDirection } from './types';
import logoUrl from '../../assets/brand/logo.png';

interface BallProps {
  state: IntroState;
  direction: KickDirection;
}

const BALL_START_POS_ARRAY = [0, 0.2, 2] as const;

export function Ball({ state, direction }: BallProps) {
  const meshRef = useRef<Mesh>(null);
  // Keep Vector3 for internal useFrame logic
  const startPos = new Vector3(0, 0.2, 2);
  const targetPosLeft = new Vector3(-2.4, 1, -5);
  const targetPosRight = new Vector3(2.4, 1, -5);
  const targetPosMissLeft = new Vector3(-5, 1, -5);
  const targetPosMissRight = new Vector3(5, 1, -5);
  const targetPosMissOverLeft = new Vector3(-2, 4.5, -6);
  const targetPosMissOverRight = new Vector3(2, 4.5, -6);

  useFrame((_, delta) => {
    if (!meshRef.current) return;

    // TODO(INTRO-13): add real ball spin + improved arc

    if (state === 'idle' || state === 'awaitingChoice') {
      // Smoothly rewind back to start for replays
      meshRef.current.position.lerp(startPos, MathUtils.damp(0, 1, 4, delta));
    } else if (state === 'shotInProgress' || state === 'saveMoment' || state === 'missMoment' || state === 'transitionToHome') {
      let targetPos = startPos;
      if (direction === 'left') targetPos = targetPosLeft;
      else if (direction === 'right') targetPos = targetPosRight;
      else if (direction === 'missLeft') targetPos = targetPosMissLeft;
      else if (direction === 'missRight') targetPos = targetPosMissRight;
      else if (direction === 'missOverLeft') targetPos = targetPosMissOverLeft;
      else if (direction === 'missOverRight') targetPos = targetPosMissOverRight;

      // Simple lerp towards the target (slower speed)
      meshRef.current.position.lerp(targetPos, MathUtils.damp(0, 1, 3.5, delta));

      // Add simple spin (slower)
      meshRef.current.rotation.x -= 8 * delta;
    }
  });

  return (
    <mesh ref={meshRef} position={BALL_START_POS_ARRAY} castShadow>
      <sphereGeometry args={[0.2, 32, 32]} />
      <meshStandardMaterial color="#ffffff" wireframe />
    </mesh>
  );
}

interface GoalkeeperProps {
  state: IntroState;
  direction: KickDirection;
}

const GK_START_POS_ARRAY = [0, 1, -5] as const;

export function Goalkeeper({ state, direction }: GoalkeeperProps) {
  const groupRef = useRef<Group>(null);
  // Keep Vector3 for internal useFrame logic
  const startPos = new Vector3(0, 1, -5);
  const divePosLeft = new Vector3(-2, 0.5, -4.5);
  const divePosRight = new Vector3(2, 0.5, -4.5);

  useFrame((_, delta) => {
    if (!groupRef.current) return;

    // TODO(INTRO-12): integrate skeletal goalkeeper animations
    // TODO(INTRO-06): trigger goalkeeper left/right jump animation

    if (state === 'idle' || state === 'awaitingChoice') {
      groupRef.current.position.lerp(startPos, MathUtils.damp(0, 1, 4, delta));
      groupRef.current.rotation.z = MathUtils.lerp(groupRef.current.rotation.z, 0, MathUtils.damp(0, 1, 4, delta));
    } else if (state === 'shotInProgress' || state === 'saveMoment' || state === 'missMoment' || state === 'transitionToHome') {
      let targetPos = startPos;
      let targetRotationZ = 0;
      
      const isLeft = direction === 'left' || direction === 'missLeft' || direction === 'missOverLeft';
      const isRight = direction === 'right' || direction === 'missRight' || direction === 'missOverRight';

      if (isLeft) {
        targetPos = divePosLeft;
        targetRotationZ = Math.PI / 4;
      } else if (isRight) {
        targetPos = divePosRight;
        targetRotationZ = -Math.PI / 4;
      }

      // Delayed reaction could be added here, simple lerp for MVP (slower speed)
      groupRef.current.position.lerp(targetPos, MathUtils.damp(0, 1, 4, delta));
      groupRef.current.rotation.z = MathUtils.lerp(groupRef.current.rotation.z, targetRotationZ, MathUtils.damp(0, 1, 6, delta));
    }
  });

  return (
    <group ref={groupRef} position={GK_START_POS_ARRAY}>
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
      <mesh position={[-3.6, 1.5, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.05, 0.05, 3]} />
        <meshStandardMaterial color="#dddddd" />
      </mesh>
      <mesh position={[3.6, 1.5, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.05, 0.05, 3]} />
        <meshStandardMaterial color="#dddddd" />
      </mesh>
      {/* Crossbar */}
      <mesh position={[0, 3, 0]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
        <cylinderGeometry args={[0.05, 0.05, 7.2]} />
        <meshStandardMaterial color="#dddddd" />
      </mesh>
    </group>
  );
}

interface LogoProps {
  state: IntroState;
}

const LOGO_START_POS_ARRAY = [0, 8, -2] as const;
const LOGO_START_SCALE_ARRAY = [3.8, 3.8, 3.8] as const;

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
    <mesh ref={meshRef} position={LOGO_START_POS_ARRAY} scale={LOGO_START_SCALE_ARRAY}>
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

export interface AimingSystemProps {
  state: IntroState;
  onKick?: (dir: KickDirection) => void;
}

export function AimingSystem({ state, onKick }: AimingSystemProps) {
  const [hovered, setHovered] = useState(false);
  const [targetPos, setTargetPos] = useState(new Vector3(0, 0, -5));
  
  if (state !== 'awaitingChoice') return null;

  const handlePointerMove = (e: any) => {
    e.stopPropagation(); // Only hit our plane
    setHovered(true);
    setTargetPos(new Vector3(e.point.x, e.point.y, e.point.z));
    document.body.style.cursor = 'crosshair';
  };

  const handlePointerOut = () => {
    setHovered(false);
    document.body.style.cursor = 'default';
  };

  const handleClick = (e: any) => {
    e.stopPropagation();
    document.body.style.cursor = 'default';
    if (onKick) {
      let dir: KickDirection = null;
      if (e.point.y > 3.0) {
        dir = e.point.x < 0 ? 'missOverLeft' : 'missOverRight';
      } else if (e.point.x < -3.6) {
        dir = 'missLeft';
      } else if (e.point.x > 3.6) {
        dir = 'missRight';
      } else {
        dir = e.point.x < 0 ? 'left' : 'right';
      }
      
      onKick(dir);
    }
  };

  return (
    <group>
      {/* Invisible plane right in front of the goal for raycasting */}
      <mesh 
        position={[0, 2.5, -4.8]} 
        onPointerMove={handlePointerMove}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
      >
        {/* Made plane wider and taller (14x6) to allow missing over the goal and sides */}
        <planeGeometry args={[14, 6]} />
        <meshBasicMaterial transparent={true} opacity={0} depthWrite={false} />
      </mesh>
      
      {/* Visuals */}
      {hovered && (
        <group>
          {/* Target indicator */}
          <mesh position={targetPos}>
            <sphereGeometry args={[0.15, 16, 16]} />
            <meshBasicMaterial color="#ffffff" transparent={true} opacity={0.8} />
          </mesh>
          {/* Aiming line from ball to target */}
          <Line 
            points={[new Vector3(0, 0.2, 2), targetPos]} 
            color="#ffffff" 
            lineWidth={2}
            dashed={true}
            dashScale={2}
            dashSize={0.2}
            dashOffset={0}
            transparent={true}
            opacity={0.5}
          />
        </group>
      )}
    </group>
  );
}
