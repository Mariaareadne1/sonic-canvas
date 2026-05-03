import { Layer } from './base.js';
import { lerpColor, hexToRgb } from '../ui/colorpicker.js';

export class CymaticsLayer extends Layer {
  constructor() {
    super('cymatics');
    this.blendMode = 'lighter';
  }

  draw(ctx, frame, W, H, palette) {
    const cx = W / 2, cy = H / 2;
    const m = 2 + Math.round(frame.bass * 3);   // 2-5
    const n = 3 + Math.round(frame.treble * 3); // 3-6
    const step = 2;
    const invW = 1 / (W * 0.48), invH = 1 / (H * 0.48);
    const nodeThr = 0.04 + frame.treble * 0.03;
    const nearThr = 0.14 + frame.bass * 0.08;
    const dotSize = 1.5 + frame.bass * 1.5;

    // Precompute per-column and per-row cosines to avoid redundant trig
    const cols = Math.ceil(W / step);
    const rows = Math.ceil(H / step);
    const cosMx = new Float32Array(cols);
    const cosNx = new Float32Array(cols);
    const cosMy = new Float32Array(rows);
    const cosNy = new Float32Array(rows);
    for (let c = 0; c < cols; c++) {
      const x = (c * step - cx) * invW;
      cosMx[c] = Math.cos(m * Math.PI * x);
      cosNx[c] = Math.cos(n * Math.PI * x);
    }
    for (let r = 0; r < rows; r++) {
      const y = (r * step - cy) * invH;
      cosMy[r] = Math.cos(m * Math.PI * y);
      cosNy[r] = Math.cos(n * Math.PI * y);
    }

    const bassRgb = hexToRgb(palette.bass);
    const midRgb  = hexToRgb(palette.mid);

    for (let c = 0; c < cols; c++) {
      const px = c * step;
      const t = Math.abs((px - cx) * invW);
      const lerpT = Math.min(t, 1);
      const nr = Math.round(bassRgb.r + (midRgb.r - bassRgb.r) * lerpT);
      const ng = Math.round(bassRgb.g + (midRgb.g - bassRgb.g) * lerpT);
      const nb = Math.round(bassRgb.b + (midRgb.b - bassRgb.b) * lerpT);

      for (let r = 0; r < rows; r++) {
        const py = r * step;
        const z = cosMx[c] * cosNy[r] - cosNx[c] * cosMy[r];
        const absZ = Math.abs(z);

        if (absZ < nodeThr) {
          const alpha = 0.55 + Math.random() * 0.35;
          ctx.fillStyle = `rgba(${nr},${ng},${nb},${alpha.toFixed(2)})`;
          ctx.fillRect(px, py, dotSize, dotSize);
        } else if (absZ < nearThr) {
          const alpha = ((nearThr - absZ) / nearThr * 0.18).toFixed(3);
          ctx.fillStyle = `rgba(${Math.round(midRgb.r * 0.6)},${Math.round(midRgb.g * 0.6)},${Math.round(midRgb.b * 0.6)},${alpha})`;
          ctx.fillRect(px, py, 2, 2);
        }
      }
    }

    // Bass energy radial glow at center
    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.min(W, H) * 0.52);
    glow.addColorStop(0, `rgba(${bassRgb.r},${bassRgb.g},${bassRgb.b},${(frame.rms * 0.12).toFixed(3)})`);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);
  }
}
