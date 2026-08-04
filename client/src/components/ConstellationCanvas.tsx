import { useEffect, useRef } from 'react';

interface Node {
  ox: number;
  oy: number;
  oz: number;
  size: number;
  bright: number;
}

interface Projected {
  sx: number;
  sy: number;
  sz: number;
  scale: number;
  bright: number;
  size: number;
}

const NODE_COUNT = 80;
const MAX_DIST = 240;
const SPEED = 0.00008;

export function ConstellationCanvas({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;
    if (window.matchMedia('(max-width: 639px)').matches) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let W = 0;
    let H = 0;

    const resize = () => {
      W = canvas.width = parent.offsetWidth;
      H = canvas.height = parent.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const nodes: Node[] = Array.from({ length: NODE_COUNT }, () => {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 0.3 + Math.random() * 0.7;
      return {
        ox: Math.sin(phi) * Math.cos(theta) * r,
        oy: Math.sin(phi) * Math.sin(theta) * r,
        oz: Math.cos(phi) * r,
        size: 1.2 + Math.random() * 2.2,
        bright: 0.4 + Math.random() * 0.6,
      };
    });

    let angleX = 0.3;
    let angleY = 0;
    let lastT: number | null = null;

    const project = (nx: number, ny: number, nz: number) => {
      const fov = Math.min(W, H) * 0.72;
      const dist = 0.9;
      const scale = fov / (dist - nz);
      return { sx: W / 2 + nx * scale, sy: H / 2 + ny * scale, sz: nz, scale };
    };

    const rotateY = (nx: number, ny: number, nz: number, a: number) => {
      const cos = Math.cos(a);
      const sin = Math.sin(a);
      return { x: nx * cos - nz * sin, y: ny, z: nx * sin + nz * cos };
    };
    const rotateX = (nx: number, ny: number, nz: number, a: number) => {
      const cos = Math.cos(a);
      const sin = Math.sin(a);
      return { x: nx, y: ny * cos - nz * sin, z: ny * sin + nz * cos };
    };

    const loop = (ts: number) => {
      if (lastT === null) lastT = ts;
      const dt = ts - lastT;
      lastT = ts;

      angleY += SPEED * dt;
      angleX = 0.28 + Math.sin(angleY * 0.3) * 0.12;

      ctx.clearRect(0, 0, W, H);

      const projected: Projected[] = nodes.map((n) => {
        const r1 = rotateY(n.ox, n.oy, n.oz, angleY);
        const r2 = rotateX(r1.x, r1.y, r1.z, angleX);
        const p = project(r2.x, r2.y, r2.z);
        return { ...p, bright: n.bright, size: n.size };
      });

      for (let i = 0; i < projected.length; i++) {
        for (let j = i + 1; j < projected.length; j++) {
          const a = projected[i]!;
          const b = projected[j]!;
          const dx = a.sx - b.sx;
          const dy = a.sy - b.sy;
          const dist2d = Math.sqrt(dx * dx + dy * dy);
          if (dist2d > MAX_DIST) continue;

          const depthAlpha = ((a.sz + b.sz) / 2 + 1) / 2;
          const alpha = (1 - dist2d / MAX_DIST) * depthAlpha * 0.45;

          const t = depthAlpha;
          const r = Math.round(22 + (129 - 22) * (1 - t));
          const g = Math.round(164 + (140 - 164) * (1 - t));
          const b2 = Math.round(250 + (248 - 250) * (1 - t));

          ctx.beginPath();
          ctx.moveTo(a.sx, a.sy);
          ctx.lineTo(b.sx, b.sy);
          ctx.strokeStyle = `rgba(${r},${g},${b2},${alpha})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }

      for (const p of projected) {
        const depthAlpha = (p.sz + 1) / 2;
        const alpha = p.bright * depthAlpha;
        const radius = p.size * (0.5 + depthAlpha * 0.8);

        const grd = ctx.createRadialGradient(p.sx, p.sy, 0, p.sx, p.sy, radius * 3.5);
        grd.addColorStop(0, `rgba(56,189,248,${alpha * 0.7})`);
        grd.addColorStop(1, 'rgba(56,189,248,0)');
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, radius * 3.5, 0, Math.PI * 2);
        ctx.fillStyle = grd;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(p.sx, p.sy, radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(200,235,255,${alpha})`;
        ctx.fill();
      }

      rafRef.current = requestAnimationFrame(loop);
    };

    if (!reduceMotion) {
      rafRef.current = requestAnimationFrame(loop);
    } else {
      ctx.clearRect(0, 0, W, H);
    }

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <canvas ref={canvasRef} className={className} style={{ pointerEvents: 'none' }} aria-hidden />
  );
}
