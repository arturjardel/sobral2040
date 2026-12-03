import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { WorldState } from '../types/scenario';
import { getTerrainHeight } from './TerrainBase';
import { SobralLandmarks } from './SobralLandmarks';
import {
  createBuildingFacadeTextures,
  createSolarPanelTexture,
  createIndustrialMetalTexture
} from './proceduralTextures';

interface StructuresProps {
  world: WorldState;
}

function WindTurbine({ x, z }: { x: number; z: number }) {
  const bladesRef = useRef<THREE.Group>(null);
  const y = useMemo(() => getTerrainHeight(x, z), [x, z]);

  useFrame((_, delta) => {
    if (bladesRef.current) {
      bladesRef.current.rotation.z -= delta * 2.2;
    }
  });

  return (
    <group position={[x, y - 0.05, z]}>
      {/* Base de concreto */}
      <mesh castShadow receiveShadow position={[0, 0.08, 0]}>
        <cylinderGeometry args={[0.16, 0.2, 0.16, 12]} />
        <meshStandardMaterial color="#b9b4ab" roughness={0.9} />
      </mesh>
      {/* Torre cônica metálica */}
      <mesh castShadow position={[0, 1.05, 0]}>
        <cylinderGeometry args={[0.045, 0.095, 1.9, 12]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.32} metalness={0.25} />
      </mesh>
      {/* Nacele */}
      <mesh castShadow position={[0, 2.0, -0.04]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.075, 0.085, 0.28, 10]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.3} metalness={0.3} />
      </mesh>
      {/* Rotor + Pás aerodinâmicas */}
      <group ref={bladesRef} position={[0, 2.0, 0.11]}>
        {[0, 1, 2].map((i) => (
          <group key={i} rotation={[0, 0, (i * Math.PI * 2) / 3]}>
            <mesh castShadow position={[0, 0.42, 0]}>
              <boxGeometry args={[0.055, 0.84, 0.018]} />
              <meshStandardMaterial color="#ffffff" roughness={0.25} metalness={0.15} />
            </mesh>
          </group>
        ))}
        <mesh>
          <sphereGeometry args={[0.075, 12, 12]} />
          <meshStandardMaterial color="#2b59c3" roughness={0.28} metalness={0.4} />
        </mesh>
      </group>
    </group>
  );
}

function TrafficCars() {
  const car1 = useRef<THREE.Group>(null);
  const car2 = useRef<THREE.Group>(null);
  const car3 = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (car1.current) {
      // Faixa oeste da Avenida Norte-Sul (z = -5.4 .. +5.6, 100% sobre asfalto + ponte)
      const z = -5.2 + ((t * 1.1) % 10.6);
      car1.current.position.set(-0.26, 0.38, z);
    }
    if (car2.current) {
      // Faixa leste da Avenida Norte-Sul
      const z = 5.4 - ((t * 0.95 + 3.2) % 10.6);
      car2.current.position.set(0.06, 0.38, z);
    }
    if (car3.current) {
      // Av. Leste-Oeste (x = 0.35 .. 2.95, sem nunca invadir o terreno do Data Center)
      const x = 0.35 + ((t * 0.75) % 2.6);
      car3.current.position.set(x, 0.38, -2.55);
    }
  });

  const renderCar = (ref: React.RefObject<THREE.Group | null>, color: string, rotY = 0) => (
    <group ref={ref} rotation={[0, rotY, 0]}>
      <mesh castShadow position={[0, 0.05, 0]}>
        <boxGeometry args={[0.16, 0.07, 0.32]} />
        <meshStandardMaterial color={color} roughness={0.35} metalness={0.4} />
      </mesh>
      <mesh castShadow position={[0, 0.1, -0.02]}>
        <boxGeometry args={[0.13, 0.055, 0.16]} />
        <meshStandardMaterial color="#1e293b" roughness={0.15} metalness={0.7} />
      </mesh>
    </group>
  );

  return (
    <group>
      {renderCar(car1, '#d9534f', 0)}
      {renderCar(car2, '#f8fafc', Math.PI)}
      {renderCar(car3, '#2b59c3', Math.PI / 2)}
    </group>
  );
}

