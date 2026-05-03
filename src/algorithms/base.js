export class Layer {
  constructor(name) {
    this.name = name;
    this.opacity = 1.0;
    this.enabled = true;
    this.blendMode = 'lighter';
    this.distortion = 0.0;
  }

  // override in subclass: draw(ctx, frame, W, H, palette, distortion)
  draw() {}
}
