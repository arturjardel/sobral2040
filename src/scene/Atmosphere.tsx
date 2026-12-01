import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, Sky, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import type { WorldState } from '../types/scenario';

interface AtmosphereProps {
  world: WorldState;
}

export function Atmosphere({ world }: AtmosphereProps) {
  const { scene } = useThree();
  const cloudsRef = useRef<THREE.Group>(null);
  const sunRef = useRef<THREE.DirectionalLight>(null);

  const targetFog = useMemo(() => {
    if (world.heatLevel >= 2) return new THREE.Color('#d8b99c');
    if (world.greeneryLevel >= 2 && world.heatLevel === 0) return new THREE.Color('#cde2de');
    return new THREE.Color('#dce7e8');
  }, [world.heatLevel, world.greeneryLevel]);

  const targetSunColor = useMemo(() => {
    if (world.heatLevel >= 2) return new THREE.Color('#ffbd82');
    return new THREE.Color('#fff6e8');
  }, [world.heatLevel]);

  const sunPosition: [number, number, number] =
    world.heatLevel >= 2 ? [16, 11, 14] : [16, 20, 12];

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (scene.fog instanceof THREE.Fog) {
      scene.fog.color.lerp(targetFog, dt * 2);
    }
    if (sunRef.current) {
      sunRef.current.color.lerp(targetSunColor, dt * 2);
    }
    if (cloudsRef.current) {
      cloudsRef.current.position.x = Math.sin(state.clock.elapsedTime * 0.12) * 1.8;
    }
  });

  return (
    <>
      {/* Céu atmosférico físico (Preetham) reagindo ao clima */}
      <Sky
        distance={450}
        sunPosition={sunPosition}
        inclination={0.48}
        azimuth={0.25}
        turbidity={world.heatLevel >= 2 ? 12 : 4.5}
        rayleigh={world.heatLevel >= 2 ? 2.8 : 1.1}
        mieCoefficient={world.heatLevel >= 2 ? 0.014 : 0.004}
        mieDirectionalG={0.82}
      />

      <fog attach="fog" args={['#dce7e8', 28, 72]} />

      {/* IBL 100% offline/procedural para reflexos reais em vidro, água e painéis solares */}
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.2}
          color={world.heatLevel >= 2 ? '#ffd2a6' : '#e0f2fe'}
          scale={[24, 24, 1]}
          position={[0, 15, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="circle"
          intensity={3.5}
          color="#fff4db"
          scale={8}
          position={[15, 16, 10]}
        />
        <Lightformer
          form="rect"
          intensity={0.9}
          color="#b8a898"
          scale={[20, 10, 1]}
          position={[-12, -4, -10]}
          rotation={[0, Math.PI / 4, 0]}
        />
      </Environment>

      <ambientLight intensity={0.35} />
      <hemisphereLight args={['#dceeff', '#9c866e', 0.45]} />

      {/* Sol principal com sombras nítidas */}
      <directionalLight
        ref={sunRef}
        castShadow
        position={sunPosition}
        intensity={1.65}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-camera-near={1}
        shadow-camera-far={60}
        shadow-bias={-0.00035}
        shadow-radius={3}
      />

      {/* Sombra de contato realista abaixo da maquete */}
      <ContactShadows
        position={[0, -1.32, 0]}
        opacity={0.4}
        scale={28}
        blur={2.4}
        far={6}
        color="#1a2024"
      />

      {/* Nuvens volumétricas suaves */}
      <group ref={cloudsRef} position={[0, 5.8, -4.2]}>
        {[
          [-5.5, 0, -2.5, 1.15],
          [3.6, 0.5, -3.8, 1.3],
          [6.8, -0.2, 2.2, 0.95]
        ].map(([x, y, z, scale], i) => (
          <group key={i} position={[x, y, z]} scale={scale}>
            <mesh>
              <sphereGeometry args={[0.55, 12, 12]} />
              <meshStandardMaterial color="#ffffff" transparent opacity={0.62} roughness={1} />
            </mesh>
            <mesh position={[0.5, -0.08, 0.1]}>
              <sphereGeometry args={[0.42, 12, 12]} />
              <meshStandardMaterial color="#ffffff" transparent opacity={0.58} roughness={1} />
            </mesh>
            <mesh position={[-0.45, -0.1, -0.05]}>
              <sphereGeometry args={[0.38, 12, 12]} />
              <meshStandardMaterial color="#ffffff" transparent opacity={0.58} roughness={1} />
            </mesh>
          </group>
        ))}
      </group>
    </>
  );
}
