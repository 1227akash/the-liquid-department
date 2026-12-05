'use client';

import { useMemo, useRef, type MutableRefObject } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import {
  ContactShadows,
  Environment,
  Lightformer,
  RoundedBox,
  Sparkles,
} from '@react-three/drei';
import type { ThemeMode } from '@/components/providers/ThemeProvider';

interface HeroSceneProps {
  scrollRef: MutableRefObject<number>;
  mouseRef: MutableRefObject<{ x: number; y: number }>;
  lowPower: boolean;
  theme: ThemeMode;
}

function CocktailGlassAssembly({ scrollRef, mouseRef, lowPower, theme }: HeroSceneProps) {
  const groupRef = useRef<THREE.Group>(null);
  const liquidRef = useRef<THREE.Mesh>(null);
  const meniscusRef = useRef<THREE.Mesh>(null);
  const streamRef = useRef<THREE.Mesh>(null);
  const ice1Ref = useRef<THREE.Mesh>(null);
  const ice2Ref = useRef<THREE.Mesh>(null);
  const dropletsRef = useRef<THREE.Group>(null);
  const bubblesRef = useRef<THREE.Group>(null);

  const isDark = theme === 'dark';

  const glassGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, -1.58),
      new THREE.Vector2(0.78, -1.58),
      new THREE.Vector2(0.76, -1.51),
      new THREE.Vector2(0.24, -1.45),
      new THREE.Vector2(0.095, -1.36),
      new THREE.Vector2(0.068, -0.45),
      new THREE.Vector2(0.11, -0.22),
      new THREE.Vector2(0.28, -0.09),
      new THREE.Vector2(0.92, 0.25),
      new THREE.Vector2(1.07, 0.78),
      new THREE.Vector2(1.025, 0.78),
      new THREE.Vector2(0.87, 0.28),
      new THREE.Vector2(0.22, -0.04),
      new THREE.Vector2(0.0, -0.07),
    ];
    return new THREE.LatheGeometry(pts, lowPower ? 36 : 56);
  }, [lowPower]);

  const liquidGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, -0.03),
      new THREE.Vector2(0.24, 0.0),
      new THREE.Vector2(0.84, 0.29),
      new THREE.Vector2(0.97, 0.62),
      new THREE.Vector2(0.0, 0.62),
    ];
    return new THREE.LatheGeometry(pts, lowPower ? 28 : 48);
  }, [lowPower]);

  const pourStreamGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.55, 2.75, 0.12),
      new THREE.Vector3(0.32, 2.05, 0.08),
      new THREE.Vector3(0.14, 1.35, 0.04),
      new THREE.Vector3(0.04, 0.54, 0.0),
    ]);
    return new THREE.TubeGeometry(curve, lowPower ? 20 : 32, 0.042, 12, false);
  }, [lowPower]);

  const meniscusGeo = useMemo(() => {
    const geo = new THREE.CircleGeometry(0.95, lowPower ? 24 : 44);
    geo.rotateX(-Math.PI / 2);
    return geo;
  }, [lowPower]);

  const backlightTexture = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
    grad.addColorStop(0, 'rgba(243, 218, 160, 0.72)');
    grad.addColorStop(0.38, 'rgba(224, 180, 86, 0.34)');
    grad.addColorStop(0.72, 'rgba(146, 14, 32, 0.16)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(canvas);
  }, []);

  const dropletPositions = useMemo(
    () => [
      [0.65, 0.95, 0.25, 0.05],
      [-0.58, 1.12, -0.2, 0.042],
      [0.32, 1.35, -0.35, 0.036],
      [-0.78, 0.72, 0.38, 0.054],
      [0.88, 0.64, -0.28, 0.034],
      [-0.25, 1.48, 0.42, 0.044],
      [0.12, 0.92, 0.68, 0.04],
    ],
    []
  );

  const bubbleSeeds = useMemo(
    () =>
      Array.from({ length: lowPower ? 8 : 16 }).map((_, i) => ({
        x: Math.cos(i * 1.9) * (0.15 + (i % 5) * 0.11),
        z: Math.sin(i * 1.9) * (0.15 + (i % 4) * 0.11),
        speed: 0.32 + (i % 4) * 0.12,
        offset: i * 0.6,
        size: 0.015 + (i % 3) * 0.007,
      })),
    [lowPower]
  );

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const p = THREE.MathUtils.clamp(scrollRef.current, 0, 1);
    const mx = mouseRef.current.x;
    const my = mouseRef.current.y;

    if (groupRef.current) {
      const targetRotY = t * 0.16 + mx * 0.32 + p * 1.05;
      const targetRotX = my * 0.12 + p * 0.08;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRotY,
        delta * 5
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetRotX,
        delta * 5
      );
      const emergeScale = THREE.MathUtils.smoothstep(p, 0, 0.15) * 0.1 + 0.92;
      groupRef.current.scale.setScalar(emergeScale);
    }

    const icePhase = THREE.MathUtils.clamp((p - 0.06) / 0.34, 0, 1);
    if (ice1Ref.current) {
      ice1Ref.current.position.y =
        THREE.MathUtils.lerp(1.65, 0.38, icePhase) + Math.sin(t * 1.5) * 0.025;
      ice1Ref.current.rotation.x = 0.25 + Math.sin(t * 0.8) * 0.12 + icePhase * 0.5;
      ice1Ref.current.rotation.z = Math.cos(t * 0.7) * 0.12;
    }
    if (ice2Ref.current) {
      ice2Ref.current.position.y =
        THREE.MathUtils.lerp(1.95, 0.45, icePhase) + Math.cos(t * 1.3) * 0.025;
      ice2Ref.current.rotation.y = t * 0.22;
      ice2Ref.current.rotation.z = -0.2 + Math.sin(t * 0.9) * 0.1;
    }

    const pourActivity = Math.sin(THREE.MathUtils.clamp((p - 0.15) / 0.65, 0, 1) * Math.PI);
    const fillLevel = 0.48 + THREE.MathUtils.clamp((p - 0.15) / 0.55, 0, 1) * 0.52;
    if (streamRef.current) {
      const active = pourActivity > 0.03 || p < 0.14;
      streamRef.current.visible = active;
      const pulse = 0.8 + Math.sin(t * 8) * 0.12 + pourActivity * 0.22;
      streamRef.current.scale.set(pulse, 1, pulse);
    }
    if (liquidRef.current) {
      liquidRef.current.scale.y = fillLevel;
      const radial = 0.8 + fillLevel * 0.2;
      liquidRef.current.scale.x = radial;
      liquidRef.current.scale.z = radial;
    }
    if (meniscusRef.current) {
      meniscusRef.current.position.y = 0.62 * fillLevel + 0.006;
      const radial = 0.8 + fillLevel * 0.2;
      meniscusRef.current.scale.set(radial, 1, radial);
      meniscusRef.current.rotation.z = Math.sin(t * 2.4) * 0.014;
      meniscusRef.current.rotation.x = Math.cos(t * 2.1) * 0.014;
    }

    if (bubblesRef.current) {
      bubblesRef.current.children.forEach((child, idx) => {
        const seed = bubbleSeeds[idx];
        if (!seed) return;
        const cycle = (t * seed.speed + seed.offset) % 1;
        child.position.y = 0.1 + cycle * (0.5 * fillLevel);
        child.position.x = seed.x + Math.sin(t * 2.5 + seed.offset) * 0.02;
        child.position.z = seed.z + Math.cos(t * 2.2 + seed.offset) * 0.02;
      });
    }

    if (dropletsRef.current) {
      dropletsRef.current.rotation.y = -t * 0.22;
      dropletsRef.current.position.y = Math.sin(t * 1.4) * 0.04;
      const dropScale = 0.6 + THREE.MathUtils.clamp((p - 0.25) / 0.4, 0, 1) * 0.6;
      dropletsRef.current.scale.setScalar(dropScale);
    }

    const camZ = THREE.MathUtils.lerp(4.45, 3.25, THREE.MathUtils.clamp((p - 0.65) / 0.35, 0, 1));
    const camY = THREE.MathUtils.lerp(0.55, 0.24, p);
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, camZ, delta * 4);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, camY, delta * 4);
    state.camera.lookAt(lowPower ? 0 : 0.45, 0.05, 0);
  });

  const assemblyX = lowPower ? 0 : 0.95;
  const assemblyY = lowPower ? 0.36 : 0.02;

  return (
    <group position={[assemblyX, assemblyY, 0]}>
      {/* Backlit Warm Amber Studio Aura behind glass */}
      {backlightTexture && (
        <mesh position={[0, 0.15, -1.25]}>
          <planeGeometry args={[5.4, 5.4]} />
          <meshBasicMaterial
            map={backlightTexture}
            transparent
            opacity={isDark ? 0.9 : 0.45}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Backlit Illuminated Halo Ring */}
      <mesh position={[0.15, 0.32, -1.1]}>
        <torusGeometry args={[1.42, 0.022, 12, 56]} />
        <meshStandardMaterial
          color="#F3DAA0"
          emissive="#E0B456"
          emissiveIntensity={isDark ? 2.1 : 0.8}
          roughness={0.18}
        />
      </mesh>

      <group ref={groupRef}>
        {/* Grounded Black Marble & Gold Pedestal Disc */}
        <mesh position={[0, -1.66, 0]}>
          <cylinderGeometry args={[1.38, 1.46, 0.14, 48]} />
          <meshStandardMaterial
            color={isDark ? '#14110E' : '#E7DEC9'}
            metalness={0.65}
            roughness={0.16}
          />
        </mesh>
        <mesh position={[0, -1.585, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.39, 0.018, 12, 56]} />
          <meshStandardMaterial
            color="#E0B456"
            emissive="#E0B456"
            emissiveIntensity={isDark ? 0.35 : 0.1}
            metalness={0.96}
            roughness={0.14}
          />
        </mesh>

        {/* Crystal Cocktail Glass — fast single-pass specular PBR without heavy multi-pass transmission */}
        <mesh geometry={glassGeo}>
          <meshPhysicalMaterial
            color={isDark ? '#f8efe0' : '#ffffff'}
            emissive={isDark ? '#3a2c14' : '#000000'}
            emissiveIntensity={isDark ? 0.22 : 0}
            opacity={isDark ? 0.36 : 0.52}
            transparent
            roughness={0.05}
            metalness={0.18}
            reflectivity={1}
            clearcoat={1}
            clearcoatRoughness={0.03}
            envMapIntensity={isDark ? 2.8 : 1.6}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>

        {/* Luminous Gold Rim & Base Bevel Highlights */}
        <mesh position={[0, 0.78, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.045, 0.018, 12, lowPower ? 36 : 56]} />
          <meshStandardMaterial
            color="#F3DAA0"
            emissive="#E0B456"
            emissiveIntensity={isDark ? 0.6 : 0.15}
            metalness={0.96}
            roughness={0.12}
          />
        </mesh>
        <mesh position={[0, -1.51, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.76, 0.01, 10, 40]} />
          <meshStandardMaterial
            color="#E0B456"
            emissive="#E0B456"
            emissiveIntensity={isDark ? 0.4 : 0.1}
            metalness={0.92}
            roughness={0.18}
          />
        </mesh>

        {/* Luminous Amber-Crimson Liquid Inside Bowl */}
        <mesh ref={liquidRef} geometry={liquidGeo} position={[0, 0.0, 0]}>
          <meshPhysicalMaterial
            color="#b8142b"
            emissive="#8a0e20"
            emissiveIntensity={isDark ? 0.95 : 0.45}
            roughness={0.08}
            metalness={0.1}
            clearcoat={0.85}
            transparent
            opacity={0.92}
          />
        </mesh>

        {/* Shimmering Golden-Crimson Liquid Meniscus Surface */}
        <mesh ref={meniscusRef} geometry={meniscusGeo} position={[0, 0.48, 0]}>
          <meshStandardMaterial
            color="#e0314a"
            emissive="#E0B456"
            emissiveIntensity={isDark ? 0.35 : 0.15}
            roughness={0.08}
            metalness={0.28}
            transparent
            opacity={0.95}
          />
        </mesh>

        {/* Curved Flowing Pour Stream */}
        <mesh ref={streamRef} geometry={pourStreamGeo}>
          <meshStandardMaterial
            color="#df213b"
            emissive="#b5172d"
            emissiveIntensity={isDark ? 1.15 : 0.6}
            roughness={0.08}
            metalness={0.15}
            transparent
            opacity={0.92}
          />
        </mesh>

        {/* Beveled Crystal Ice Cubes */}
        <RoundedBox
          ref={ice1Ref}
          args={[0.31, 0.31, 0.31]}
          radius={0.045}
          smoothness={2}
          position={[-0.26, 0.72, 0.14]}
        >
          <meshStandardMaterial
            color="#f4f8ff"
            emissive="#6d5630"
            emissiveIntensity={isDark ? 0.32 : 0.08}
            roughness={0.08}
            metalness={0.15}
            envMapIntensity={2.2}
            transparent
            opacity={0.82}
          />
        </RoundedBox>
        <RoundedBox
          ref={ice2Ref}
          args={[0.25, 0.25, 0.25]}
          radius={0.04}
          smoothness={2}
          position={[0.24, 0.85, -0.16]}
        >
          <meshStandardMaterial
            color="#fff9f0"
            emissive="#6d5630"
            emissiveIntensity={isDark ? 0.28 : 0.08}
            roughness={0.08}
            metalness={0.15}
            envMapIntensity={2.2}
            transparent
            opacity={0.8}
          />
        </RoundedBox>

        {/* Rising Effervescent Micro-Bubbles */}
        <group ref={bubblesRef}>
          {bubbleSeeds.map((b, i) => (
            <mesh key={i} position={[b.x, 0.2, b.z]}>
              <sphereGeometry args={[b.size, 6, 6]} />
              <meshBasicMaterial color="#F3DAA0" transparent opacity={0.88} />
            </mesh>
          ))}
        </group>

        {/* Suspended Droplets (animated smoothly in single group useFrame) */}
        <group ref={dropletsRef}>
          {dropletPositions.map(([x, y, z, r], i) => (
            <mesh key={i} position={[x, y, z]}>
              <sphereGeometry args={[r, 12, 12]} />
              <meshStandardMaterial
                color={i % 2 === 0 ? '#F3DAA0' : '#d41c36'}
                emissive={i % 2 === 0 ? '#E0B456' : '#920E20'}
                emissiveIntensity={isDark ? 0.5 : 0.15}
                metalness={i % 2 === 0 ? 0.85 : 0.2}
                roughness={0.1}
              />
            </mesh>
          ))}
        </group>

        {/* Golden Atmospheric Particles */}
        <Sparkles
          count={lowPower ? 24 : 50}
          scale={[4.5, 4.2, 4.5]}
          size={lowPower ? 2.0 : 2.5}
          speed={0.3}
          color={isDark ? '#F3DAA0' : '#A67616'}
          opacity={isDark ? 0.85 : 0.55}
        />
      </group>
    </group>
  );
}

