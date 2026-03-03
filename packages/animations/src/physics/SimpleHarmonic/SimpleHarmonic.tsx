import { useState, useEffect, useRef } from 'react';
import { SimpleHarmonicParamsSchema } from './params';

interface Props {
  params: Record<string, unknown>;
}

export function SimpleHarmonic({ params: rawParams }: Props) {
  const parsed = SimpleHarmonicParamsSchema.parse(rawParams);
  const { amplitude, frequency, damping, showTrail, color } = parsed;

  const [time, setTime] = useState(0);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    let lastTime = performance.now();
    const animate = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      setTime((t) => t + dt);
      rafRef.current = requestAnimationFrame(animate);
    };
    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  const width = 400;
  const height = 200;
  const cx = width / 2;
  const cy = height / 2;

  const decay = Math.exp(-damping * time);
  const x = cx + amplitude * decay * Math.sin(2 * Math.PI * frequency * time);
  const y = cy;

  const trailPoints: string[] = [];
  if (showTrail) {
    for (let i = 0; i <= 100; i++) {
      const t = (i / 100) * 4;
      const d = Math.exp(-damping * t);
      const px = cx + amplitude * d * Math.sin(2 * Math.PI * frequency * t);
      const py = cy + ((i / 100) * height) / 3 - height / 6;
      trailPoints.push(`${px},${py}`);
    }
  }

  return (
    <div style={{ textAlign: 'center' }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <line x1={cx} y1={20} x2={cx} y2={height - 20} stroke="#333" strokeDasharray="4" />
        {showTrail && trailPoints.length > 1 && (
          <polyline
            points={trailPoints.join(' ')}
            fill="none"
            stroke={color}
            strokeWidth={1}
            opacity={0.3}
          />
        )}
        <circle cx={x} cy={y} r={12} fill={color} />
        <line x1={cx} y1={cy} x2={x} y2={y} stroke={color} strokeWidth={2} opacity={0.5} />
      </svg>
      <div style={{ fontSize: 12, color: '#888', marginTop: 4 }}>简谐运动 · SHM</div>
    </div>
  );
}
