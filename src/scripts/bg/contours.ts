import type { CreateEffect } from '../backdrop';

// Topographic contours: a slowly shifting height field drawn as map lines (marching squares on a 14px grid),
// one level picked out in the signal colour. A field guide's map. Colours: --topo-line, --topo-hi.
const CELL = 14;
const LEVELS = [-1.2, -0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9, 1.2];

export const create: CreateEffect = (canvas) => {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  let w = 0;
  let h = 0;
  let cols = 0;
  let rows = 0;
  let field = new Float32Array(0);
  let line = '';
  let hi = '';
  const height = (x: number, y: number, t: number) =>
    Math.sin(x * 0.006 + t * 0.21) * Math.cos(y * 0.008 - t * 0.17) +
    0.6 * Math.sin((x + y) * 0.004 - t * 0.13) +
    0.35 * Math.sin(x * 0.013 - y * 0.009 + t * 0.29);
  return {
    scale: Math.min(devicePixelRatio || 1, 1.5),
    fps: 20, // slow drift: 20 frames a second looks the same and costs a third less
    resize(width, heightPx, scale) {
      w = width;
      h = heightPx;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      cols = Math.ceil(w / CELL) + 1;
      rows = Math.ceil(h / CELL) + 1;
      field = new Float32Array(cols * rows);
    },
    colors(read) {
      line = read('--topo-line');
      hi = read('--topo-hi');
    },
    frame(time) {
      ctx.clearRect(0, 0, w, h);
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) field[j * cols + i] = height(i * CELL, j * CELL, time);
      ctx.lineWidth = 1;
      LEVELS.forEach((level, n) => {
        ctx.strokeStyle = n === 5 ? hi : line;
        ctx.beginPath();
        for (let j = 0; j < rows - 1; j++) {
          for (let i = 0; i < cols - 1; i++) {
            const a = field[j * cols + i] - level;
            const b = field[j * cols + i + 1] - level;
            const c = field[(j + 1) * cols + i + 1] - level;
            const d = field[(j + 1) * cols + i] - level;
            const x = i * CELL;
            const y = j * CELL;
            const pts: number[] = [];
            if (a > 0 !== b > 0) pts.push(x + (CELL * a) / (a - b), y);
            if (b > 0 !== c > 0) pts.push(x + CELL, y + (CELL * b) / (b - c));
            if (c > 0 !== d > 0) pts.push(x + CELL - (CELL * c) / (c - d), y + CELL);
            if (d > 0 !== a > 0) pts.push(x, y + CELL - (CELL * d) / (d - a));
            for (let k = 0; k + 3 < pts.length; k += 4) {
              ctx.moveTo(pts[k], pts[k + 1]);
              ctx.lineTo(pts[k + 2], pts[k + 3]);
            }
          }
        }
        ctx.stroke();
      });
    },
  };
};
