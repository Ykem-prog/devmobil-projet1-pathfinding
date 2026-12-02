/**
 * Fait suivre au cercle le flot calculé par le stage,
 * case par case, avec une tween et lerp pour chaque segment.
 */
export default class PathFollower {
  #circle;
  #cell;
  #stage;
  #layout;
  #tweens;
  #speed;
  #onArrive;
  #isMoving = false;

  /**
   * @param {object} options
   * @param {import('./Circle.js').default} options.circle
   * @param {{ row: number, col: number }} options.cell cellule de départ
   * @param {import('./AutomatonWithPathfinding.js').default} options.stage
   * @param {import('./GridLayout.js').default} options.layout
   * @param {import('./Tweens.js').default} options.tweens
   * @param {number} options.speed vitesse en pixels par milliseconde
   * @param {(cell: {row, col}) => void} [options.onArrive] appelé à la fin d'un trajet
   */
  constructor({ circle, cell, stage, layout, tweens, speed, onArrive = () => {} }) {
    this.#circle = circle;
    this.#cell = cell;
    this.#stage = stage;
    this.#layout = layout;
    this.#tweens = tweens;
    this.#speed = speed;
    this.#onArrive = onArrive;
  }

  get circle() {
    return this.#circle;
  }

  /** Copie de la cellule actuelle : on ne peut pas la modifier de l'extérieur. */
  get cell() {
    return { ...this.#cell };
  }

  get isMoving() {
    return this.#isMoving;
  }

  /** Lance le trajet en suivant la flowMap actuelle du stage. */
  start() {
    if (this.#isMoving) return;
    this.#moveToNextCell();
  }

  /** Anime un segment, puis enchaîne sur le suivant dans onComplete. */
  #moveToNextCell() {
    const next = this.#stage.getNextCell(this.#cell);
    if (next === false) {
      if (this.#isMoving) {
        this.#isMoving = false;
        this.#onArrive(this.cell);
      }
      return;
    }

    this.#isMoving = true;
    const start = this.#circle.position.clone();
    const end = this.#layout.cellToPosition(next);
    const distance = Math.hypot(end.x - start.x, end.y - start.y);

    this.#tweens.create({
      from: 0,
      to: 1,
      dur: distance / this.#speed, // une diagonale dure plus longtemps
      ease: 'linear',
      animate: progress => {
        this.#circle.moveTo(start.clone().lerp(end, progress));
      },
      onComplete: () => {
        this.#cell = next;
        this.#moveToNextCell();
      },
    });
  }
}
