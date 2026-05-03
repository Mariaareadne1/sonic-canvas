import { CymaticsLayer }  from './algorithms/cymatics.js';
import { MelLayer }       from './algorithms/mel.js';
import { LissajousLayer } from './algorithms/lissajous.js';
import { MandalaLayer }   from './algorithms/mandala.js';
import { Compositor }     from './engine/compositor.js';
import { Loop }           from './engine/loop.js';
import { initPanel }      from './ui/panel.js';

const palette = {
  bass:         '#3ca7dd',  // hsl(200, 70%, 55%)
  mid:          '#9957db',  // hsl(270, 65%, 60%)
  treble:       '#e28c36',  // hsl(30,  75%, 55%)
  beatHueShift: 20,
};

const canvas = document.getElementById('canvas');

function resizeCanvas() {
  const size = Math.min(window.innerWidth - 240, window.innerHeight);
  canvas.width  = size;
  canvas.height = size;
  canvas.style.width  = size + 'px';
  canvas.style.height = size + 'px';
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

const compositor = new Compositor(canvas);

// Draw order: mel (bottom) → cymatics → lissajous → mandala (top)
const melLayer       = new MelLayer();       melLayer.opacity = 0.85;
const cymaticsLayer  = new CymaticsLayer();  cymaticsLayer.opacity  = 0.55;
const lissajousLayer = new LissajousLayer(); lissajousLayer.opacity = 0.55;
const mandalaLayer   = new MandalaLayer();   mandalaLayer.opacity   = 0.85;

compositor.addLayer(melLayer);
compositor.addLayer(cymaticsLayer);
compositor.addLayer(lissajousLayer);
compositor.addLayer(mandalaLayer);

// Panel receives layers in UI display order
const layers = [cymaticsLayer, melLayer, lissajousLayer, mandalaLayer];

const { onFrame, doCapture } = initPanel(compositor, layers, palette, canvas);
const loop = new Loop(compositor, palette, onFrame);
loop.start();

document.addEventListener('keydown', e => {
  if (e.code === 'Space') {
    e.preventDefault();
    doCapture();
  }
});