export default function HeroCanvas({
  scrollRef,
  mouseRef,
  lowPower,
  active,
  theme,
}: HeroSceneProps & { active: boolean }) {
  const isDark = theme === 'dark';
  const bgColor = isDark ? '#060505' : '#F4EFE6';

  return (
    <Canvas
      dpr={lowPower ? 1 : [1, 1.5]}
      frameloop={active ? 'always' : 'demand'}
      camera={{ position: [0, 0.55, 4.45], fov: 42 }}
      gl={{ antialias: !lowPower, powerPreference: 'high-performance', alpha: true }}
      className="w-full h-full"
    >
      <color attach="background" args={[bgColor]} />
      <fog attach="fog" args={[bgColor, 7, 16]} />

      <ambientLight intensity={isDark ? 0.7 : 0.9} color="#F7F1E6" />
      <spotLight
        position={[4, 6, 4]}
        angle={0.45}
        penumbra={0.8}
        intensity={isDark ? 3.2 : 2.0}
        color="#F3DAA0"
      />
      <pointLight position={[-3.5, 1.5, 2.5]} intensity={isDark ? 2.2 : 1.2} color="#F3DAA0" />
      <pointLight position={[2.2, 0.2, 3.0]} intensity={isDark ? 2.4 : 1.4} color="#E0B456" />
      <pointLight position={[-2.0, -0.8, 2.0]} intensity={isDark ? 1.8 : 1.0} color="#920E20" />

      <CocktailGlassAssembly
        scrollRef={scrollRef}
        mouseRef={mouseRef}
        lowPower={lowPower}
        theme={theme}
      />

      {/* frames={1} bakes soft shadow once instead of re-rendering every frame! */}
      <ContactShadows
        frames={1}
        resolution={256}
        position={[lowPower ? 0 : 0.95, lowPower ? -1.39 : -1.73, 0]}
        opacity={isDark ? 0.5 : 0.3}
        scale={6}
        blur={2}
        far={3}
        color={isDark ? '#000000' : '#4a3520'}
      />

      {/* frames={1} bakes studio cubemap ONCE instead of 6 passes every frame! */}
      <Environment frames={1} resolution={64}>
        <Lightformer
          form="rect"
          intensity={3.2}
          color="#FFF7E2"
          scale={[2, 8, 1]}
          position={[-4, 1.5, 2]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={3.2}
          color="#F3DAA0"
          scale={[2, 8, 1]}
          position={[4, 2, 2]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="ring"
          intensity={2.4}
          color="#E0B456"
          scale={4}
          position={[0, 5, -2]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.8}
          color="#920E20"
          scale={[4, 3, 1]}
          position={[-2, -2, 2]}
          target={[0, 0, 0]}
        />
      </Environment>
    </Canvas>
  );
}
