import { getAnalyserNode } from './context.js';
import { BeatDetector } from './beat.js';

const beatDetector = new BeatDetector();
const _silence = {
  spectrum: new Float32Array(1024),
  waveform: new Float32Array(2048),
  bass: 0, mid: 0, treble: 0, rms: 0,
  isBeat: false, beatCount: 0,
};

export function getAudioFrame() {
  const analyser = getAnalyserNode();
  if (!analyser) return _silence;

  const freqData = new Float32Array(analyser.frequencyBinCount); // 1024
  const timeData = new Float32Array(analyser.fftSize);           // 2048
  analyser.getFloatFrequencyData(freqData);
  analyser.getFloatTimeDomainData(timeData);

  const spectrum = new Float32Array(freqData.length);
  for (let i = 0; i < freqData.length; i++) {
    spectrum[i] = Math.max(0, (freqData[i] + 100) / 100);
  }

  let bassSum = 0, midSum = 0, trebleSum = 0, rmsSum = 0;
  for (let i = 0; i < 9; i++)   bassSum   += spectrum[i];
  for (let i = 9; i < 80; i++)  midSum    += spectrum[i];
  for (let i = 80; i < 300; i++) trebleSum += spectrum[i];
  for (let i = 0; i < timeData.length; i++) rmsSum += timeData[i] * timeData[i];

  const bass   = bassSum / 9;
  const mid    = midSum / 71;
  const treble = trebleSum / 220;
  const rms    = Math.sqrt(rmsSum / timeData.length);

  const { isBeat, beatCount } = beatDetector.update(rms);

  return { spectrum, waveform: timeData, bass, mid, treble, rms, isBeat, beatCount };
}

export function setSmoothing(value) {
  const analyser = getAnalyserNode();
  if (analyser) analyser.smoothingTimeConstant = value;
}
