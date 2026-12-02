import Vector2D from './Vector2D.js';

/**
 * Cercle du premier TP : position, rayon, couleur et vélocité,
 * plus l'opacité ajoutée au TP Interpolation.
 *
 * Dans ce projet, seules les tweens déplacent le cercle (via moveTo).
 * La méthode update du TP1 est conservée mais n'est jamais appelée,
 * pour ne pas appliquer un second mouvement (et la vélocité vaut 0 par défaut).
 */
export default class Circle {
  #position;
  #radius;
  #color;
  #opacity;
  #velocity;

  /**
   * @param {object} options
   * @param {Vector2D} options.position centre du cercle
   * @param {number} options.radius rayon en pixels
   * @param {string} options.color
   * @param {number} [options.opacity] de 0 (transparent) à 1 (opaque)
   * @param {Vector2D} [options.velocity] en pixels par milliseconde
   */
  constructor({ position, radius, color, opacity = 1, velocity = new Vector2D() }) {
    if (!Vector2D.isVector2D(position)) throw new TypeError('Position must be a Vector2D instance');
    if (!Vector2D.isVector2D(velocity)) throw new TypeError('Velocity must be a Vector2D instance');

    this.#position = position;
    this.#radius = radius;
    this.#color = color;
    this.#opacity = opacity;
    this.#velocity = velocity;
  }

  get position() {
    return this.#position;
  }

  get radius() {
    return this.#radius;
  }

  get color() {
    return this.#color;
  }

  get velocity() {
    return this.#velocity;
  }

  /** Place le cercle à une nouvelle position (appelé par l'animation du trajet). */
  moveTo(position) {
    if (!Vector2D.isVector2D(position)) throw new TypeError('Position must be a Vector2D instance');
    this.#position = position;
  }

  /**
   * TP1 : déplacement selon la vélocité pendant dt millisecondes.
   * clone() évite de modifier la vélocité elle-même. Non utilisé dans ce projet.
   */
  update(dt) {
    this.#position.add(this.#velocity.clone().multiply(dt));
  }

  /** TP1 : négatif si ce cercle est plus petit que other, 0 si égal, positif s'il est plus grand. */
  compareRadius(other) {
    return this.#radius - other.radius;
  }

  draw(ctx) {
    ctx.beginPath();
    ctx.arc(this.#position.x, this.#position.y, this.#radius, 0, Math.PI * 2);
    ctx.fillStyle = this.#color;
    ctx.globalAlpha = this.#opacity;
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}
