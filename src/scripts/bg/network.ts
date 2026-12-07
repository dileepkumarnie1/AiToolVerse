import type { CreateEffect } from '../backdrop';

// Constellation network: stars drift slowly and link to their neighbours, like the mark; a few are brighter and
// pulse. Near the pointer the links reach a little further. Colours: --net-dot, --net-line, --net-hi.
type Star = { x: number; y: number; vx: number; vy: number; big: boolean; phase: number; px: number; py: number };

export const create: CreateEffect = (canvas) => {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  let w = 0;
  let h = 0;
  let stars: Star[] = [];
  let dot = '';
  let line = '';
  let hi = '';
  const pointer = { x: -1e4, y: -1e4 };
  addEventListener(
    'pointermove',
    (e) => {
      const r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
    },
    { passive: true },
  );
  const reach = 130;
  return {
    scale: Math.min(devicePixelRatio || 1, 1.5),
    resize(width, height, scale) {
      w = width;
      h = height;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      const count = Math.round(Math.min(70, (w * h) / 15000));
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 6,
        vy: (Math.random() - 0.5) * 6,
        big: Math.random() < 0.14,
        phase: Math.random() * 6.28,
        px: 0,
        py: 0,
      }));
    },
    colors(read) {
      dot = read('--net-dot');
      line = read('--net-line');
      hi = read('--net-hi');
    },
    frame(time) {
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        const x = (((s.x + s.vx * time) % w) + w) % w;
        const y = (((s.y + s.vy * time) % h) + h) % h;
        s.px = x;
        s.py = y;
      }
      ctx.lineWidth = 1;
      ctx.strokeStyle = line;
      const pts = stars;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        const near = Math.hypot(a.px - pointer.x, a.py - pointer.y) < 160 ? 1.35 : 1;
        for (let j = i + 1; j < pts.length; j++) {
          const b = pts[j];
          const d = Math.hypot(a.px - b.px, a.py - b.py);
          if (d < reach * near) {
            ctx.globalAlpha = 1 - d / (reach * near);
            ctx.beginPath();
            ctx.moveTo(a.px, a.py);
            ctx.lineTo(b.px, b.py);
            ctx.stroke();
          }
        }
      }
      for (const s of pts) {
        ctx.globalAlpha = s.big ? 0.55 + 0.45 * Math.sin(time * 1.6 + s.phase) : 1;
        ctx.fillStyle = s.big ? hi : dot;
        ctx.beginPath();
        ctx.arc(s.px, s.py, s.big ? 2.2 : 1.3, 0, 6.2832);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    },
  };
};
