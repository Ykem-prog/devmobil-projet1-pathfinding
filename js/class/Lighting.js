/**
 * Obscurité avec des zones éclairées.
 * Un canvas hors écran est rempli de noir semi-transparent, puis chaque
 * lumière y « perce un trou » (destination-out). On le pose ensuite sur la scène
 * et on ajoute une lueur chaude (lighter).
 */
export default class Lighting {
  #darkness;
  #canvas = document.createElement('canvas');
  #ctx = this.#canvas.getContext('2d');

  constructor(darkness) {
    this.#darkness = darkness;
  }

  /**
   * @param {CanvasRenderingContext2D} ctx contexte de la scène
   * @param {{ x: number, y: number, radius: number }[]} lights
   */
  draw(ctx, lights) {
    this.#fitTo(ctx.canvas);
    this.#drawDarkness(lights);
    ctx.drawImage(this.#canvas, 0, 0);
    this.#drawGlow(ctx, lights);
  }

  #fitTo(target) {
    if (this.#canvas.width !== target.width) this.#canvas.width = target.width;
    if (this.#canvas.height !== target.height) this.#canvas.height = target.height;
  }

  #drawDarkness(lights) {
    const ctx = this.#ctx;
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, this.#canvas.width, this.#canvas.height);
    ctx.fillStyle = `rgba(8, 6, 16, ${this.#darkness})`;
    ctx.fillRect(0, 0, this.#canvas.width, this.#canvas.height);

    ctx.globalCompositeOperation = 'destination-out';
    lights.forEach(light => {
      ctx.fillStyle = this.#radialGradient(ctx, light, 'rgba(0, 0, 0, 1)', 'rgba(0, 0, 0, 0)');
      this.#fillCircle(ctx, light);
    });
  }

  #drawGlow(ctx, lights) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    lights.forEach(light => {
      ctx.fillStyle = this.#radialGradient(ctx, light, 'rgba(255, 150, 60, 0.16)', 'rgba(255, 150, 60, 0)');
      this.#fillCircle(ctx, light);
    });
    ctx.restore();
  }

  #radialGradient(ctx, { x, y, radius }, inner, outer) {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, inner);
    gradient.addColorStop(1, outer);
    return gradient;
  }

  #fillCircle(ctx, { x, y, radius }) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
}
