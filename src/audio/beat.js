export class BeatDetector {
  constructor() {
    this._history = new Float32Array(60);
    this._historyIdx = 0;
    this._lastBeatTime = 0;
    this._beatCount = 0;
  }

  update(rms) {
    const now = performance.now();
    this._history[this._historyIdx % 60] = rms;
    this._historyIdx++;

    const len = Math.min(this._historyIdx, 60);
    let sum = 0;
    for (let i = 0; i < len; i++) sum += this._history[i];
    const avg = sum / len;

    const isBeat = (
      rms > avg * 1.45 &&
      now - this._lastBeatTime > 280 &&
      rms > 0.05
    );

    if (isBeat) {
      this._lastBeatTime = now;
      this._beatCount++;
    }

    return { isBeat, beatCount: this._beatCount };
  }
}
