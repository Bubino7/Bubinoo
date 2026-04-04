import { useRef, useState, useEffect, useLayoutEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  Vector3,
  Mesh,
  Group,
  Object3D,
  MathUtils,
  AnimationClip,
  PropertyBinding,
  LoopOnce,
  KeyframeTrack,
} from 'three';
import { useTexture, Line, useGLTF, useAnimations } from '@react-three/drei';
import type { IntroState, KickDirection } from './types';
import logoUrl from '../../assets/brand/logo.png';

interface BallProps {
  state: IntroState;
  direction: KickDirection;
}

const BALL_START_POS_ARRAY = [0, 0.2, 2] as const;
const BALL_R = 0.14;
const BALL_PHYS = {
  gravity: 24,
  airDrag: 0.38,
  airDragMiss: 0.14,
  groundRestitution: 0.52,
  groundFriction: 0.78,
  bounceImpulse: 10,
  missSideSpeed: 28,
  missOverSpeed: 20,
} as const;

/**
 * Side: long carry — wide + deep -Z. Over: apex well above crossbar (~y=3) then drop behind goal.
 */
const MISS_FLIGHT_TARGET = {
  sideLeft: new Vector3(-9.2, 3.6, -15.2),
  sideRight: new Vector3(9.2, 3.6, -15.2),
  overLeft: new Vector3(-2.6, 13.5, -11.2),
  overRight: new Vector3(2.6, 13.5, -11.2),
} as const;

const GOAL_LINE_Z = -5.15;

function isMissDirection(d: KickDirection): boolean {
  return d === 'missLeft' || d === 'missRight' || d === 'missOverLeft' || d === 'missOverRight';
}

function initMissVelocity(dir: KickDirection, from: Vector3, out: Vector3) {
  let aim: Vector3;
  let speed: number;
  if (dir === 'missLeft') {
    aim = MISS_FLIGHT_TARGET.sideLeft;
    speed = BALL_PHYS.missSideSpeed;
  } else if (dir === 'missRight') {
    aim = MISS_FLIGHT_TARGET.sideRight;
    speed = BALL_PHYS.missSideSpeed;
  } else if (dir === 'missOverLeft') {
    aim = MISS_FLIGHT_TARGET.overLeft;
    speed = BALL_PHYS.missOverSpeed;
  } else if (dir === 'missOverRight') {
    aim = MISS_FLIGHT_TARGET.overRight;
    speed = BALL_PHYS.missOverSpeed;
  } else {
    out.set(0, 0, 0);
    return;
  }
  out.copy(aim).sub(from);
  const len = out.length();
  if (len < 1e-5) return;
  out.normalize().multiplyScalar(speed);
}

