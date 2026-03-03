import { useEffect, useRef } from 'react';
import { ProjectileParamsSchema } from './params';

interface Props {
  params: Record<string, unknown>;
}

export function Projectile({ params: rawParams }: Props) {
  const { velocity, angle, gravity, color } = ProjectileParamsSchema.parse(rawParams);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const rad = (angle * Math.PI) / 180;
    const vx = velocity * Math.cos(rad);
    const vy = velocity * Math.sin(rad);
    // Compute range and max-height for scaling
    const T = (2 * vy) / gravity;
    const range = vx * T;
    const maxH = (vy * vy) / (2 * gravity);
    const scaleX = (W - 40) / (range || 1);
    const scaleY = (H - 40) / (maxH * 2 || 1);

    let animId: number;
    let t = 0;

    const draw = () => {
      ctx.clearRect(0, 0, W, H);

      // Ground
      ctx.strokeStyle = '#555';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(20, H - 20);
      ctx.lineTo(W - 20, H - 20);
      ctx.stroke();

      // Trajectory path
      ctx.strokeStyle = `${color}55`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let s = 0; s <= T; s += T / 100) {
        const px = 20 + vx * s * scaleX;
        const py = H - 20 - (vy * s - 0.5 * gravity * s * s) * scaleY;
        s === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Ball
      if (t <= T) {
        const bx = 20 + vx * t * scaleX;
        const by = H - 20 - (vy * t - 0.5 * gravity * t * t) * scaleY;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(bx, by, 8, 0, Math.PI * 2);
        ctx.fill();
      }

      t += 0.03;
      if (t > T + 0.5) t = 0;
      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animId);
  }, [velocity, angle, gravity, color]);

  return (
    <div style={{ textAlign: 'center' }}>
      <canvas ref={canvasRef} width={400} height={220} />
      <div style={{ fontSize: 12, color: '#888', marginTop: 4 }}>抛体运动 · Projectile Motion</div>
    </div>
  );
}
