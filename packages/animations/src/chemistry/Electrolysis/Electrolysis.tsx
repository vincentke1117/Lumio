import { useEffect, useRef } from 'react';
import { ElectrolysisParamsSchema } from './params';

interface Props {
  params: Record<string, unknown>;
}

interface Bubble {
  x: number;
  y: number;
  r: number;
  speed: number;
  electrode: 'anode' | 'cathode';
}

const PRODUCTS: Record<string, { anode: string; cathode: string; color: string }> = {
  NaCl: { anode: 'Cl₂', cathode: 'H₂', color: '#fbbf24' },
  CuSO4: { anode: 'O₂', cathode: 'Cu', color: '#f97316' },
  H2SO4: { anode: 'O₂', cathode: 'H₂', color: '#60a5fa' },
};

export function Electrolysis({ params: rawParams }: Props) {
  const { voltage, electrolyte } = ElectrolysisParamsSchema.parse(rawParams);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const product = PRODUCTS[electrolyte] ?? PRODUCTS['CuSO4'];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const bubbles: Bubble[] = [];
    let animId: number;

    const spawnRate = Math.max(1, Math.floor(10 / voltage));
    let frame = 0;

    const draw = () => {
      ctx.clearRect(0, 0, W, H);

      // Solution background
      ctx.fillStyle = '#1e3a5f33';
      ctx.fillRect(40, 40, W - 80, H - 80);

      // Electrodes
      ctx.fillStyle = '#555';
      ctx.fillRect(80, 40, 12, H - 80);   // anode (left)
      ctx.fillRect(W - 92, 40, 12, H - 80); // cathode (right)

      // Labels
      ctx.fillStyle = '#ef4444';
      ctx.font = '12px monospace';
      ctx.fillText('+', 82, 30);
      ctx.fillStyle = '#3b82f6';
      ctx.fillText('−', W - 90, 30);
      ctx.fillStyle = '#888';
      ctx.font = '10px monospace';
      ctx.fillText(product.anode, 56, H - 10);
      ctx.fillText(product.cathode, W - 100, H - 10);

      // Spawn bubbles
      if (frame % spawnRate === 0) {
        bubbles.push(
          { x: 92, y: H - 50, r: 3 + Math.random() * 4, speed: 0.5 + Math.random(), electrode: 'anode' },
          { x: W - 92, y: H - 50, r: 3 + Math.random() * 4, speed: 0.5 + Math.random(), electrode: 'cathode' },
        );
      }

      // Draw & move bubbles
      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i];
        b.y -= b.speed;
        if (b.y < 40) { bubbles.splice(i, 1); continue; }
        ctx.strokeStyle = product.color;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      frame++;
      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animId);
  }, [voltage, electrolyte, product]);

  return (
    <div style={{ textAlign: 'center' }}>
      <canvas ref={canvasRef} width={400} height={220} />
      <div style={{ fontSize: 12, color: '#888', marginTop: 4 }}>
        电解 {electrolyte} · Electrolysis ({voltage}V)
      </div>
    </div>
  );
}