export function Ball({ state, direction }: BallProps) {
  const meshRef = useRef<Mesh>(null);
  const velRef = useRef(new Vector3());
  const phaseRef = useRef<'goal_approach' | 'air'>('goal_approach');
  const bouncedRef = useRef(false);
  const missLaunchedRef = useRef(false);
  const bounceDirScratch = useRef(new Vector3());

  const startPos = new Vector3(0, 0.2, 2);
  const saveCatchLeft = new Vector3(-1.75, 1.12, -4.28);
  const saveCatchRight = new Vector3(1.75, 1.12, -4.28);

  const integrateBall = (
    mesh: Mesh,
    delta: number,
    opts?: { settleBehindGoal?: boolean; lighterAirDrag?: boolean },
  ) => {
    const v = velRef.current;
    v.y -= BALL_PHYS.gravity * delta;
    mesh.position.addScaledVector(v, delta);
    const drag = opts?.lighterAirDrag ? BALL_PHYS.airDragMiss : BALL_PHYS.airDrag;
    v.multiplyScalar(Math.max(0, 1 - drag * delta));

    if (mesh.position.y < BALL_R) {
      mesh.position.y = BALL_R;
      if (Math.abs(v.y) > 0.35) {
        v.y *= -BALL_PHYS.groundRestitution;
        v.x *= BALL_PHYS.groundFriction;
        v.z *= BALL_PHYS.groundFriction;
      } else {
        v.y = 0;
        v.x *= 0.9;
        v.z *= 0.9;
      }
    }

    const behindGoal = mesh.position.z < GOAL_LINE_Z;
    const grounded = mesh.position.y <= BALL_R + 0.02;
    if (opts?.settleBehindGoal && grounded && behindGoal) {
      v.x *= 0.82;
      v.z *= 0.82;
      const hSpd = Math.hypot(v.x, v.z);
      if (hSpd < 0.22 && Math.abs(v.y) < 0.06) {
        v.set(0, 0, 0);
      }
    }

    mesh.rotation.x -= delta * (12 + v.length() * 0.9);
    mesh.rotation.z += delta * v.x * 2.2;
  };

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    const mesh = meshRef.current;

    if (state === 'introAnimation' || state === 'idle' || state === 'awaitingChoice') {
      mesh.position.lerp(startPos, MathUtils.damp(0, 1, 4, delta));
      velRef.current.set(0, 0, 0);
      phaseRef.current = 'goal_approach';
      bouncedRef.current = false;
      missLaunchedRef.current = false;
      return;
    }

    const inPlay =
      state === 'shotInProgress' ||
      state === 'saveMoment' ||
      state === 'missMoment' ||
      state === 'missCover' ||
      state === 'transitionToHome' ||
      state === 'done';

    if (!inPlay) return;

    const onGoal = direction === 'left' || direction === 'right';
    const miss = direction !== null && isMissDirection(direction);

    if (onGoal) {
      if (phaseRef.current === 'goal_approach') {
        const target = direction === 'left' ? saveCatchLeft : saveCatchRight;
        mesh.position.lerp(target, MathUtils.damp(0, 1, 5.2, delta));

        const closeEnough = mesh.position.distanceTo(target) < 0.17;
        const savePhase = state !== 'shotInProgress';
        if (!bouncedRef.current && (closeEnough || savePhase)) {
          bouncedRef.current = true;
          phaseRef.current = 'air';
          // Von od brány: ďalej do strany (od stredu) + silno dopredu k hrisku/kamere (+Z), nie späť do stredu
          bounceDirScratch.current.set(
            direction === 'left' ? -2.5 : 2.5,
            1.05,
            4.8,
          );
          bounceDirScratch.current.normalize().multiplyScalar(BALL_PHYS.bounceImpulse);
          velRef.current.copy(bounceDirScratch.current);
        }
        mesh.rotation.x -= 12 * delta;
        return;
      }

      integrateBall(mesh, delta);
      return;
    }

    if (miss && direction) {
      if (!missLaunchedRef.current) {
        missLaunchedRef.current = true;
        initMissVelocity(direction, startPos, velRef.current);
      }
      integrateBall(mesh, delta, { settleBehindGoal: true, lighterAirDrag: true });
    }
  });

  return (
    <mesh ref={meshRef} position={BALL_START_POS_ARRAY} castShadow>
      <sphereGeometry args={[BALL_R, 32, 32]} />
      <meshStandardMaterial color="#ffffff" wireframe />
    </mesh>
  );
}

interface GoalkeeperProps {
  state: IntroState;
  direction: KickDirection;
}

const GK_START_POS_ARRAY = [0, 0, -5.2] as const; // Lowered to ground level

/** mixamorigHips (no _) vs mixamorig_Hips — same Mixamo rig, different FBX/GLTF exporters. */
function resolveBoneNameForRig(nodeName: string, rigRoot: Object3D): string | null {
  if (PropertyBinding.findNode(rigRoot, nodeName)) return nodeName;
  if (nodeName.startsWith('mixamorig') && !nodeName.startsWith('mixamorig_')) {
    const underscored = `mixamorig_${nodeName.slice('mixamorig'.length)}`;
    if (PropertyBinding.findNode(rigRoot, underscored)) return underscored;
  }
  return null;
}

function cloneTrackWithName(track: KeyframeTrack, newName: string): KeyframeTrack {
  const Ctor = track.constructor as typeof KeyframeTrack;
  const next = new Ctor(newName, track.times.slice(), track.values.slice());
  next.setInterpolation(track.getInterpolation());
  return next;
}

