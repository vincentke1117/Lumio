import { useState, useEffect } from 'react';
import { ChemReactionParamsSchema } from './params';

interface Props {
  params: Record<string, unknown>;
}

export function ChemReaction({ params: rawParams }: Props) {
  const { reactants, products, condition, speed } = ChemReactionParamsSchema.parse(rawParams);
  const [phase, setPhase] = useState<'reactants' | 'arrow' | 'products'>('reactants');

  useEffect(() => {
    const duration = 1000 / speed;
    const t1 = setTimeout(() => setPhase('arrow'), duration);
    const t2 = setTimeout(() => setPhase('products'), duration * 2);
    const t3 = setTimeout(() => setPhase('reactants'), duration * 3);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [phase, speed]);

  return (
    <div
      style={{
        width: '100%',
        height: 200,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
      }}
    >
      <div style={{ fontSize: 28, fontFamily: 'serif', letterSpacing: 2 }}>
        <span
          style={{
            opacity: phase === 'reactants' || phase === 'arrow' ? 1 : 0.3,
            transition: 'opacity 0.4s',
            color: '#4a9eff',
          }}
        >
          {reactants}
        </span>
        <span
          style={{
            margin: '0 16px',
            opacity: phase === 'arrow' ? 1 : 0.3,
            transition: 'opacity 0.4s',
            color: '#fff',
          }}
        >
          →
        </span>
        <span
          style={{
            opacity: phase === 'products' ? 1 : 0.3,
            transition: 'opacity 0.4s',
            color: '#4ade80',
          }}
        >
          {products}
        </span>
      </div>
      <div style={{ fontSize: 13, color: '#888' }}>条件：{condition}</div>
      <div style={{ fontSize: 12, color: '#666', marginTop: 4 }}>化学反应 · Chemical Reaction</div>
    </div>
  );
}
