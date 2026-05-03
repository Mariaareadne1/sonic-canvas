import { hexToRgb } from '../ui/colorpicker.js';

export class Compositor {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.layers = [];
    this.globalDistortion = 0.2;
    this.globalIntensity = 0.6;
    this.frozenFrames = [];
    this._time = 0;
  }

  addLayer(layer) { this.layers.push(layer); }

  addFrozenFrame(img) {
    if (this.frozenFrames.length >= 8) this.frozenFrames.shift();
    this.frozenFrames.push(img);
  }

  render(frame, palette) {
    const { ctx, canvas } = this;
    const W = canvas.width, H = canvas.height;
    this._time += 0.016;
    const t = this._time;

    // Hard clear
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#08080f';
    ctx.fillRect(0, 0, W, H);

    // Breathing background glow driven by bass
    const { r: br, g: bg, b: bb } = hexToRgb(palette.bass);
    const bgGrad = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.min(W, H) * 0.6);
    bgGrad.addColorStop(0, `rgba(${br},${bg},${bb},${(frame.rms * 0.07).toFixed(3)})`);
    bgGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    for (const layer of this.layers) {
      if (!layer.enabled) continue;

      ctx.save();

      const d = layer.distortion * this.globalDistortion;
      if (d > 0) {
        const boost = frame.isBeat ? 1.0 + d * 0.8 : 1.0;
        ctx.transform(
          1 + Math.sin(t * 0.7) * d * 0.06,
          Math.sin(t * 0.5) * d * 0.04,
          Math.cos(t * 0.6) * d * 0.04,
          1 + Math.cos(t * 0.8) * d * 0.06,
          Math.sin(t * 1.1) * d * 8 * boost,
          Math.cos(t * 0.9) * d * 8 * boost
        );
      }

      ctx.globalAlpha = Math.min(1, layer.opacity * this.globalIntensity);
      ctx.globalCompositeOperation = layer.blendMode;
      layer.draw(ctx, frame, W, H, palette, layer.distortion);

      ctx.restore();
    }

    // Frozen captures composited on top
    if (this.frozenFrames.length > 0) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.22;
      for (const img of this.frozenFrames) {
        if (img.complete) ctx.drawImage(img, 0, 0, W, H);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }
  }
}
