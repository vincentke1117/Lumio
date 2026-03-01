import { MolecularStructureParamsSchema } from './params';

interface Props {
  params: Record<string, unknown>;
}

// SVG structural formula definitions
const STRUCTURES: Record<string, React.ReactNode> = {
  H2O: (
    <g>
      <circle cx={200} cy={100} r={20} fill="#ef4444" stroke="#fff" strokeWidth={1.5} />
      <text x={200} y={105} textAnchor="middle" fill="#fff" fontSize={14} fontWeight="bold">O</text>
      <line x1={160} y1={90} x2={140} y2={110} stroke="#aaa" strokeWidth={2} />
      <circle cx={130} cy={115} r={15} fill="#6b7280" stroke="#fff" strokeWidth={1.5} />
      <text x={130} y={120} textAnchor="middle" fill="#fff" fontSize={12}>H</text>
      <line x1={240} y1={90} x2={260} y2={110} stroke="#aaa" strokeWidth={2} />
      <circle cx={270} cy={115} r={15} fill="#6b7280" stroke="#fff" strokeWidth={1.5} />
      <text x={270} y={120} textAnchor="middle" fill="#fff" fontSize={12}>H</text>
    </g>
  ),
  CO2: (
    <g>
      <circle cx={200} cy={100} r={20} fill="#374151" stroke="#fff" strokeWidth={1.5} />
      <text x={200} y={105} textAnchor="middle" fill="#fff" fontSize={14} fontWeight="bold">C</text>
      <line x1={160} y1={100} x2={140} y2={100} stroke="#aaa" strokeWidth={2} />
      <line x1={160} y1={96} x2={140} y2={96} stroke="#aaa" strokeWidth={2} />
      <circle cx={120} cy={100} r={18} fill="#ef4444" stroke="#fff" strokeWidth={1.5} />
      <text x={120} y={105} textAnchor="middle" fill="#fff" fontSize={13}>O</text>
      <line x1={240} y1={100} x2={260} y2={100} stroke="#aaa" strokeWidth={2} />
      <line x1={240} y1={104} x2={260} y2={104} stroke="#aaa" strokeWidth={2} />
      <circle cx={280} cy={100} r={18} fill="#ef4444" stroke="#fff" strokeWidth={1.5} />
      <text x={280} y={105} textAnchor="middle" fill="#fff" fontSize={13}>O</text>
    </g>
  ),
  HCl: (
    <g>
      <circle cx={160} cy={100} r={15} fill="#6b7280" stroke="#fff" strokeWidth={1.5} />
      <text x={160} y={105} textAnchor="middle" fill="#fff" fontSize={13}>H</text>
      <line x1={175} y1={100} x2={215} y2={100} stroke="#aaa" strokeWidth={2} />
      <circle cx={230} cy={100} r={22} fill="#4ade80" stroke="#fff" strokeWidth={1.5} />
      <text x={230} y={106} textAnchor="middle" fill="#fff" fontSize={14} fontWeight="bold">Cl</text>
    </g>
  ),
  NH3: (
    <g>
      <circle cx={200} cy={90} r={20} fill="#3b82f6" stroke="#fff" strokeWidth={1.5} />
      <text x={200} y={95} textAnchor="middle" fill="#fff" fontSize={14} fontWeight="bold">N</text>
      <line x1={180} y1={106} x2={155} y2={125} stroke="#aaa" strokeWidth={2} />
      <circle cx={145} cy={133} r={15} fill="#6b7280" stroke="#fff" strokeWidth={1.5} />
      <text x={145} y={138} textAnchor="middle" fill="#fff" fontSize={12}>H</text>
      <line x1={200} y1={110} x2={200} y2={130} stroke="#aaa" strokeWidth={2} />
      <circle cx={200} cy={143} r={15} fill="#6b7280" stroke="#fff" strokeWidth={1.5} />
      <text x={200} y={148} textAnchor="middle" fill="#fff" fontSize={12}>H</text>
      <line x1={220} y1={106} x2={245} y2={125} stroke="#aaa" strokeWidth={2} />
      <circle cx={255} cy={133} r={15} fill="#6b7280" stroke="#fff" strokeWidth={1.5} />
      <text x={255} y={138} textAnchor="middle" fill="#fff" fontSize={12}>H</text>
    </g>
  ),
  CH4: (
    <g>
      <circle cx={200} cy={100} r={20} fill="#374151" stroke="#fff" strokeWidth={1.5} />
      <text x={200} y={105} textAnchor="middle" fill="#fff" fontSize={14} fontWeight="bold">C</text>
      {[[-50, 0], [50, 0], [0, -50], [0, 50]].map(([dx, dy], i) => (
        <g key={i}>
          <line x1={200} y1={100} x2={200 + dx * 0.6} y2={100 + dy * 0.6} stroke="#aaa" strokeWidth={2} />
          <circle cx={200 + dx} cy={100 + dy} r={15} fill="#6b7280" stroke="#fff" strokeWidth={1.5} />
          <text x={200 + dx} y={105 + dy} textAnchor="middle" fill="#fff" fontSize={12}>H</text>
        </g>
      ))}
    </g>
  ),
  C6H6: (
    <g>
      {Array.from({ length: 6 }).map((_, i) => {
        const angle = (i * 60 - 30) * (Math.PI / 180);
        const cx = 200 + 55 * Math.cos(angle);
        const cy = 100 + 55 * Math.sin(angle);
        const nx = 200 + 55 * Math.cos(angle + (60 * Math.PI) / 180);
        const ny = 100 + 55 * Math.sin(angle + (60 * Math.PI) / 180);
        return (
          <g key={i}>
            <line x1={cx} y1={cy} x2={nx} y2={ny} stroke="#fbbf24" strokeWidth={i % 2 === 0 ? 3 : 1.5} />
          </g>
        );
      })}
      {Array.from({ length: 6 }).map((_, i) => {
        const angle = (i * 60 - 30) * (Math.PI / 180);
        const cx = 200 + 55 * Math.cos(angle);
        const cy = 100 + 55 * Math.sin(angle);
        const hx = 200 + 80 * Math.cos(angle);
        const hy = 100 + 80 * Math.sin(angle);
        return (
          <g key={i}>
            <circle cx={cx} cy={cy} r={14} fill="#374151" stroke="#fff" strokeWidth={1} />
            <text x={cx} y={cy + 4} textAnchor="middle" fill="#fbbf24" fontSize={11}>C</text>
            <line x1={cx} y1={cy} x2={hx} y2={hy} stroke="#aaa" strokeWidth={1.5} />
            <circle cx={hx} cy={hy} r={10} fill="#4b5563" stroke="#fff" strokeWidth={1} />
            <text x={hx} y={hy + 4} textAnchor="middle" fill="#fff" fontSize={9}>H</text>
          </g>
        );
      })}
    </g>
  ),
};

export function MolecularStructure({ params: rawParams }: Props) {
  const { formula } = MolecularStructureParamsSchema.parse(rawParams);
  const structure = STRUCTURES[formula] ?? STRUCTURES['H2O'];

  return (
    <div style={{ textAlign: 'center' }}>
      <svg width={400} height={200} viewBox="0 0 400 200" style={{ background: '#111' }}>
        {structure}
      </svg>
      <div style={{ fontSize: 12, color: '#888', marginTop: 4 }}>
        结构式 · {formula} Structural Formula
      </div>
    </div>
  );
}
