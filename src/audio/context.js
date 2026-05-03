let audioCtx = null;
let sourceNode = null;
let analyserNode = null;
let audioBuffer = null;
let startTime = 0;
let pauseOffset = 0;
let playing = false;

function ensureContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    analyserNode = audioCtx.createAnalyser();
    analyserNode.fftSize = 2048;
    analyserNode.smoothingTimeConstant = 0.88;
    analyserNode.connect(audioCtx.destination);
  }
  return audioCtx;
}

export function getAnalyserNode() {
  return analyserNode;
}

export async function loadFile(file) {
  ensureContext();
  const arrayBuffer = await file.arrayBuffer();
  audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);
  pauseOffset = 0;
  playing = false;
}

function createSource() {
  if (sourceNode) {
    try { sourceNode.stop(); } catch (_) {}
    sourceNode.disconnect();
  }
  sourceNode = audioCtx.createBufferSource();
  sourceNode.buffer = audioBuffer;
  sourceNode.connect(analyserNode);
  sourceNode.onended = () => {
    if (playing) { playing = false; pauseOffset = 0; }
  };
}

export function play() {
  if (!audioBuffer) return;
  ensureContext();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  createSource();
  startTime = audioCtx.currentTime - pauseOffset;
  sourceNode.start(0, pauseOffset);
  playing = true;
}

export function pause() {
  if (!playing) return;
  pauseOffset = audioCtx.currentTime - startTime;
  try { sourceNode.stop(); } catch (_) {}
  playing = false;
}

export function isPlaying() { return playing; }

export function getCurrentTime() {
  if (!audioBuffer) return 0;
  if (playing) return Math.min(audioCtx.currentTime - startTime, audioBuffer.duration);
  return pauseOffset;
}

export function getDuration() {
  return audioBuffer ? audioBuffer.duration : 0;
}

export function seek(ratio) {
  if (!audioBuffer) return;
  const wasPlaying = playing;
  if (playing) { try { sourceNode.stop(); } catch (_) {} playing = false; }
  pauseOffset = ratio * audioBuffer.duration;
  if (wasPlaying) play();
}

export function hasFile() { return audioBuffer !== null; }
