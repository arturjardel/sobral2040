import { useRef, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import type { WorldState } from '../types/scenario';
import { Atmosphere } from './Atmosphere';
import { TerrainBase } from './TerrainBase';
import { Structures } from './Structures';

export type CameraFocus = 'overview' | 'industry' | 'urban' | 'rural' | 'waste' | 'campus';

const FOCUS_TARGETS: Record<CameraFocus, [number, number, number]> = {
  overview: [0, 0.4, 0],
  industry: [4.2, 0.6, -2.5],
  urban: [-1.8, 0.6, -1.8],
  rural: [-4.2, 0.4, 3.4],
  waste: [4.4, 0.4, 3.2],
  campus: [0.8, 0.5, 3.2]
};

function CameraRig({ focus, autoRotate }: { focus: CameraFocus; autoRotate: boolean }) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const targetVec = useRef(new THREE.Vector3(0, 0.4, 0));

  useEffect(() => {
    const [x, y, z] = FOCUS_TARGETS[focus] || FOCUS_TARGETS.overview;
    targetVec.current.set(x, y, z);
  }, [focus]);

  useFrame((_, delta) => {
    if (!controlsRef.current) return;
    controlsRef.current.target.lerp(targetVec.current, Math.min(delta * 3.5, 0.15));
    controlsRef.current.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.06}
      autoRotate={autoRotate}
      autoRotateSpeed={0.5}
      minDistance={10}
      maxDistance={38}
      maxPolarAngle={Math.PI / 2.22}
      minPolarAngle={Math.PI / 7}
    />
  );
}

interface DioramaCanvasProps {
  world: WorldState;
  focus: CameraFocus;
  autoRotate?: boolean;
}

export function DioramaCanvas({ world, focus, autoRotate = false }: DioramaCanvasProps) {
  return (
    <div className="diorama-root">
      <Canvas
        shadows="percentage"
        dpr={[1, 2]}
        camera={{ position: [16, 13.5, 17.5], fov: 30, near: 0.2, far: 180 }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.02
        }}
      >
        <Atmosphere world={world} />
        <TerrainBase world={world} />
        <Structures world={world} />
        <CameraRig focus={focus} autoRotate={autoRotate} />
      </Canvas>
    </div>
  );
}
