import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { ElectricFieldParamsSchema } from './params';

interface Props {
  params: Record<string, unknown>;
}

function Charge({ x, positive }: { x: number; positive: boolean }) {
  return (
    <mesh position={[x, 0, 0]}>
      <sphereGeometry args={[0.3, 16, 16]} />
      <meshStandardMaterial color={positive ? '#ef4444' : '#3b82f6'} />
    </mesh>
  );
}

export function ElectricField({ params: rawParams }: Props) {
  const { charge1, charge2, distance } = ElectricFieldParamsSchema.parse(rawParams);

  return (
    <div style={{ width: '100%', height: 300 }}>
      <Canvas camera={{ position: [0, 0, 8] }}>
        <ambientLight intensity={0.6} />
        <pointLight position={[10, 10, 10]} />
        <Charge x={-distance / 2} positive={charge1 > 0} />
        <Charge x={distance / 2} positive={charge2 > 0} />
        <OrbitControls />
      </Canvas>
      <div style={{ textAlign: 'center', fontSize: 12, color: '#888', marginTop: 4 }}>
        电场线 · Electric Field Lines
      </div>
    </div>
  );
}
