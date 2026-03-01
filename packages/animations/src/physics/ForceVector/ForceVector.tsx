import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { ForceVectorParamsSchema } from './params';

interface Props {
  params: Record<string, unknown>;
}

function Arrow({ dx, dy, color }: { dx: number; dy: number; color: string }) {
  const len = Math.sqrt(dx * dx + dy * dy);
  return (
    <mesh position={[dx / 2, dy / 2, 0]}>
      <boxGeometry args={[len, 0.08, 0.08]} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
}

export function ForceVector({ params: rawParams }: Props) {
  const { f1x, f1y, f2x, f2y } = ForceVectorParamsSchema.parse(rawParams);
  const rx = f1x + f2x;
  const ry = f1y + f2y;

  return (
    <div style={{ width: '100%', height: 300 }}>
      <Canvas camera={{ position: [0, 0, 10] }}>
        <ambientLight intensity={0.6} />
        <pointLight position={[10, 10, 10]} />
        <Arrow dx={f1x} dy={f1y} color="#4a9eff" />
        <Arrow dx={f2x} dy={f2y} color="#ff6b6b" />
        <Arrow dx={rx} dy={ry} color="#4ade80" />
        <OrbitControls />
      </Canvas>
      <div style={{ textAlign: 'center', fontSize: 12, color: '#888', marginTop: 4 }}>
        力的合成与分解 · Force Decomposition
      </div>
    </div>
  );
}