/** Keep only tracks that bind to this rig; rename Mixamo bone paths when exporter naming differs. */
function clipTracksMatchingRig(source: AnimationClip | undefined, rigRoot: Object3D, clipName: string): AnimationClip | null {
  if (!source) return null;
  const tracks: KeyframeTrack[] = [];
  for (const track of source.tracks) {
    try {
      const parsed = PropertyBinding.parseTrackName(track.name);
      const resolved = resolveBoneNameForRig(parsed.nodeName, rigRoot);
      if (!resolved) continue;
      const newName = resolved === parsed.nodeName ? track.name : track.name.replace(parsed.nodeName, resolved);
      tracks.push(newName === track.name ? track : cloneTrackWithName(track as KeyframeTrack, newName));
    } catch {
      continue;
    }
  }
  if (tracks.length === 0) return null;
  return new AnimationClip(clipName, source.duration, tracks);
}

const GK_MODEL_SCALE = 0.01;

export function Goalkeeper({ state, direction }: GoalkeeperProps) {
  const groupRef = useRef<Group>(null);
  const modelScaleRef = useRef<Group>(null);

  const { scene: mainScene, animations: idleAnims } = useGLTF('/models/Goalkeeper Idle.glb');
  // Left.glb clip is a different motion on this rig; Right.glb matches. Mirror on X for dives to the right.
  const { animations: diveAnims } = useGLTF('/models/Goalkeeper Diving Save Right.glb');

  const gkAnimationClips = useMemo(() => {
    const rigRoot = mainScene;
    const idle = clipTracksMatchingRig(idleAnims[0], rigRoot, 'Idle');
    const dive = clipTracksMatchingRig(diveAnims[0], rigRoot, 'Dive');
    return [idle, dive].filter(Boolean) as AnimationClip[];
  }, [mainScene, idleAnims, diveAnims]);

  const { actions } = useAnimations(gkAnimationClips, groupRef);

  const startPos = new Vector3(0, 0, -5.2);

  useEffect(() => {
    if (!mainScene) return;
    mainScene.traverse((child) => {
      if ((child as Mesh).isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
  }, [mainScene]);

  useLayoutEffect(() => {
    const g = modelScaleRef.current;
    if (g) g.scale.set(GK_MODEL_SCALE, GK_MODEL_SCALE, GK_MODEL_SCALE);
  }, [mainScene]);

  // Start dive only on shotInProgress — entering saveMoment/missMoment/transition must not reset().play() again.
  useEffect(() => {
    if (!actions) return;

    if (state === 'idle' || state === 'awaitingChoice' || state === 'introAnimation') {
      actions['Dive']?.fadeOut(0.25);
      actions['Idle']?.reset().fadeIn(0.25).play();
    } else if (state === 'shotInProgress') {
      actions['Idle']?.fadeOut(0.12);
      const dive = actions['Dive'];
      if (dive) {
        dive.clampWhenFinished = true;
        dive.setLoop(LoopOnce, 1);
        dive.reset().fadeIn(0.12).play();
      }
    }
  }, [state, direction, actions]);

  useFrame((_, delta) => {
    if (groupRef.current) {
      if (state === 'idle' || state === 'awaitingChoice' || state === 'introAnimation') {
        groupRef.current.position.lerp(startPos, MathUtils.damp(0, 1, 4, delta));
      } else if (
        state === 'shotInProgress' ||
        state === 'saveMoment' ||
        state === 'missMoment' ||
        state === 'missCover' ||
        state === 'transitionToHome'
      ) {
        groupRef.current.position.lerp(startPos, MathUtils.damp(0, 1, 4, delta));
      }
    }

    const scaleGroup = modelScaleRef.current;
    if (scaleGroup) {
      const inShot =
        state === 'shotInProgress' ||
        state === 'saveMoment' ||
        state === 'missMoment' ||
        state === 'missCover' ||
        state === 'transitionToHome';
      const toRight = direction === 'right' || direction === 'missRight' || direction === 'missOverRight';
      const sx = inShot && toRight ? -GK_MODEL_SCALE : GK_MODEL_SCALE;
      scaleGroup.scale.set(sx, GK_MODEL_SCALE, GK_MODEL_SCALE);
    }
  });

  return (
    <group ref={groupRef} position={GK_START_POS_ARRAY} dispose={null}>
      <group ref={modelScaleRef}>
        <primitive object={mainScene} />
      </group>
    </group>
  );
}

useGLTF.preload('/models/Goalkeeper Idle.glb');
useGLTF.preload('/models/Goalkeeper Diving Save Right.glb');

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
