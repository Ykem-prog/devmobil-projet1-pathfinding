/**
 * Torche fixée sur la face d'un mur. Sa flamme et sa lumière vacillent
 * selon le temps ; seed décale le vacillement d'une torche à l'autre.
 */
export default class Torch {
  #row;
  #col;
  #seed = Math.random() * 100;

  constructor(row, col) {
    this.#row = row;
    this.#col = col;
  }

  get row() {
    return this.#row;
  }

  get col() {
    return this.#col;
  }

  /** Facteur entre ~0.88 et ~1.12 qui varie dans le temps. */
  flicker(time) {
    return 1 + 0.08 * Math.sin(time * 0.013 + this.#seed) + 0.04 * Math.sin(time * 0.031 + this.#seed * 2);
  }

  /** Point d'ancrage de la torche, sur la face du mur. */
  getAnchor(s) {
    return { x: (this.#col + 0.5) * s, y: this.#row * s + s * 0.7 };
  }

  getLight(s, time) {
    const { x, y } = this.getAnchor(s);
    return { x, y: y - s * 0.3, radius: s * 3.2 * this.flicker(time) };
  }

  draw(ctx, s, time) {
    const { x, y } = this.getAnchor(s);
    const f = this.flicker(time);

    ctx.fillStyle = '#4a3420'; // manche
    ctx.fillRect(x - s * 0.05, y - s * 0.15, s * 0.1, s * 0.3);

    ctx.fillStyle = '#ff8c2a'; // flamme extérieure
    ctx.beginPath();
    ctx.ellipse(x, y - s * 0.3, s * 0.12 * f, s * 0.2 * f, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffe08a'; // cœur de la flamme
    ctx.beginPath();
    ctx.ellipse(x, y - s * 0.26, s * 0.06 * f, s * 0.11 * f, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}
