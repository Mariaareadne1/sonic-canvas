import { Layer } from './base.js';
import { lerp3Color, hexToRgb } from '../ui/colorpicker.js';

export class MandalaLayer extends Layer {
  constructor() {
    super('mandala');
    this.blendMode = 'lighter';
  }

  draw(ctx, frame, W, H, palette) {
    const cx = W / 2, cy = H / 2;
    const maxR = Math.min(W, H) * 0.46;
    const baseR = maxR * (0.15 + frame.bass * 0.10);
    const N = 256;
    const SYMMETRY = 8;
    const specScale = maxR * (0.5 + frame.bass * 0.25);

    // Main mandala — 8-fold symmetry, 2 mirror passes each
    for (let s = 0; s < SYMMETRY; s++) {
      const rotation = (s / SYMMETRY) * Math.PI * 2;
      const color = lerp3Color(palette.bass, palette.mid, palette.treble, s / SYMMETRY);
      const { r, g, b } = hexToRgb(color);

      for (const mirror of [1, -1]) {
        ctx.beginPath();
        for (let i = 0; i <= N; i++) {
          const theta = mirror * (i / N) * Math.PI - Math.PI / 2 + rotation;
          const rad = baseR + frame.spectrum[i] * specScale;
          const x = cx + rad * Math.cos(theta);
          const y = cy + rad * Math.sin(theta);
          i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        const alpha = mirror === 1
          ? (0.5 + frame.rms * 0.3).toFixed(3)
          : (0.2 + frame.rms * 0.1).toFixed(3);
        ctx.strokeStyle = `rgba(${r},${g},${b},${alpha})`;
        ctx.lineWidth = mirror === 1 ? 1.3 : 0.6;
        ctx.stroke();
      }
    }

    // Inner detail ring — double symmetry, low alpha, treble color
    const INNER_SYM = SYMMETRY * 2;
    const trebleRgb = hexToRgb(palette.treble);
    for (let s = 0; s < INNER_SYM; s++) {
      const rotation = (s / INNER_SYM) * Math.PI * 2;
      ctx.beginPath();
      for (let i = 0; i <= N; i++) {
        const theta = (i / N) * Math.PI - Math.PI / 2 + rotation;
        const rad = (baseR + frame.spectrum[i] * maxR * 0.5) * 0.35;
        const x = cx + rad * Math.cos(theta);
        const y = cy + rad * Math.sin(theta);
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.strokeStyle = `rgba(${trebleRgb.r},${trebleRgb.g},${trebleRgb.b},0.15)`;
      ctx.lineWidth = 0.4;
      ctx.stroke();
    }

    // Center dot
    const midRgb = hexToRgb(palette.mid);
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${midRgb.r},${midRgb.g},${midRgb.b},0.5)`;
    ctx.fill();
  }
}
