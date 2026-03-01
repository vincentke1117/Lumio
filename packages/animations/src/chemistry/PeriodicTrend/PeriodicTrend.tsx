import { PeriodicTrendParamsSchema } from './params';

interface Props {
  params: Record<string, unknown>;
}

// 简化数据：前三周期主族元素
const DATA: Record<string, Record<number, { symbol: string; value: number }[]>> = {
  electronegativity: {
    1: [{ symbol: 'H', value: 2.2 }],
    2: [
      { symbol: 'Li', value: 1.0 },
      { symbol: 'Be', value: 1.6 },
      { symbol: 'B', value: 2.0 },
      { symbol: 'C', value: 2.5 },
      { symbol: 'N', value: 3.0 },
      { symbol: 'O', value: 3.4 },
      { symbol: 'F', value: 4.0 },
    ],
    3: [
      { symbol: 'Na', value: 0.9 },
      { symbol: 'Mg', value: 1.3 },
      { symbol: 'Al', value: 1.6 },
      { symbol: 'Si', value: 1.9 },
      { symbol: 'P', value: 2.2 },
      { symbol: 'S', value: 2.6 },
      { symbol: 'Cl', value: 3.2 },
    ],
  },
  atomic_radius: {
    1: [{ symbol: 'H', value: 53 }],
    2: [
      { symbol: 'Li', value: 167 },
      { symbol: 'Be', value: 112 },
      { symbol: 'B', value: 87 },
      { symbol: 'C', value: 77 },
      { symbol: 'N', value: 75 },
      { symbol: 'O', value: 73 },
      { symbol: 'F', value: 64 },
    ],
    3: [
      { symbol: 'Na', value: 190 },
      { symbol: 'Mg', value: 160 },
      { symbol: 'Al', value: 143 },
      { symbol: 'Si', value: 117 },
      { symbol: 'P', value: 110 },
      { symbol: 'S', value: 103 },
      { symbol: 'Cl', value: 99 },
    ],
  },
  ionization_energy: {
    1: [{ symbol: 'H', value: 1312 }],
    2: [
      { symbol: 'Li', value: 520 },
      { symbol: 'Be', value: 899 },
      { symbol: 'B', value: 800 },
      { symbol: 'C', value: 1086 },
      { symbol: 'N', value: 1402 },
      { symbol: 'O', value: 1314 },
      { symbol: 'F', value: 1681 },
    ],
    3: [
      { symbol: 'Na', value: 496 },
      { symbol: 'Mg', value: 738 },
      { symbol: 'Al', value: 577 },
      { symbol: 'Si', value: 786 },
      { symbol: 'P', value: 1012 },
      { symbol: 'S', value: 1000 },
      { symbol: 'Cl', value: 1251 },
    ],
  },
};

const LABELS: Record<string, string> = {
  electronegativity: '电负性',
  atomic_radius: '原子半径 (pm)',
  ionization_energy: '第一电离能 (kJ/mol)',
};

export function PeriodicTrend({ params: rawParams }: Props) {
  const { property, period } = PeriodicTrendParamsSchema.parse(rawParams);
  const items = DATA[property]?.[period] ?? [];

  const W = 400;
  const H = 200;
  const maxVal = Math.max(...items.map((d) => d.value));
  const barW = items.length > 0 ? (W - 40) / items.length - 4 : 0;

  return (
    <div style={{ textAlign: 'center' }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        {items.map((d, i) => {
          const barH = ((H - 50) * d.value) / maxVal;
          const x = 20 + i * ((W - 40) / items.length);
          const y = H - 30 - barH;
          return (
            <g key={d.symbol}>
              <rect x={x} y={y} width={barW} height={barH} fill="#4a9eff" rx={2} opacity={0.8} />
              <text x={x + barW / 2} y={H - 14} textAnchor="middle" fontSize={11} fill="#ccc">
                {d.symbol}
              </text>
              <text x={x + barW / 2} y={y - 3} textAnchor="middle" fontSize={9} fill="#888">
                {d.value}
              </text>
            </g>
          );
        })}
        <line x1={20} y1={H - 30} x2={W - 20} y2={H - 30} stroke="#444" strokeWidth={1} />
      </svg>
      <div style={{ fontSize: 12, color: '#888', marginTop: 4 }}>
        元素周期律 · {LABELS[property]}（第{period}周期）
      </div>
    </div>
  );
}
