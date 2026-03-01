import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Molecule3DParamsSchema } from './params';

interface Props {
  params: Record<string, unknown>;
}

// Simplified atom data: [element, x, y, z, color, radius]
const MOLECULES: Record<string, Array<[string, number, number, number, string, number]>> = {
  H2O: [
    ['O', 0, 0, 0, '#ef4444', 0.4],
    ['H', -0.8, -0.6, 0, '#e5e7eb', 0.25],
    ['H', 0.8, -0.6, 0, '#e5e7eb', 0.25],
  ],
  CO2: [
    ['C', 0, 0, 0, '#1f2937', 0.35],
    ['O', -1.2, 0, 0, '#ef4444', 0.35],
    ['O', 1.2, 0, 0, '#ef4444', 0.35],
  ],
  CH4: [
    ['C', 0, 0, 0, '#1f2937', 0.35],
    ['H', 0.6, 0.6, 0.6, '#e5e7eb', 0.22],
    ['H', -0.6, -0.6, 0.6, '#e5e7eb', 0.22],
    ['H', -0.6, 0.6, -0.6, '#e5e7eb', 0.22],
    ['H', 0.6, -0.6, -0.6, '#e5e7eb', 0.22],
  ],
  NH3: [
    ['N', 0, 0, 0, '#3b82f6', 0.38],
    ['H', 0.8, 0.6, 0, '#e5e7eb', 0.22],
    ['H', -0.8, 0.6, 0, '#e5e7eb', 0.22],
    ['H', 0, -0.4, 0.8, '#e5e7eb', 0.22],
  ],
  NaCl: [
    ['Na', -0.7, 0, 0, '#a78bfa', 0.45],
    ['Cl', 0.7, 0, 0, '#4ade80', 0.5],
  ],
};

export function Molecule3D({ params: rawParams }: Props) {
  const { molecule } = Molecule3DParamsSchema.parse(rawParams);
  const atoms = MOLECULES[molecule] ?? MOLECULES['H2O'];

  return (
    <div style={{ width: '100%', height: 300 }}>
      <Canvas camera={{ position: [0, 0, 5] }}>
        <ambientLight intensity={0.7} />
        <pointLight position={[5, 5, 5]} />
        {atoms.map(([, x, y, z, color, r], i) => (
          <mesh key={i} position={[x, y, z]}>
            <sphereGeometry args={[r, 20, 20]} />
            <meshStandardMaterial color={color} />
          </mesh>
        ))}
        <OrbitControls />
      </Canvas>
      <div style={{ textAlign: 'center', fontSize: 12, color: '#888', marginTop: 4 }}>
        分子3D结构 · {molecule}
      </div>
    </div>
  );
}
