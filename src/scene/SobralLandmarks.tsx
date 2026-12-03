import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Palmeira imperial estilizada para o Boulevard do Arco e Margem Esquerda
 */
function PalmTree({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh castShadow position={[0, 0.36, 0]}>
        <cylinderGeometry args={[0.032, 0.055, 0.72, 7]} />
        <meshStandardMaterial color="#8b7765" roughness={0.92} />
      </mesh>
      <group position={[0, 0.72, 0]}>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const angle = (i * Math.PI * 2) / 6;
          return (
            <group key={i} rotation={[0, angle, 0]}>
              <mesh castShadow position={[0.14, 0.03, 0]} rotation={[0, 0, -0.45]}>
                <boxGeometry args={[0.3, 0.02, 0.07]} />
                <meshStandardMaterial color={i % 2 === 0 ? '#3a7a47' : '#4a8c54'} roughness={0.82} />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
}

/**
 * 1. Arco de Nossa Senhora de Fátima + Boulevard do Arco
 */
function ArcoDeSobral({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Praça circular / Boulevard pavimentado */}
      <mesh receiveShadow position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.78, 0.82, 0.04, 24]} />
        <meshStandardMaterial color="#dfd8cc" roughness={0.88} />
      </mesh>
      {/* Calçadão do Boulevard */}
      <mesh receiveShadow position={[0, 0.015, 0]}>
        <boxGeometry args={[2.5, 0.03, 0.52]} />
        <meshStandardMaterial color="#d8d1c4" roughness={0.9} />
      </mesh>

      {/* Base com degraus */}
      <mesh castShadow receiveShadow position={[0, 0.07, 0]}>
        <boxGeometry args={[1.08, 0.08, 0.34]} />
        <meshStandardMaterial color="#ece7de" roughness={0.75} />
      </mesh>

      {/* Pilares monumentais esquerdo e direito */}
      {[-0.36, 0.36].map((x, idx) => (
        <group key={idx} position={[x, 0.44, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.24, 0.68, 0.24]} />
            <meshStandardMaterial color="#f6f2ea" roughness={0.62} />
          </mesh>
          {/* Capitel / moldura */}
          <mesh castShadow position={[0, 0.35, 0]}>
            <boxGeometry args={[0.29, 0.06, 0.29]} />
            <meshStandardMaterial color="#e6dfd2" roughness={0.65} />
          </mesh>
        </group>
      ))}

      {/* Arco semicircular principal */}
      <mesh castShadow position={[0, 0.78, 0]}>
        <torusGeometry args={[0.36, 0.11, 14, 28, Math.PI]} />
        <meshStandardMaterial color="#f6f2ea" roughness={0.62} />
      </mesh>

      {/* Entablamento / Frontão superior */}
      <mesh castShadow receiveShadow position={[0, 1.18, 0]}>
        <boxGeometry args={[1.02, 0.16, 0.28]} />
        <meshStandardMaterial color="#f2ede3" roughness={0.62} />
      </mesh>
      <mesh castShadow position={[0, 1.29, 0]}>
        <boxGeometry args={[1.08, 0.06, 0.32]} />
        <meshStandardMaterial color="#e2dacb" roughness={0.68} />
      </mesh>

      {/* Coroamento / Imagem estilizada no topo */}
      <mesh castShadow position={[0, 1.41, 0]}>
        <cylinderGeometry args={[0.07, 0.11, 0.18, 10]} />
        <meshStandardMaterial color="#fbf9f4" roughness={0.5} />
      </mesh>
      <mesh castShadow position={[0, 1.54, 0]}>
        <sphereGeometry args={[0.06, 10, 10]} />
        <meshStandardMaterial color="#e5c878" roughness={0.35} metalness={0.5} />
      </mesh>

      {/* Palmeiras do Boulevard */}
      <PalmTree position={[-1.02, 0.02, -0.28]} scale={0.85} />
      <PalmTree position={[1.02, 0.02, -0.28]} scale={0.85} />
      <PalmTree position={[-1.02, 0.02, 0.28]} scale={0.8} />
      <PalmTree position={[1.02, 0.02, 0.28]} scale={0.8} />
    </group>
  );
}

/**
 * 2. Igreja da Sé (Catedral de Nossa Senhora da Conceição) — 2 torres + escadaria
 */
