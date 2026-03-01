import { useEffect, useRef } from 'react';
import { WaveFormParamsSchema } from './params';

interface Props {
  params: Record<string, unknown>;
}

export function WaveForm({ params: rawParams }: Props) {
  const { amplitude, wavelength, speed, color } = WaveFormParamsSchema.parse(rawParams);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let offset = 0;

    const draw = () => {
      const { width, height } = canvas;
      ctx.clearRect(0, 0, width, height);

      // Equilibrium line
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = '#333';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, height / 2);
      ctx.lineTo(width, height / 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Wave
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 0; x <= width; x++) {
        const y = height / 2 + amplitude * Math.sin((2 * Math.PI * (x + offset)) / wavelength);
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();

      offset += speed;
      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animId);
  }, [amplitude, wavelength, speed, color]);

  return (
    <div style={{ textAlign: 'center' }}>
      <canvas ref={canvasRef} width={400} height={200} />
      <div style={{ fontSize: 12, color: '#888', marginTop: 4 }}>波形传播 · Wave Propagation</div>
    </div>
  );
}
