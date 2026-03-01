import { useState, useEffect } from 'react';
import { GeometryTransformParamsSchema } from './params';

interface Props {
  params: Record<string, unknown>;
}

// Triangle vertices (centered at origin, in SVG coords)
const SHAPE = '0,-40 35,25 -35,25';

export function GeometryTransform({ params: rawParams }: Props) {
  const { type, value } = GeometryTransformParamsSchema.parse(rawParams);
  const [t, setT] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setT((prev) => (prev + 1) % 120), 16);
    return () => clearInterval(id);
  }, []);

  const progress = Math.sin((t / 120) * Math.PI * 2) * 0.5 + 0.5;

  let transform = '';
  let label = '';
  switch (type) {
    case 'rotate':
      transform = `rotate(${value * progress})`;
      label = `旋转 ${value}°`;
      break;
    case 'scale': {
      const s = 1 + (value / 10) * progress;
      transform = `scale(${s})`;
      label = `缩放 ×${value / 10 + 1}`;
      break;
    }
    case 'translate':
      transform = `translate(${value * progress}, 0)`;
      label = `平移 ${value}px`;
      break;
    case 'reflect':
      transform = `scale(${1 - 2 * progress}, 1)`;
      label = '关于 y 轴反射';
      break;
  }

  return (
    <div style={{ textAlign: 'center' }}>
      <svg width={400} height={200} viewBox="-200 -100 400 200">
        {/* Origin axes */}
        <line x1={-180} y1={0} x2={180} y2={0} stroke="#333" strokeWidth={1} />
        <line x1={0} y1={-90} x2={0} y2={90} stroke="#333" strokeWidth={1} />
        {/* Original shape */}
        <polygon points={SHAPE} fill="none" stroke="#4a9eff44" strokeWidth={1.5} />
        {/* Transformed shape */}
        <g transform={transform}>
          <polygon points={SHAPE} fill="#4a9eff33" stroke="#4a9eff" strokeWidth={2} />
        </g>
      </svg>
      <div style={{ fontSize: 12, color: '#888', marginTop: 4 }}>几何变换 · {label}</div>
    </div>
  );
}