function IgrejaDaSe({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Adro / Escadaria voltada para a Margem Esquerda */}
      <mesh receiveShadow position={[0, 0.03, 0.72]}>
        <boxGeometry args={[1.35, 0.06, 0.55]} />
        <meshStandardMaterial color="#ddd6c9" roughness={0.88} />
      </mesh>
      <mesh receiveShadow position={[0, 0.07, 0.52]}>
        <boxGeometry args={[1.15, 0.06, 0.32]} />
        <meshStandardMaterial color="#e6e0d5" roughness={0.85} />
      </mesh>

      {/* Nave principal */}
      <mesh castShadow receiveShadow position={[0, 0.48, -0.1]}>
        <boxGeometry args={[1.12, 0.86, 1.25]} />
        <meshStandardMaterial color="#f7f4ec" roughness={0.68} />
      </mesh>
      {/* Telhado cerâmico */}
      <mesh castShadow position={[0, 1.02, -0.1]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[0.88, 0.34, 4]} />
        <meshStandardMaterial color="#b45c3e" roughness={0.84} />
      </mesh>

      {/* Portal central de pedraria */}
      <mesh position={[0, 0.28, 0.54]}>
        <boxGeometry args={[0.26, 0.42, 0.04]} />
        <meshStandardMaterial color="#6b4c35" roughness={0.8} />
      </mesh>

      {/* Duas torres sineiras simétricas */}
      {[-0.44, 0.44].map((x, idx) => (
        <group key={idx} position={[x, 0, 0.36]}>
          <mesh castShadow receiveShadow position={[0, 0.72, 0]}>
            <boxGeometry args={[0.3, 1.44, 0.3]} />
            <meshStandardMaterial color="#f8f6f0" roughness={0.62} />
          </mesh>
          {/* Janela do sino */}
          <mesh position={[0, 1.15, 0.16]}>
            <boxGeometry args={[0.11, 0.2, 0.02]} />
            <meshStandardMaterial color="#2b3842" roughness={0.5} />
          </mesh>
          {/* Cúpula barroca da torre */}
          <mesh castShadow position={[0, 1.62, 0]}>
            <coneGeometry args={[0.21, 0.4, 8]} />
            <meshStandardMaterial color="#d8cfc0" roughness={0.65} />
          </mesh>
          {/* Cruz metálica */}
          <mesh position={[0, 1.88, 0]}>
            <boxGeometry args={[0.025, 0.16, 0.025]} />
            <meshStandardMaterial color="#c9a554" metalness={0.6} roughness={0.3} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * 3. Museu do Eclipse (Praça do Patrocínio) — Cúpula / Planetário
 */
function MuseuDoEclipse({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Praça circular */}
      <mesh receiveShadow position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.72, 0.76, 0.04, 24]} />
        <meshStandardMaterial color="#d6d0c4" roughness={0.88} />
      </mesh>
      {/* Corpo cilíndrico envidraçado */}
      <mesh castShadow receiveShadow position={[0, 0.22, 0]}>
        <cylinderGeometry args={[0.46, 0.5, 0.38, 20]} />
        <meshStandardMaterial color="#e8edf0" roughness={0.45} metalness={0.18} />
      </mesh>
      {/* Anel azul metálico */}
      <mesh castShadow position={[0, 0.41, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.48, 0.035, 10, 24]} />
        <meshStandardMaterial color="#2b59c3" roughness={0.35} metalness={0.45} />
      </mesh>
      {/* Cúpula do planetário */}
      <mesh castShadow position={[0, 0.42, 0]}>
        <sphereGeometry args={[0.45, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#f4f6f8" roughness={0.28} metalness={0.35} />
      </mesh>
    </group>
  );
}

/**
 * 4. Margem Esquerda do Rio Acaraú — Calçadão + Concha/Anfiteatro
 */
function MargemEsquerda({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Calçadão linear */}
      <mesh receiveShadow position={[0, 0.02, 0]}>
        <boxGeometry args={[3.4, 0.05, 0.62]} />
        <meshStandardMaterial color="#d9d2c5" roughness={0.88} />
      </mesh>
      {/* Concha acústica / Anfiteatro */}
      <group position={[0.3, 0.04, -0.04]}>
        <mesh receiveShadow position={[0, 0.03, 0]}>
          <cylinderGeometry args={[0.38, 0.42, 0.06, 16, 1, false, 0, Math.PI]} />
          <meshStandardMaterial color="#c4bcb0" roughness={0.85} />
        </mesh>
        <mesh castShadow position={[0, 0.15, -0.1]} rotation={[0.25, 0, 0]}>
          <sphereGeometry args={[0.28, 16, 12, 0, Math.PI, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#f5f2eb" roughness={0.45} side={THREE.DoubleSide} />
        </mesh>
      </group>
      {/* Palmeiras na orla */}
      <PalmTree position={[-1.35, 0.02, 0.1]} scale={0.78} />
      <PalmTree position={[-0.55, 0.02, 0.12]} scale={0.82} />
      <PalmTree position={[1.25, 0.02, 0.1]} scale={0.8} />
    </group>
  );
}

/**
 * 5. Casario do Centro Histórico (IPHAN) — Fachadas coloniais coloridas
 */
function CasarioHistorico({ position }: { position: [number, number, number] }) {
  const houses = [
    { x: -0.9, z: 0, w: 0.56, h: 0.46, color: '#d9a45b' },  // Ocre
    { x: -0.3, z: 0, w: 0.56, h: 0.52, color: '#5c85a6' },  // Azul colonial
    { x: 0.3,  z: 0, w: 0.58, h: 0.48, color: '#c8735b' },  // Terracota rosado
    { x: 0.9,  z: 0, w: 0.54, h: 0.44, color: '#e3d9c6' }   // Creme
  ];

  return (
    <group position={position}>
      {houses.map((h, i) => (
        <group key={i} position={[h.x, 0, h.z]}>
          <mesh castShadow receiveShadow position={[0, h.h / 2, 0]}>
            <boxGeometry args={[h.w, h.h, 0.52]} />
            <meshStandardMaterial color={h.color} roughness={0.82} />
          </mesh>
          {/* Cimalha branca */}
          <mesh castShadow position={[0, h.h + 0.02, 0]}>
            <boxGeometry args={[h.w + 0.03, 0.04, 0.55]} />
            <meshStandardMaterial color="#f5f2eb" roughness={0.7} />
          </mesh>
          {/* Telhado colonial */}
          <mesh castShadow position={[0, h.h + 0.12, 0]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[h.w * 0.68, 0.2, 4]} />
            <meshStandardMaterial color="#a65237" roughness={0.88} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * 6. VLT de Sobral (Metrô de Sobral) — Trilhos + Estações + Trem animado
 */
function VltDeSobral() {
  const trainRef = useRef<THREE.Group>(null);
  const trackZ = 2.62;

  useFrame((state) => {
    if (!trainRef.current) return;
    // Vai e volta suave ao longo da linha Leste-Oeste de Sobral (100% em terra firme ao sul do rio)
    const cycle = Math.sin(state.clock.elapsedTime * 0.32);
    trainRef.current.position.x = cycle * 5.6;
  });

  return (
    <group position={[0, 0.305, trackZ]}>
      {/* Lastro / faixa dos trilhos indo de borda a borda (abaixo do asfalto na passagem de nível) */}
      <mesh receiveShadow position={[-4.2, 0.006, 0]}>
        <boxGeometry args={[7.4, 0.016, 0.34]} />
        <meshStandardMaterial color="#8a8278" roughness={0.95} />
      </mesh>
      <mesh receiveShadow position={[4.1, 0.006, 0]}>
        <boxGeometry args={[7.6, 0.016, 0.34]} />
        <meshStandardMaterial color="#8a8278" roughness={0.95} />
      </mesh>

      {/* Passagem de Nível limpa no cruzamento com a Avenida Norte-Sul (x = -0.1) */}
      <mesh receiveShadow position={[-0.1, 0.016, 0]}>
        <boxGeometry args={[0.74, 0.012, 0.42]} />
        <meshStandardMaterial color="#5c6168" roughness={0.85} />
      </mesh>
      {[-0.56, 0.36].map((xPost, idx) => (
        <mesh key={idx} castShadow position={[xPost, 0.14, -0.26]}>
          <cylinderGeometry args={[0.022, 0.022, 0.28, 6]} />
          <meshStandardMaterial color="#eab308" roughness={0.5} />
        </mesh>
      ))}

      {/* Dois trilhos metálicos paralelos de ponta a ponta */}
      {[-0.08, 0.08].map((zOff, i) => (
        <mesh key={i} position={[0, 0.024, zOff]}>
          <boxGeometry args={[15.8, 0.012, 0.02]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.3} />
        </mesh>
      ))}

      {/* Batentes ferroviários nas duas extremidades */}
      {[-7.85, 7.85].map((xEnd, idx) => (
        <mesh key={idx} castShadow position={[xEnd, 0.07, 0]}>
          <boxGeometry args={[0.08, 0.12, 0.34]} />
          <meshStandardMaterial color="#b83232" roughness={0.6} />
        </mesh>
      ))}

      {/* Duas Estações do VLT (posicionadas com folga da Avenida x=-0.1) */}
      {[-2.4, 2.4].map((xPos, i) => (
        <group key={i} position={[xPos, 0.02, 0.34]}>
          <mesh receiveShadow position={[0, 0.04, 0]}>
            <boxGeometry args={[1.15, 0.08, 0.28]} />
            <meshStandardMaterial color="#d8d4cc" roughness={0.85} />
          </mesh>
          {/* Cobertura moderna da estação */}
          <mesh castShadow position={[0, 0.32, 0]}>
            <boxGeometry args={[1.1, 0.035, 0.3]} />
            <meshStandardMaterial color="#2b59c3" roughness={0.4} metalness={0.3} />
          </mesh>
          {[-0.45, 0.45].map((px, j) => (
            <mesh key={j} castShadow position={[px, 0.18, -0.06]}>
              <cylinderGeometry args={[0.02, 0.02, 0.26, 6]} />
              <meshStandardMaterial color="#64748b" metalness={0.5} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Trem VLT Articulado (2 vagões branco + faixa azul) */}
      <group ref={trainRef} position={[0, 0.12, 0]}>
        {[-0.44, 0.44].map((xCar, idx) => (
          <group key={idx} position={[xCar, 0, 0]}>
            {/* Carroceria branca */}
            <mesh castShadow>
              <boxGeometry args={[0.8, 0.18, 0.21]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.3} metalness={0.2} />
            </mesh>
            {/* Faixa azul característica do VLT */}
            <mesh position={[0, -0.04, 0]}>
              <boxGeometry args={[0.81, 0.045, 0.215]} />
              <meshStandardMaterial color="#1d4ed8" roughness={0.35} />
            </mesh>
            {/* Faixa de janelas escuras refletivas */}
            <mesh position={[0, 0.025, 0]}>
              <boxGeometry args={[0.72, 0.065, 0.218]} />
              <meshStandardMaterial color="#1e293b" roughness={0.12} metalness={0.75} />
            </mesh>
          </group>
        ))}
        {/* Sanfona articulada central */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.1, 0.16, 0.18]} />
          <meshStandardMaterial color="#334155" roughness={0.8} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Conjunto completo de marcos icônicos de Sobral (CE)
 */
export function SobralLandmarks() {
  return (
    <group>
      {/* Arco de Nossa Senhora de Fátima + Boulevard (folga limpa da Sé e da Avenida) */}
      <ArcoDeSobral position={[-1.95, 0.3, -1.78]} />

      {/* Igreja da Sé (a oeste do Arco, voltada para a Margem Esquerda) */}
      <IgrejaDaSe position={[-4.25, 0.3, -1.85]} />

      {/* Museu do Eclipse (ao sul da Av. Leste-Oeste e ao norte do Rio) */}
      <MuseuDoEclipse position={[1.55, 0.3, -1.35]} />

      {/* Casario Histórico IPHAN (entre o Arco e o Parque Solar) */}
      <CasarioHistorico position={[-2.2, 0.3, -3.45]} />

      {/* Margem Esquerda do Rio Acaraú (calçadão + anfiteatro na beira norte do rio) */}
      <MargemEsquerda position={[-2.65, 0.28, -0.74]} />

      {/* VLT de Sobral circulando nos trilhos (em terra firme ao sul do rio) */}
      <VltDeSobral />
    </group>
  );
}
