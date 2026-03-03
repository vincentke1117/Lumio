import { DerivativeTangentParamsSchema } from './params';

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

function derivative(expr: string, x: number): number {
  const h = 1e-5;
  return (evalFn(expr, x + h) - evalFn(expr, x - h)) / (2 * h);
}

export function DerivativeTangent({ params: rawParams }: Props) {
  const { expression, x0, xMin, xMax, color } = DerivativeTangentParamsSchema.parse(rawParams);

  const W = 400;
  const H = 200;
  const steps = 200;
  const dx = (xMax - xMin) / steps;

  // Curve points
  const pts: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const x = xMin + i * dx;
    const y = evalFn(expression, x);
    if (isFinite(y) && Math.abs(y) < 50) pts.push([x, y]);
  }

  const yValues = pts.map(([, y]) => y);
  const yMin = Math.min(...yValues, -2);
  const yMax = Math.max(...yValues, 2);
  const sX = (W - 40) / (xMax - xMin);
  const sY = (H - 40) / (yMax - yMin);

  const toSvg = (x: number, y: number) => [
    20 + (x - xMin) * sX,
    H - 20 - (y - yMin) * sY,
  ];

  const pathD = pts
    .map((p, i) => {
      const [px, py] = toSvg(p[0], p[1]);
      return `${i === 0 ? 'M' : 'L'}${px.toFixed(1)},${py.toFixed(1)}`;
    })
    .join(' ');

  // Tangent line at x0
  const y0 = evalFn(expression, x0);
  const slope = derivative(expression, x0);
  const tx1 = xMin;
  const ty1 = y0 + slope * (xMin - x0);
  const tx2 = xMax;
  const ty2 = y0 + slope * (xMax - x0);
  const [tsx1, tsy1] = toSvg(tx1, ty1);
  const [tsx2, tsy2] = toSvg(tx2, ty2);
  const [px0, py0] = toSvg(x0, y0);

  return (
    <div style={{ textAlign: 'center' }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <path d={pathD} fill="none" stroke={color} strokeWidth={2} />
        <line x1={tsx1} y1={tsy1} x2={tsx2} y2={tsy2} stroke="#ff6b6b" strokeWidth={1.5} strokeDasharray="6,3" />
        <circle cx={px0} cy={py0} r={5} fill="#ff6b6b" />
      </svg>
      <div style={{ fontSize: 12, color: '#888', marginTop: 4 }}>
        导数与切线 · f'({x0}) ≈ {slope.toFixed(3)}
      </div>
    </div>
  );
}
