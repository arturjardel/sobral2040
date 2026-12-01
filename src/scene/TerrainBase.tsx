import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { WorldState } from '../types/scenario';
import {
  createTerrainTextures,
  createWaterBumpTexture,
  createRoadTexture
} from './proceduralTextures';

interface TerrainBaseProps {
  world: WorldState;
}

/** Curva sinuosa do centro do Rio Acaraú em função de X */
export function getRiverCenterZ(x: number): number {
  return 0.55 + Math.sin(x * 0.32) * 0.72 + Math.cos(x * 0.14) * 0.25;
}

/** Função de elevação do terreno (heightmap contínuo) */
export function getTerrainHeight(x: number, z: number): number {
  // 1. Serra da Ibiapaba / Meruoca (Noroeste)
  const dxHill1 = x + 5.4;
  const dzHill1 = z + 4.8;
  const hill1 = 2.15 * Math.exp(-(dxHill1 * dxHill1 * 0.14 + dzHill1 * dzHill1 * 0.18));

  const dxHill2 = x + 3.1;
  const dzHill2 = z + 5.6;
  const hill2 = 1.25 * Math.exp(-(dxHill2 * dxHill2 * 0.22 + dzHill2 * dzHill2 * 0.25));

  const dxHill3 = x + 6.8;
  const dzHill3 = z + 2.6;
  const hill3 = 1.05 * Math.exp(-(dxHill3 * dxHill3 * 0.28 + dzHill3 * dzHill3 * 0.26));

  // 2. Vale escavado do Rio Acaraú
  const riverZ = getRiverCenterZ(x);
  const distRiver = Math.abs(z - riverZ);
  const riverCarve = -0.68 * Math.exp(-(distRiver * distRiver) / 0.85);

  // 3. Micro-ondulação natural fora dos platôs urbanos
  const micro = (Math.sin(x * 0.75) * Math.cos(z * 0.65)) * 0.045;

  return 0.28 + hill1 + hill2 + hill3 + riverCarve + micro;
}

const TREE_POSITIONS: [number, number, number][] = [
  [-5.1, 0, -2.1], [-4.3, 0, -1.6], [-6.2, 0, -1.2], [-3.2, 0, -3.5],
  [-2.6, 0, -0.9], [1.6, 0, -1.2], [2.2, 0, -2.0], [1.9, 0, -3.9],
  [-5.9, 0, 1.9], [-4.8, 0, 2.2], [-2.5, 0, 2.3], [-1.9, 0, 4.9],
  [2.2, 0, 4.7], [2.7, 0, 2.6], [6.4, 0, 1.8], [6.8, 0, -0.5],
  [0.2, 0, -4.6], [-0.8, 0, -4.4], [-6.6, 0, 4.9], [3.3, 0, 5.2],
  [6.7, 0, 5.1], [-2.9, 0, 5.4], [1.4, 0, 1.8], [-3.6, 0, 0.0]
];

function OrganicTree({
  position,
  scaleFactor,
  shade
}: {
  position: [number, number, number];
  scaleFactor: number;
  shade: number;
}) {
  const grpRef = useRef<THREE.Group>(null);
  const y = useMemo(() => getTerrainHeight(position[0], position[2]), [position]);
  const foliageColor = shade % 3 === 0 ? '#366542' : shade % 3 === 1 ? '#44764c' : '#2e5839';

  useFrame((_, delta) => {
    if (!grpRef.current) return;
    const next = THREE.MathUtils.lerp(grpRef.current.scale.x, scaleFactor, Math.min(delta * 4, 0.15));
    grpRef.current.scale.setScalar(next);
    grpRef.current.visible = next > 0.03;
  });

  return (
    <group ref={grpRef} position={[position[0], y - 0.04, position[2]]}>
      <mesh castShadow position={[0, 0.22, 0]}>
        <cylinderGeometry args={[0.045, 0.075, 0.46, 7]} />
        <meshStandardMaterial color="#5b4331" roughness={0.95} />
      </mesh>
      <mesh castShadow receiveShadow position={[0, 0.56, 0]}>
        <dodecahedronGeometry args={[0.27, 1]} />
        <meshStandardMaterial color={foliageColor} roughness={0.86} />
      </mesh>
      <mesh castShadow position={[0.14, 0.48, 0.08]}>
        <dodecahedronGeometry args={[0.19, 1]} />
        <meshStandardMaterial color="#4d8254" roughness={0.86} />
      </mesh>
      <mesh castShadow position={[-0.13, 0.5, -0.07]}>
        <dodecahedronGeometry args={[0.18, 1]} />
        <meshStandardMaterial color="#315e3c" roughness={0.86} />
      </mesh>
    </group>
  );
}

