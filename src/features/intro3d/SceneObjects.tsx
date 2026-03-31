import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Vector3, Mesh, Group, MathUtils } from 'three';
import type { IntroState, KickDirection } from './types';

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

export function LogoPlaceholder() {
  const meshRef = useRef<Mesh>(null);
  
  useFrame(({ clock }) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = clock.getElapsedTime() * 0.5;
      meshRef.current.position.y = 4 + Math.sin(clock.getElapsedTime()) * 0.2;
    }
  });

  return (
    <mesh ref={meshRef} position={[0, 4, -4]} castShadow>
      {/* TODO(INTRO-01): load logo model / fallback geometry */}
      <boxGeometry args={[2, 0.5, 0.2]} />
      <meshStandardMaterial color="#00ffcc" />
    </mesh>
  );
}
