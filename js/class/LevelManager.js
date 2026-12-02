import { isSameCell } from '../utils/cells.js';

/**
 * Personnalisation : gère les niveaux (terrain, départ, sortie, numéro)
 * et le fondu au noir entre deux niveaux, réalisé avec deux tweens.
 */
export default class LevelManager {
  static FADE_DURATION = 400; // ms, pour chaque moitié du fondu

  #generator;
  #tweens;
  #rows;
  #cols;
  #level = 1;
  #stage;
  #startCell;
  #exitCell;
  #fade = 0;
  #isTransitioning = false;

  /**
   * @param {import('./TerrainGenerator.js').default} generator
   * @param {import('./Tweens.js').default} tweens
   * @param {number} rows
   * @param {number} cols
   */
  constructor(generator, tweens, rows, cols) {
    this.#generator = generator;
    this.#tweens = tweens;
    this.#rows = rows;
    this.#cols = cols;
    this.#generate();
  }

  get level() {
    return this.#level;
  }

  get stage() {
    return this.#stage;
  }

  get startCell() {
    return { ...this.#startCell };
  }

  get exitCell() {
    return { ...this.#exitCell };
  }

  /** Opacité du fondu : 0 = transparent, 1 = noir complet. */
  get fade() {
    return this.#fade;
  }

  get isTransitioning() {
    return this.#isTransitioning;
  }

  isExit(cell) {
    return isSameCell(cell, this.#exitCell);
  }

  /** Nouveau terrain pour le même niveau (bouton « Nouveau terrain »). */
  regenerate() {
    this.#generate();
  }

  /**
   * Fondu au noir, niveau suivant, puis retour à la lumière.
   * @param {() => void} onLevelReady appelé quand le nouveau niveau existe, écran noir
   */
  goToNext(onLevelReady) {
    this.#isTransitioning = true;
    this.#fadeTo(1, () => {
      this.#level++;
      this.#generate();
      onLevelReady();
      this.#fadeTo(0, () => {
        this.#isTransitioning = false;
      });
    });
  }

  #generate() {
    const { stage, startCell, exitCell } = this.#generator.generateLevel(this.#rows, this.#cols);
    this.#stage = stage;
    this.#startCell = startCell;
    this.#exitCell = exitCell;
  }

  #fadeTo(target, onComplete) {
    this.#tweens.create({
      from: this.#fade,
      to: target,
      dur: LevelManager.FADE_DURATION,
      ease: 'linear',
      animate: value => {
        this.#fade = value;
      },
      onComplete,
    });
  }
}
