import { Layer } from './base.js';
import { lerp3Color, hexToRgb } from '../ui/colorpicker.js';

export class LissajousLayer extends Layer {
  constructor() {
    super('lissajous');
    this.blendMode = 'lighter';
  }

  draw(ctx, frame, W, H, palette) {
    const cx = W / 2, cy = H / 2;
    const a = 1 + Math.round(frame.bass * 4);    // 1-5
    const b = 2 + Math.round(frame.treble * 3);  // 2-5
    const N_LINES = 12;
    const STEPS = 600;
    const TAU_B = Math.PI * 2 * b;

    for (let l = 0; l < N_LINES; l++) {
      const delta = (l / N_LINES) * Math.PI * 2;
      const color = lerp3Color(palette.bass, palette.mid, palette.treble, l / N_LINES);
      const { r, g, b: bv } = hexToRgb(color);
      const alpha = (0.018 + frame.rms * 0.012).toFixed(4);

      ctx.beginPath();
      for (let s = 0; s <= STEPS; s++) {
        const t = (s / STEPS) * TAU_B;
        const x = cx + W * 0.43 * Math.sin(a * t + delta) * (0.85 + frame.bass * 0.15);
        const y = cy + H * 0.43 * Math.sin(b * t)         * (0.85 + frame.treble * 0.15);
        s === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }

      ctx.strokeStyle = `rgba(${r},${g},${bv},${alpha})`;
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }
  }
}
