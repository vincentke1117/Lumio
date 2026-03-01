import { ProbabilityDistParamsSchema } from './params';

interface Props {
  params: Record<string, unknown>;
}

function normalPdf(x: number, mu: number, sigma: number): number {
  return (1 / (sigma * Math.sqrt(2 * Math.PI))) * Math.exp(-0.5 * ((x - mu) / sigma) ** 2);
}

export function ProbabilityDist({ params: rawParams }: Props) {
  const { type, mean, stdDev, color } = ProbabilityDistParamsSchema.parse(rawParams);

  const W = 400;
  const H = 200;
  const xMin = mean - 4 * stdDev;
  const xMax = mean + 4 * stdDev;
  const steps = 200;
  const dx = (xMax - xMin) / steps;

  const pts: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const x = xMin + i * dx;
    const y = type === 'normal' ? normalPdf(x, mean, stdDev) : 1 / (xMax - xMin);
    pts.push([x, y]);
  }

  const yMax = Math.max(...pts.map(([, y]) => y));
  const sX = (W - 40) / (xMax - xMin);
  const sY = (H - 40) / yMax;

  const toSvg = (x: number, y: number) => [
    20 + (x - xMin) * sX,
    H - 20 - y * sY,
  ];

  const pathD = pts
    .map((p, i) => {
      const [px, py] = toSvg(p[0], p[1]);
      return `${i === 0 ? 'M' : 'L'}${px.toFixed(1)},${py.toFixed(1)}`;
    })
    .join(' ');

  // Close the fill area
  const [lastX] = toSvg(xMax, 0);
  const [firstX] = toSvg(xMin, 0);
  const fillPath = `${pathD} L${lastX},${H - 20} L${firstX},${H - 20} Z`;

  return (
    <div style={{ textAlign: 'center' }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <line x1={20} y1={H - 20} x2={W - 20} y2={H - 20} stroke="#444" strokeWidth={1} />
        <path d={fillPath} fill={`${color}33`} stroke="none" />
        <path d={pathD} fill="none" stroke={color} strokeWidth={2} />
      </svg>
      <div style={{ fontSize: 12, color: '#888', marginTop: 4 }}>
        {type === 'normal' ? '正态分布' : '均匀分布'} · μ={mean}, σ={stdDev}
      </div>
    </div>
  );
}
