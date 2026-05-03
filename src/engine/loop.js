import { getAudioFrame } from '../audio/analyser.js';

export class Loop {
  constructor(compositor, paletteRef, onFrame) {
    this.compositor = compositor;
    this.paletteRef = paletteRef;
    this.onFrame = onFrame;
    this._rafId = null;
    this._running = false;
  }

  start() {
    this._running = true;
    this._tick();
  }

  stop() {
    this._running = false;
    if (this._rafId) cancelAnimationFrame(this._rafId);
  }

  _tick() {
    if (!this._running) return;
    const frame = getAudioFrame();
    this.compositor.render(frame, this.paletteRef);
    if (this.onFrame) this.onFrame(frame);
    this._rafId = requestAnimationFrame(() => this._tick());
  }
}
