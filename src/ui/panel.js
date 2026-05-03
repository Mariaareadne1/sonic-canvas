import { loadFile, play, pause, isPlaying, getCurrentTime, getDuration, seek, hasFile } from '../audio/context.js';
import { setSmoothing } from '../audio/analyser.js';
import { shiftHue } from './colorpicker.js';

export function initPanel(compositor, layers, palette, canvas) {
  const $ = id => document.getElementById(id);
  const fileInput     = $('file-input');
  const playBtn       = $('play-btn');
  const filenameEl    = $('filename');
  const progressFill  = $('progress-bar-fill');
  const progressBar   = $('progress-bar-container');
  const timeDisplay   = $('time-display');
  const colorBass     = $('color-bass');
  const colorMid      = $('color-mid');
  const colorTreble   = $('color-treble');

  // ── SONG ──────────────────────────────────────────────
  fileInput.addEventListener('change', async e => {
    const file = e.target.files[0];
    if (!file) return;
    filenameEl.textContent = file.name;
    await loadFile(file);
    play();
    setPlayingUI(true);
  });

  playBtn.addEventListener('click', () => {
    if (!hasFile()) return;
    if (isPlaying()) { pause(); setPlayingUI(false); }
    else             { play();  setPlayingUI(true);  }
  });

  progressBar.addEventListener('click', e => {
    const rect = progressBar.getBoundingClientRect();
    seek(Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)));
  });

  function setPlayingUI(active) {
    playBtn.textContent = active ? '⏸ pause' : '▶ play';
    playBtn.classList.toggle('active', active);
  }

  // ── PALETTE ───────────────────────────────────────────
  colorBass.value   = palette.bass;
  colorMid.value    = palette.mid;
  colorTreble.value = palette.treble;

  colorBass.addEventListener('input',   () => { palette.bass   = colorBass.value; });
  colorMid.addEventListener('input',    () => { palette.mid    = colorMid.value; });
  colorTreble.addEventListener('input', () => { palette.treble = colorTreble.value; });

  const beatHueSlider = $('beat-hue-shift');
  const beatHueVal    = $('beat-hue-value');
  beatHueSlider.addEventListener('input', () => {
    palette.beatHueShift = parseInt(beatHueSlider.value);
    beatHueVal.textContent = beatHueSlider.value;
  });

  // ── LAYERS ────────────────────────────────────────────
  const layerMap = Object.fromEntries(layers.map(l => [l.name, l]));

  document.querySelectorAll('.layer-row').forEach(row => {
    const layer = layerMap[row.dataset.layer];
    if (!layer) return;

    const pill    = row.querySelector('.toggle-pill');
    const opSlide = row.querySelector('.opacity-slider');
    const dSlide  = row.querySelector('.dist-slider');

    // Sync slider initial positions to layer defaults
    opSlide.value = Math.round(layer.opacity * 100);
    dSlide.value  = Math.round(layer.distortion * 100);

    pill.addEventListener('click', () => {
      layer.enabled = !layer.enabled;
      pill.classList.toggle('active', layer.enabled);
      pill.textContent = layer.enabled ? 'on' : 'off';
    });
    opSlide.addEventListener('input', () => { layer.opacity    = parseInt(opSlide.value) / 100; });
    dSlide.addEventListener('input',  () => { layer.distortion = parseInt(dSlide.value)  / 100; });
  });

  // ── GLOBAL ────────────────────────────────────────────
  function bindSlider(id, valId, min, max, initial, onChange) {
    const sl  = $(id);
    const val = $(valId);
    sl.value = initial;
    val.textContent = initial;
    sl.addEventListener('input', () => { val.textContent = sl.value; onChange(parseInt(sl.value)); });
  }

  bindSlider('global-distortion', 'global-distortion-value', 0, 100, 20,
    v => { compositor.globalDistortion = v / 100; });
  bindSlider('global-smoothing', 'global-smoothing-value', 0, 100, 88,
    v => { setSmoothing(v / 100); });
  bindSlider('global-intensity', 'global-intensity-value', 0, 100, 60,
    v => { compositor.globalIntensity = v / 100; });

  // ── CAPTURES ──────────────────────────────────────────
  const capturesGrid = $('captures-grid');
  const slots = [];
  for (let i = 0; i < 8; i++) {
    const slot = document.createElement('div');
    slot.className = 'capture-slot';
    slot.textContent = '+';
    capturesGrid.appendChild(slot);
    slots.push(slot);
  }
  let slotIdx = 0;

  function doCapture() {
    const dataURL = canvas.toDataURL('image/png');

    // Update thumbnail slot
    const slot = slots[slotIdx % 8];
    slot.textContent = '';
    slot.innerHTML = '';
    const thumb = new Image();
    thumb.src = dataURL;
    slot.appendChild(thumb);
    slot.classList.add('filled');
    const captured = dataURL;
    slot.onclick = () => window.open(captured, '_blank');
    slotIdx++;

    // Add to compositor frozen frames (wait for load)
    const img = new Image();
    img.onload = () => compositor.addFrozenFrame(img);
    img.src = dataURL;
  }

  $('capture-btn').addEventListener('click', doCapture);

  // ── EXPORT ────────────────────────────────────────────
  $('export-png-btn').addEventListener('click', () => {
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `sonic-canvas-${Date.now()}.png`;
    a.click();
  });

  // ── PER-FRAME UPDATES ─────────────────────────────────
  let lastBeatCount = 0;

  function onFrame(frame) {
    // Progress bar & time
    if (hasFile()) {
      const cur = getCurrentTime();
      const dur = getDuration();
      if (dur > 0) {
        progressFill.style.width = `${(cur / dur) * 100}%`;
        const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
        timeDisplay.textContent = `${fmt(cur)} / ${fmt(dur)}`;
      }
      // Sync play button if audio ended
      if (!isPlaying() && playBtn.classList.contains('active')) setPlayingUI(false);
    }

    // Beat hue shift
    if (frame.isBeat && frame.beatCount !== lastBeatCount) {
      lastBeatCount = frame.beatCount;
      const shift = palette.beatHueShift || 0;
      if (shift > 0) {
        palette.bass   = shiftHue(palette.bass,   shift);
        palette.mid    = shiftHue(palette.mid,    shift);
        palette.treble = shiftHue(palette.treble, shift);
        colorBass.value   = palette.bass;
        colorMid.value    = palette.mid;
        colorTreble.value = palette.treble;
      }
    }
  }

  return { onFrame, doCapture };
}
