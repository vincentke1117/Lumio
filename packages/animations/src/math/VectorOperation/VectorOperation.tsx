import { VectorOperationParamsSchema } from './params';

interface Props {
  params: Record<string, unknown>;
}

function Arrow({
  ox, oy, dx, dy, color, label,
}: { ox: number; oy: number; dx: number; dy: number; color: string; label: string }) {
  const scale = 30;
  const ex = ox + dx * scale;
  const ey = oy - dy * scale;
  const angle = Math.atan2(-(ey - oy), ex - ox) * (180 / Math.PI);
  return (
    <g>
      <defs>
        <marker id={`ah-${label}`} markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill={color} />
        </marker>
      </defs>
      <line
        x1={ox} y1={oy} x2={ex} y2={ey}
        stroke={color} strokeWidth={2.5}
        markerEnd={`url(#ah-${label})`}
      />
      <text x={ex + 6} y={ey - 4} fontSize={12} fill={color}>{label}</text>
    </g>
  );
}

export function VectorOperation({ params: rawParams }: Props) {
  const { v1x, v1y, v2x, v2y, operation } = VectorOperationParamsSchema.parse(rawParams);
  const rx = operation === 'add' ? v1x + v2x : v1x - v2x;
  const ry = operation === 'add' ? v1y + v2y : v1y - v2y;

  const cx = 200;
  const cy = 120;

  return (
    <div style={{ textAlign: 'center' }}>
      <svg width={400} height={240} viewBox="0 0 400 240">
        <line x1={20} y1={cy} x2={380} y2={cy} stroke="#333" strokeWidth={1} />
        <line x1={cx} y1={20} x2={cx} y2={220} stroke="#333" strokeWidth={1} />
        <Arrow ox={cx} oy={cy} dx={v1x} dy={v1y} color="#4a9eff" label="a" />
        <Arrow ox={cx} oy={cy} dx={v2x} dy={v2y} color="#ff6b6b" label="b" />
        <Arrow ox={cx} oy={cy} dx={rx} dy={ry} color="#4ade80" label={operation === 'add' ? 'a+b' : 'a-b'} />
      </svg>
      <div style={{ fontSize: 12, color: '#888', marginTop: 4 }}>
        向量{operation === 'add' ? '加法' : '减法'} · Vector {operation === 'add' ? 'Addition' : 'Subtraction'}
      </div>
    </div>
  );
}
