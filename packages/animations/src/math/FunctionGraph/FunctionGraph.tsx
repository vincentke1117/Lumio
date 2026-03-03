import { FunctionGraphParamsSchema } from './params';

interface Props {
  params: Record<string, unknown>;
}

function evalFn(expr: string, x: number): number {
  try {
    // eslint-disable-next-line no-new-func
    return new Function('x', `return ${expr}`)(x) as number;
  } catch {
    return 0;
  }
}

export function FunctionGraph({ params: rawParams }: Props) {
  const { expression, xMin, xMax, color } = FunctionGraphParamsSchema.parse(rawParams);

  const W = 400;
  const H = 200;
  const steps = 200;
  const dx = (xMax - xMin) / steps;

  const points: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const x = xMin + i * dx;
    const y = evalFn(expression, x);
    if (isFinite(y)) points.push([x, y]);
  }

  const yValues = points.map(([, y]) => y);
  const yMin = Math.min(...yValues, -1);
  const yMax = Math.max(...yValues, 1);
  const scaleX = (W - 40) / (xMax - xMin);
  const scaleY = (H - 40) / (yMax - yMin);

  const toSvg = ([x, y]: [number, number]) => [
    20 + (x - xMin) * scaleX,
    H - 20 - (y - yMin) * scaleY,
  ];

  const pathD = points
    .map((p, i) => {
      const [px, py] = toSvg(p);
      return `${i === 0 ? 'M' : 'L'}${px.toFixed(1)},${py.toFixed(1)}`;
    })
    .join(' ');

  // Axes
  const [ox] = toSvg([0, 0]);
  const [, oy] = toSvg([0, 0]);

  return (
    <div style={{ textAlign: 'center' }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        {/* Axes */}
        <line x1={ox} y1={20} x2={ox} y2={H - 20} stroke="#444" strokeWidth={1} />
        <line x1={20} y1={oy} x2={W - 20} y2={oy} stroke="#444" strokeWidth={1} />
        {/* Curve */}
        <path d={pathD} fill="none" stroke={color} strokeWidth={2} />
      </svg>
      <div style={{ fontSize: 12, color: '#888', marginTop: 4 }}>
        函数图像 · y = {expression}
      </div>
    </div>
  );
}
