# SonicCanvas

A browser-based music visualizer that turns an uploaded MP3 into layered generative art — built to produce images worth painting.

## Run it

```
npx serve .
# or
python -m http.server 8000
```

Open `http://localhost:3000` (serve) or `http://localhost:8000` (python), upload an MP3, press play.

> ES modules require a local server — double-clicking `index.html` won't work.

## Layers

- **Cymatics** — Chladni nodal particle field, sand accumulates on nodal lines driven by bass/treble frequency ratios
- **Mel bands** — 64 perceptual frequency bands smeared as vertical color columns
- **Lissajous** — 12 overlapping orbital trace passes; additive blending builds dense, charcoal-like density clouds
- **Mandala** — 8-fold polar symmetry driven by the full spectrum, with inner detail ring at 2× symmetry

## Controls

| Control | Effect |
|---------|--------|
| Toggle pill | Enable/disable a layer |
| Opacity slider | Layer blend strength |
| d slider | Per-layer geometry warp |
| bass / mid / treble color | Frequency-mapped palette |
| beat hue shift | Palette hue rotation per beat (0–60°) |
| distortion | Global warp multiplier |
| smoothing | FFT time-smoothing (high = fluid) |
| intensity | Global alpha scale |
| ⬤ capture / spacebar | Freeze current frame → thumbnail slot |
| Thumbnail click | Open full-res PNG in new tab |
| export PNG | Download canvas as PNG |

Captured frames composite additively on top of the live canvas — stack several for a layered long-exposure effect.

## File structure

```
sonic-canvas/
  index.html
  style.css
  src/
    audio/
      context.js     AudioContext, MP3 loader, transport
      analyser.js    FFT → spectrum/waveform/bass/mid/treble/rms
      beat.js        60-frame rolling RMS beat detector
    algorithms/
      base.js        Layer base class
      cymatics.js    Chladni nodal particle field
      mel.js         Mel-scale frequency color bands
      lissajous.js   Orbital trace density cloud
      mandala.js     Polar symmetry mandala
    engine/
      compositor.js  Per-layer blend + distortion + frozen frames
      loop.js        requestAnimationFrame main loop
    ui/
      panel.js       All panel wiring
      colorpicker.js Hex/HSL/lerp color utilities
    main.js
```

## Screenshots

[add after generating]