export function TerrainBase({ world }: TerrainBaseProps) {
  const groundMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const waterMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const waterMeshRef = useRef<THREE.Mesh>(null);

  const terrainTextures = useMemo(() => createTerrainTextures(), []);
  const waterBump = useMemo(() => createWaterBumpTexture(), []);
  const roadTex = useMemo(() => createRoadTexture(), []);

  // Geometria de relevo orgânico + vertex colors para margens arenosas e topo da serra
  const terrainGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(16, 14, 80, 70);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = getTerrainHeight(x, z);
      pos.setY(i, y);

      // Cor por altitude / proximidade do rio (areia na margem, verde na serra)
      const distRiver = Math.abs(z - getRiverCenterZ(x));
      const c = new THREE.Color('#c8d1be');
      if (distRiver < 1.05) {
        c.lerp(new THREE.Color('#d2be96'), 1 - distRiver / 1.05); // margem arenosa
      } else if (y > 0.75) {
        c.lerp(new THREE.Color('#7ca379'), Math.min(1, (y - 0.75) * 0.75)); // serra
      }
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return geo;
  }, []);

  // Geometria sinuosa da lâmina d'água acompanhando a curva do rio
  const riverGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(16.02, 2.35, 64, 8);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const localZ = pos.getZ(i);
      pos.setZ(i, getRiverCenterZ(x) + localZ);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  const targetGroundTint = useMemo(() => {
    if (world.heatLevel >= 2 || world.greeneryLevel === 0) return new THREE.Color('#cbb08f');
    if (world.greeneryLevel >= 2) return new THREE.Color('#8cb587');
    return new THREE.Color('#a4b894');
  }, [world.heatLevel, world.greeneryLevel]);

  const targetWaterColor = useMemo(() => {
    if (world.waterLevel >= 65) return new THREE.Color('#1d7ea3');
    if (world.waterLevel >= 40) return new THREE.Color('#3b8690');
    return new THREE.Color('#826843');
  }, [world.waterLevel]);

  const visibleTreesCount =
    world.greeneryLevel >= 2 ? TREE_POSITIONS.length : world.greeneryLevel === 1 ? 14 : 4;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (groundMatRef.current) {
      groundMatRef.current.color.lerp(targetGroundTint, dt * 2.2);
    }
    if (waterMatRef.current) {
      waterMatRef.current.color.lerp(targetWaterColor, dt * 2.2);
    }
    // Fluxo contínuo das ondulações do rio
    waterBump.offset.x = (state.clock.elapsedTime * 0.08) % 1;
    waterBump.offset.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.04;

    if (waterMeshRef.current) {
      const targetY = -0.22 + (world.waterLevel / 100) * 0.34;
      waterMeshRef.current.position.y = THREE.MathUtils.lerp(
        waterMeshRef.current.position.y,
        targetY + Math.sin(state.clock.elapsedTime * 1.4) * 0.008,
        dt * 2.6
      );
    }
  });

  const bridgeZ = getRiverCenterZ(-0.35);

  return (
    <group>
      {/* Plinto arquitetônico / corte geológico refinado */}
      <mesh receiveShadow position={[0, -0.78, 0]}>
        <boxGeometry args={[15.95, 1.05, 13.95]} />
        <meshStandardMaterial color="#4e4741" roughness={0.95} />
      </mesh>
      <mesh receiveShadow position={[0, -0.18, 0]}>
        <boxGeometry args={[15.98, 0.25, 13.98]} />
        <meshStandardMaterial color="#7a6856" roughness={0.92} />
      </mesh>

      {/* Terreno contínuo com relevo e textura PBR */}
      <mesh geometry={terrainGeo} receiveShadow>
        <meshStandardMaterial
          ref={groundMatRef}
          vertexColors
          map={terrainTextures.map}
          bumpMap={terrainTextures.bumpMap}
          bumpScale={0.05}
          color="#a4b894"
          roughness={0.92}
          metalness={0.02}
        />
      </mesh>

      {/* Rio Acaraú com material físico reflexivo */}
      <mesh ref={waterMeshRef} geometry={riverGeo} position={[0, 0.02, 0]} receiveShadow>
        <meshPhysicalMaterial
          ref={waterMatRef}
          color="#1d7ea3"
          roughness={0.09}
          metalness={0.14}
          clearcoat={0.9}
          clearcoatRoughness={0.1}
          bumpMap={waterBump}
          bumpScale={0.035}
          transparent
          opacity={0.9}
        />
      </mesh>

      {/* Malha Viária Principal (Avenida Norte-Sul + Avenida Leste-Oeste) */}
      <mesh receiveShadow position={[-0.35, 0.315, -2.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.72, 4.4]} />
        <meshStandardMaterial map={roadTex} roughness={0.88} />
      </mesh>
      <mesh receiveShadow position={[-0.35, 0.315, 3.3]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.72, 4.0]} />
        <meshStandardMaterial map={roadTex} roughness={0.88} />
      </mesh>
      <mesh receiveShadow position={[2.1, 0.315, -2.4]} rotation={[-Math.PI / 2, 0, Math.PI / 2]}>
        <planeGeometry args={[0.64, 4.6]} />
        <meshStandardMaterial map={roadTex} roughness={0.88} />
      </mesh>

      {/* Ponte Arquitetônica sobre o Rio Acaraú */}
      <group position={[-0.35, 0.34, bridgeZ]}>
        {/* Tabuleiro */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.92, 0.1, 2.3]} />
          <meshStandardMaterial color="#d2cdc4" roughness={0.8} />
        </mesh>
        {/* Pista da ponte */}
        <mesh receiveShadow position={[0, 0.055, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.72, 2.28]} />
          <meshStandardMaterial map={roadTex} roughness={0.88} />
        </mesh>
        {/* Guarda-corpos */}
        <mesh castShadow position={[-0.43, 0.11, 0]}>
          <boxGeometry args={[0.05, 0.14, 2.3]} />
          <meshStandardMaterial color="#e5e1da" roughness={0.6} />
        </mesh>
        <mesh castShadow position={[0.43, 0.11, 0]}>
          <boxGeometry args={[0.05, 0.14, 2.3]} />
          <meshStandardMaterial color="#e5e1da" roughness={0.6} />
        </mesh>
        {/* Pilares submersos */}
        {[-0.65, 0.65].map((zOff, i) => (
          <mesh key={i} castShadow position={[0, -0.35, zOff]}>
            <cylinderGeometry args={[0.14, 0.18, 0.72, 10]} />
            <meshStandardMaterial color="#9c968d" roughness={0.9} />
          </mesh>
        ))}
      </group>

      {/* Árvores orgânicas multi-camadas */}
      {TREE_POSITIONS.map((pos, idx) => (
        <OrganicTree
          key={idx}
          position={pos}
          scaleFactor={idx < visibleTreesCount ? 0.85 + (idx % 3) * 0.16 : 0.001}
          shade={idx}
        />
      ))}
    </group>
  );
}
