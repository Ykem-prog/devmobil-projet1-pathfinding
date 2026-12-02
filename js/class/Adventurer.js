import Circle from './Circle.js';

/**
 * Personnage du thème donjon. Hérite de Circle :
 * même position et même rayon, mais redéfinit moveTo (orientation, pas de marche)
 * et draw (sprite) — avec la même signature draw(ctx) que Circle.
 *
 * Toutes les mesures du dessin sont des fractions de #size (la taille d'une case),
 * pour que le sprite s'adapte si on change cellSize.
 */
export default class Adventurer extends Circle {
  static STRIDE_PER_PIXEL = 0.25; // vitesse de balancement des jambes
  static WALK_TIMEOUT = 80; // ms sans déplacement avant de repasser à l'arrêt

  #size;
  #facing = 1; // 1 = vers la droite, -1 = vers la gauche
  #walkPhase = 0;
  #lastMoveTime = -Infinity;

  /**
   * @param {object} options mêmes options que Circle, plus :
   * @param {number} options.size taille de référence du sprite (taille d'une case)
   */
  constructor({ size, ...circleOptions }) {
    super(circleOptions);
    this.#size = size;
  }

  /** Redéfinit moveTo pour mettre à jour l'orientation et le pas. */
  moveTo(position) {
    const dx = position.x - this.position.x;
    const dy = position.y - this.position.y;
    if (Math.abs(dx) > 0.01) this.#facing = Math.sign(dx);
    this.#walkPhase += Math.hypot(dx, dy) * Adventurer.STRIDE_PER_PIXEL;
    this.#lastMoveTime = performance.now();
    super.moveTo(position);
  }

  /** Position de la lanterne, utilisée comme source de lumière. */
  getLanternPosition() {
    return {
      x: this.position.x + this.#facing * this.#size * 0.3,
      y: this.position.y - this.#size * 0.05,
    };
  }

  /**
   * Dessin en sprite : les pieds sous le centre de la case,
   * la tête déborde vers le haut (vue de trois quarts).
   */
  draw(ctx) {
    const s = this.#size;
    const isWalking = performance.now() - this.#lastMoveTime < Adventurer.WALK_TIMEOUT;
    const swing = isWalking ? Math.sin(this.#walkPhase) * s * 0.09 : 0;
    const bob = isWalking ? -Math.abs(Math.sin(this.#walkPhase)) * s * 0.05 : 0;

    ctx.save();
    ctx.translate(this.position.x, this.position.y + s * 0.35);
    this.#drawShadow(ctx, s);
    ctx.scale(this.#facing, 1); // le sprite est dessiné vers la droite
    this.#drawLegs(ctx, s, swing);
    ctx.translate(0, bob);
    this.#drawCape(ctx, s, swing);
    this.#drawBody(ctx, s);
    this.#drawLantern(ctx, s, swing);
    this.#drawHead(ctx, s);
    ctx.restore();
  }

  #drawShadow(ctx, s) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.3, s * 0.11, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  #drawLegs(ctx, s, swing) {
    ctx.fillStyle = '#3b2716';
    ctx.fillRect(-s * 0.13 + swing, -s * 0.26, s * 0.1, s * 0.26);
    ctx.fillRect(s * 0.03 - swing, -s * 0.26, s * 0.1, s * 0.26);
  }

  #drawCape(ctx, s, swing) {
    ctx.fillStyle = '#8c2f39';
    ctx.beginPath();
    ctx.moveTo(-s * 0.08, -s * 0.72);
    ctx.quadraticCurveTo(-s * 0.36, -s * 0.45, -s * 0.34 - Math.abs(swing), -s * 0.2);
    ctx.lineTo(s * 0.02, -s * 0.24);
    ctx.closePath();
    ctx.fill();
  }

  #drawBody(ctx, s) {
    ctx.fillStyle = '#3f6e3a';
    ctx.beginPath();
    ctx.roundRect(-s * 0.17, -s * 0.72, s * 0.34, s * 0.5, s * 0.08);
    ctx.fill();
    ctx.fillStyle = '#5a3b22'; // ceinture
    ctx.fillRect(-s * 0.17, -s * 0.42, s * 0.34, s * 0.06);
    ctx.fillStyle = '#d9a441'; // boucle
    ctx.fillRect(-s * 0.03, -s * 0.42, s * 0.06, s * 0.06);
  }

  #drawLantern(ctx, s, swing) {
    const x = s * 0.3;
    const y = -s * 0.38 + swing * 0.3;
    ctx.strokeStyle = '#2b2b2b'; // bras
    ctx.lineWidth = s * 0.05;
    ctx.beginPath();
    ctx.moveTo(s * 0.1, -s * 0.58);
    ctx.lineTo(x, y - s * 0.08);
    ctx.stroke();
    ctx.fillStyle = '#ffd27a';
    ctx.fillRect(x - s * 0.06, y - s * 0.08, s * 0.12, s * 0.16);
    ctx.strokeStyle = '#5c4320';
    ctx.lineWidth = s * 0.03;
    ctx.strokeRect(x - s * 0.06, y - s * 0.08, s * 0.12, s * 0.16);
  }

  #drawHead(ctx, s) {
    const y = -s * 0.9;
    ctx.fillStyle = '#e0b48a';
    ctx.beginPath();
    ctx.arc(0, y, s * 0.19, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6b4a2b'; // capuche, ouverte vers l'avant
    ctx.beginPath();
    ctx.arc(0, y, s * 0.23, Math.PI * 0.35, Math.PI * 1.85);
    ctx.lineTo(s * 0.02, y - s * 0.02);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1d1d1d'; // œil
    ctx.fillRect(s * 0.08, y - s * 0.01, s * 0.05, s * 0.06);
  }
}