function VaporPlume({ active, origin }: { active: boolean; origin: [number, number, number] }) {
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const seeds = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        offset: i * 0.32,
        x: ((i % 3) - 1) * 0.22,
        z: (Math.floor(i / 4) - 1) * 0.22
      })),
    []
  );

  useFrame((state) => {
    if (!active) return;
    const t = state.clock.elapsedTime;
    refs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const cycle = (t * 0.55 + seeds[idx].offset) % 2.6;
      mesh.position.set(
        origin[0] + seeds[idx].x + Math.sin(t * 0.9 + idx) * 0.16,
        origin[1] + cycle * 1.1,
        origin[2] + seeds[idx].z + cycle * 0.14
      );
      const scale = 0.18 + cycle * 0.24;
      mesh.scale.setScalar(scale);
      const mat = mesh.material as THREE.MeshStandardMaterial;
      mat.opacity = Math.max(0, 0.42 * (1 - cycle / 2.6));
    });
  });

  if (!active) return null;

  return (
    <group>
      {seeds.map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
        >
          <sphereGeometry args={[0.4, 10, 10]} />
          <meshStandardMaterial color="#b7afa7" transparent opacity={0.35} roughness={1} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

function SmartGridArcs({ active }: { active: boolean }) {
  const curves = useMemo(() => {
    const pairs: [[number, number, number], [number, number, number]][] = [
      [[0.4, 0.9, 3.6], [-4.5, 0.8, 3.8]],
      [[0.4, 0.9, 3.6], [-1.7, 1.3, -2.1]],
      [[-1.7, 1.3, -2.1], [4.5, 1.2, -2.9]],
      [[0.4, 0.9, 3.6], [4.8, 0.9, 3.6]],
      [[-2.2, 0.7, -4.1], [4.5, 1.2, -2.9]]
    ];
    return pairs.map(([a, b]) => {
      const start = new THREE.Vector3(...a);
      const end = new THREE.Vector3(...b);
      const mid = start.clone().add(end).multiplyScalar(0.5);
      mid.y += 1.35;
      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      return new THREE.TubeGeometry(curve, 24, 0.024, 6, false);
    });
  }, []);

  if (!active) return null;

  return (
    <group>
      {curves.map((geo, i) => (
        <mesh key={i} geometry={geo}>
          <meshStandardMaterial
            color="#2dd4bf"
            emissive="#14b8a6"
            emissiveIntensity={0.85}
            transparent
            opacity={0.78}
          />
        </mesh>
      ))}
    </group>
  );
}

export function Structures({ world }: StructuresProps) {
  const facadeSand = useMemo(() => createBuildingFacadeTextures('#e2dad0', '#2b4a5e'), []);
  const facadeTerracotta = useMemo(() => createBuildingFacadeTextures('#c78267', '#263a47'), []);
  const facadeModern = useMemo(() => createBuildingFacadeTextures('#e8edf2', '#1f4b70'), []);
  const solarTex = useMemo(() => createSolarPanelTexture(), []);
  const metalTex = useMemo(() => createIndustrialMetalTexture(), []);

  const cropColor =
    world.waterLevel >= 60 ? '#46834e' : world.waterLevel >= 40 ? '#b29546' : '#96683e';

  return (
    <group>
      <TrafficCars />
      <SobralLandmarks />

      {/* ===================== 1. PARQUE SOLAR & EÓLICO ===================== */}
      <group position={[-2.9, 0.32, -5.5]}>
        {Array.from({ length: world.renewableLevel * 3 }).map((_, idx) => {
          const col = idx % 3;
          const row = Math.floor(idx / 3);
          return (
            <group key={idx} position={[col * 0.72, 0, row * 0.56]}>
              <mesh castShadow position={[0, 0.09, 0]}>
                <cylinderGeometry args={[0.025, 0.025, 0.18, 6]} />
                <meshStandardMaterial color="#64748b" metalness={0.6} roughness={0.4} />
              </mesh>
              <mesh castShadow receiveShadow position={[0, 0.2, 0]} rotation={[-0.42, 0, 0]}>
                <boxGeometry args={[0.6, 0.035, 0.44]} />
                <meshStandardMaterial map={solarTex} roughness={0.18} metalness={0.55} />
              </mesh>
            </group>
          );
        })}
      </group>
      {world.renewableLevel >= 1 && <WindTurbine x={-6.3} z={-5.4} />}
      {world.renewableLevel >= 2 && <WindTurbine x={-4.8} z={-6.0} />}
      {world.renewableLevel >= 3 && <WindTurbine x={-7.1} z={-3.8} />}

      {/* ===================== 2. EDIFÍCIOS MODERNOS DO CENTRO ===================== */}
      <group position={[1.55, 0.3, -4.25]}>
        {/* Quarteirão pavimentado */}
        <mesh receiveShadow position={[0, 0.015, 0]}>
          <boxGeometry args={[2.5, 0.04, 1.85]} />
          <meshStandardMaterial color="#cbc4b8" roughness={0.92} />
        </mesh>

        {/* Prédios modernos com fachadas PBR e platibandas */}
        {[
          { pos: [-0.75, 0.75, -0.35], size: [0.72, 1.5, 0.72], tex: facadeSand },
          { pos: [0.1, 1.05, -0.38], size: [0.74, 2.1, 0.74], tex: facadeModern },
          { pos: [0.9, 0.62, -0.32], size: [0.74, 1.24, 0.68], tex: facadeTerracotta },
          { pos: [-0.45, 0.48, 0.48], size: [0.76, 0.96, 0.64], tex: facadeSand }
        ].map((b, i) => (
          <group key={i} position={b.pos as [number, number, number]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={b.size as [number, number, number]} />
              <meshStandardMaterial
                map={b.tex.map}
                roughnessMap={b.tex.roughnessMap}
                roughness={0.78}
                metalness={0.18}
              />
            </mesh>
            {/* Topo / Platibanda + caixa técnica */}
            <mesh castShadow position={[0, b.size[1] / 2 + 0.03, 0]}>
              <boxGeometry args={[b.size[0] + 0.04, 0.06, b.size[2] + 0.04]} />
              <meshStandardMaterial color="#d8d2c7" roughness={0.85} />
            </mesh>
            <mesh castShadow position={[0.14, b.size[1] / 2 + 0.11, -0.1]}>
              <boxGeometry args={[0.2, 0.12, 0.2]} />
              <meshStandardMaterial color="#94a3b8" roughness={0.6} metalness={0.3} />
            </mesh>
          </group>
        ))}

        {/* Outdoors de Greenwashing se adNoise === true */}
        {world.adNoise && (
          <group position={[0.9, 1.5, -0.32]}>
            <mesh castShadow position={[0, 0.25, 0]}>
              <boxGeometry args={[1.15, 0.48, 0.06]} />
              <meshStandardMaterial color="#be185d" emissive="#db2777" emissiveIntensity={0.45} roughness={0.25} />
            </mesh>
          </group>
        )}
      </group>

      {/* ===================== 3. COMPLEXO DE DADOS (3 NÍVEIS REALISTAS) ===================== */}
      <group position={[5.2, 0.3, -3.2]}>
        {world.industryLevel === 0 && (
          <group>
            <mesh receiveShadow position={[0, 0.02, 0]}>
              <boxGeometry args={[3.5, 0.05, 2.9]} />
              <meshStandardMaterial color="#bfb5a4" roughness={0.95} />
            </mesh>
            {[-1.55, 1.55].map((x) =>
              [-1.25, 1.25].map((z) => (
                <mesh key={`${x}-${z}`} castShadow position={[x, 0.22, z]}>
                  <cylinderGeometry args={[0.04, 0.04, 0.44, 8]} />
                  <meshStandardMaterial color="#c07a28" roughness={0.5} />
                </mesh>
              ))
            )}
          </group>
        )}

        {world.industryLevel === 1 && (
          <group>
            <mesh receiveShadow position={[0, 0.03, 0]}>
              <boxGeometry args={[3.8, 0.06, 3.1]} />
              <meshStandardMaterial color="#cdd8d0" roughness={0.85} />
            </mesh>
            {/* Prédio Eco-Data Center moderno */}
            <mesh castShadow receiveShadow position={[-0.45, 0.52, 0]}>
              <boxGeometry args={[2.3, 1.0, 2.0]} />
              <meshStandardMaterial
                map={facadeModern.map}
                roughnessMap={facadeModern.roughnessMap}
                roughness={0.55}
                metalness={0.25}
              />
            </mesh>
            {/* Painéis solares no telhado */}
            {[-0.9, 0.0].map((xOff, i) => (
              <mesh key={i} castShadow position={[xOff, 1.08, 0]} rotation={[-0.14, 0, 0]}>
                <boxGeometry args={[0.78, 0.04, 1.65]} />
                <meshStandardMaterial map={solarTex} roughness={0.18} metalness={0.55} />
              </mesh>
            ))}
            {/* Tanques metálicos de reúso fechado */}
            {[0.55, -0.55].map((zOff, i) => (
              <mesh key={i} castShadow receiveShadow position={[1.22, 0.45, zOff]}>
                <cylinderGeometry args={[0.38, 0.38, 0.86, 20]} />
                <meshStandardMaterial color="#2a8ab0" roughness={0.28} metalness={0.35} />
              </mesh>
            ))}
          </group>
        )}

        {world.industryLevel === 2 && (
          <group>
            <mesh receiveShadow position={[0, 0.03, 0]}>
              <boxGeometry args={[4.0, 0.06, 3.2]} />
              <meshStandardMaterial color="#68615b" roughness={0.95} />
            </mesh>
            {/* Galpão monolítico industrial com chapa corrugada */}
            <mesh castShadow receiveShadow position={[-0.35, 0.82, 0]}>
              <boxGeometry args={[2.6, 1.56, 2.25]} />
              <meshStandardMaterial map={metalTex} roughness={0.55} metalness={0.45} />
            </mesh>
            {/* Faixa de status térmico */}
            <mesh position={[-0.35, 1.32, 1.14]}>
              <boxGeometry args={[2.2, 0.1, 0.04]} />
              <meshStandardMaterial color="#dc2626" emissive="#dc2626" emissiveIntensity={0.75} />
            </mesh>
            {/* Torres de resfriamento industriais */}
            {[0.55, -0.65].map((zOff, idx) => (
              <group key={idx} position={[1.3, 0, zOff]}>
                <mesh castShadow position={[0, 0.92, 0]}>
                  <cylinderGeometry args={[0.26, 0.42, 1.84, 16]} />
                  <meshStandardMaterial color="#575b61" roughness={0.78} metalness={0.2} />
                </mesh>
                <mesh position={[0, 1.85, 0]}>
                  <cylinderGeometry args={[0.22, 0.24, 0.06, 16]} />
                  <meshStandardMaterial color="#27272a" roughness={0.9} />
                </mesh>
              </group>
            ))}
            {/* Duto de captação até o rio */}
            <mesh castShadow position={[-0.4, 0.2, 2.3]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.11, 0.11, 2.6, 12]} />
              <meshStandardMaterial color="#9e2a2b" roughness={0.42} metalness={0.45} />
            </mesh>
          </group>
        )}
      </group>

      <VaporPlume active={world.industryLevel === 2} origin={[6.5, 2.15, -3.3]} />

      {/* ===================== 4. ZONA AGRÍCOLA (SUDOESTE — AO SUL DO VLT) ===================== */}
      <group position={[-4.6, 0.3, 4.55]}>
        {[0, 1, 2, 3].map((row) => (
          <mesh key={row} receiveShadow position={[0, 0.06, (row - 1.5) * 0.62]}>
            <boxGeometry args={[2.9, 0.11, 0.46]} />
            <meshStandardMaterial color={cropColor} roughness={0.92} />
          </mesh>
        ))}
        {/* Casa rural com telhado em duas águas */}
        <mesh castShadow receiveShadow position={[-1.9, 0.3, -0.3]}>
          <boxGeometry args={[0.74, 0.56, 0.72]} />
          <meshStandardMaterial color="#e8decb" roughness={0.88} />
        </mesh>
        <mesh castShadow position={[-1.9, 0.74, -0.3]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[0.62, 0.4, 4]} />
          <meshStandardMaterial color="#b35a3d" roughness={0.85} />
        </mesh>
        {/* Caixa d'água rural */}
        <mesh castShadow position={[-1.85, 0.55, 0.65]}>
          <cylinderGeometry args={[0.2, 0.2, 0.36, 14]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.4} metalness={0.5} />
        </mesh>
      </group>

      {/* ===================== 5. POLO UNIVERSITÁRIO (AO SUL DO VLT — COM FOLGA DA AVENIDA) ===================== */}
      <group position={[2.05, 0.3, 4.55]}>
        <mesh receiveShadow position={[0, 0.02, 0]}>
          <boxGeometry args={[2.75, 0.05, 2.2]} />
          <meshStandardMaterial color="#d8d4cb" roughness={0.88} />
        </mesh>
        {/* Bloco 1 + telhado */}
        <mesh castShadow receiveShadow position={[-0.65, 0.45, -0.25]}>
          <boxGeometry args={[1.05, 0.86, 0.74]} />
          <meshStandardMaterial
            map={facadeModern.map}
            roughnessMap={facadeModern.roughnessMap}
            roughness={0.6}
            metalness={0.2}
          />
        </mesh>
        <mesh castShadow position={[-0.65, 0.91, -0.25]}>
          <boxGeometry args={[1.09, 0.06, 0.78]} />
          <meshStandardMaterial color="#e5e0d8" roughness={0.82} />
        </mesh>
        {/* Bloco 2 + telhado */}
        <mesh castShadow receiveShadow position={[0.65, 0.56, -0.25]}>
          <boxGeometry args={[1.05, 1.08, 0.74]} />
          <meshStandardMaterial
            map={facadeModern.map}
            roughnessMap={facadeModern.roughnessMap}
            color="#d2e4f8"
            roughness={0.5}
            metalness={0.28}
          />
        </mesh>
        <mesh castShadow position={[0.65, 1.13, -0.25]}>
          <boxGeometry args={[1.09, 0.06, 0.78]} />
          <meshStandardMaterial color="#dce6f2" roughness={0.78} />
        </mesh>
        {/* Bloco frontal + telhado */}
        <mesh castShadow receiveShadow position={[0, 0.3, 0.56]}>
          <boxGeometry args={[2.15, 0.56, 0.48]} />
          <meshStandardMaterial map={facadeSand.map} roughness={0.75} />
        </mesh>
        <mesh castShadow position={[0, 0.61, 0.56]}>
          <boxGeometry args={[2.19, 0.06, 0.52]} />
          <meshStandardMaterial color="#e5e0d8" roughness={0.82} />
        </mesh>
      </group>

      {/* ===================== 6. ZONA DE RESÍDUOS / ECONOMIA CIRCULAR ===================== */}
      <group position={[5.25, 0.3, 4.55]}>
        {world.wasteLevel === 0 && (
          <group>
            <mesh receiveShadow position={[0, 0.03, 0]}>
              <boxGeometry args={[2.9, 0.06, 2.25]} />
              <meshStandardMaterial color="#c0d6c8" roughness={0.85} />
            </mesh>
            <mesh castShadow receiveShadow position={[-0.35, 0.4, 0]}>
              <boxGeometry args={[1.4, 0.75, 1.2]} />
              <meshStandardMaterial color="#eef2f0" roughness={0.6} />
            </mesh>
            <mesh castShadow position={[0.78, 0.42, 0]}>
              <cylinderGeometry args={[0.52, 0.58, 0.8, 16]} />
              <meshStandardMaterial color="#2d7a5f" roughness={0.45} metalness={0.18} />
            </mesh>
          </group>
        )}

        {world.wasteLevel === 1 && (
          <group>
            <mesh receiveShadow position={[0, 0.03, 0]}>
              <boxGeometry args={[2.9, 0.06, 2.25]} />
              <meshStandardMaterial color="#a49b8f" roughness={0.95} />
            </mesh>
            <mesh castShadow position={[-0.45, 0.24, 0.1]}>
              <dodecahedronGeometry args={[0.42, 1]} />
              <meshStandardMaterial color="#78716a" roughness={0.95} />
            </mesh>
            <mesh castShadow position={[0.48, 0.2, -0.2]}>
              <dodecahedronGeometry args={[0.35, 1]} />
              <meshStandardMaterial color="#6b645e" roughness={0.95} />
            </mesh>
          </group>
        )}

        {world.wasteLevel === 2 && (
          <group>
            <mesh receiveShadow position={[0, 0.03, 0]}>
              <boxGeometry args={[3.1, 0.06, 2.4]} />
              <meshStandardMaterial color="#6e5b4d" roughness={0.95} />
            </mesh>
            {[
              [-0.72, 0.42, 0.22, 0.66],
              [0.2, 0.58, -0.1, 0.84],
              [0.92, 0.36, 0.34, 0.54],
              [-0.1, 0.34, 0.65, 0.48]
            ].map(([x, y, z, r], i) => (
              <mesh key={i} castShadow position={[x, y, z]}>
                <dodecahedronGeometry args={[r, 1]} />
                <meshStandardMaterial color={i % 2 === 0 ? '#574e48' : '#855832'} roughness={0.95} />
              </mesh>
            ))}
          </group>
        )}
      </group>

      {/* ===================== 7. REDE INTELIGENTE / SENSORES ===================== */}
      <SmartGridArcs active={world.gridActive} />
    </group>
  );
}
