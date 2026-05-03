import { Layer } from './base.js';
import { lerpColor, hexToRgb } from '../ui/colorpicker.js';

export class MelLayer extends Layer {
  constructor() {
    super('mel');
    this.blendMode = 'lighter';
  }

  draw(ctx, frame, W, H, palette) {
    const BANDS = 64;

    for (let b = 0; b < BANDS; b++) {
      const frac = b / BANDS;
      const melFrac = 1 - Math.pow(1 - frac, 2.5);
      const binIdx = Math.min(Math.floor(melFrac * 512), frame.spectrum.length - 1);
      const amp = frame.spectrum[binIdx];

      let color;
      if (frac < 0.33)       color = lerpColor(palette.bass, palette.mid,    frac / 0.33);
      else if (frac < 0.66)  color = lerpColor(palette.mid,  palette.treble, (frac - 0.33) / 0.33);
      else                   color = palette.treble;

      const { r, g, b: bv } = hexToRgb(color);
      const x = frac * W;
      const spread = (W / BANDS) * (1.8 + amp * 3.0);

      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0,   `rgba(${r},${g},${bv},0)`);
      grad.addColorStop(0.3, `rgba(${r},${g},${bv},${(amp * 0.4).toFixed(3)})`);
      grad.addColorStop(0.5, `rgba(${r},${g},${bv},${(amp * 0.75).toFixed(3)})`);
      grad.addColorStop(0.7, `rgba(${r},${g},${bv},${(amp * 0.4).toFixed(3)})`);
      grad.addColorStop(1,   `rgba(${r},${g},${bv},0)`);

      ctx.fillStyle = grad;
      ctx.fillRect(x - spread / 2, 0, spread, H);
    }

    // Top/bottom vignette
    const top = ctx.createLinearGradient(0, 0, 0, H * 0.2);
    top.addColorStop(0, 'rgba(6,4,14,0.5)');
    top.addColorStop(1, 'rgba(6,4,14,0)');
    ctx.fillStyle = top;
    ctx.fillRect(0, 0, W, H * 0.2);

    const bot = ctx.createLinearGradient(0, H * 0.8, 0, H);
    bot.addColorStop(0, 'rgba(6,4,14,0)');
    bot.addColorStop(1, 'rgba(6,4,14,0.5)');
    ctx.fillStyle = bot;
    ctx.fillRect(0, H * 0.8, W, H * 0.2);
  }
}
