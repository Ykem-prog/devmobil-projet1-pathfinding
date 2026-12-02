import { moduloEuclidian } from '../lib/math.js';

/**
 * Automate cellulaire « life-like » (TP automates).
 * Matrice 2D d'entiers : vivant = 1, mort = 0.
 * Règles Birth/Survival stockées dans deux Set, voisinage de Moore sur un tore plat.
 */
export default class Automaton {
  /** Les huit décalages du voisinage de Moore. */
  static MOORE_OFFSETS = [
    { dRow: -1, dCol: -1 }, { dRow: -1, dCol: 0 }, { dRow: -1, dCol: 1 },
    { dRow: 0, dCol: -1 },                         { dRow: 0, dCol: 1 },
    { dRow: 1, dCol: -1 },  { dRow: 1, dCol: 0 },  { dRow: 1, dCol: 1 },
  ];

  /**
   * Transforme une règle du type "B678/S345678" en deux Set.
   * @param {string} rule
   * @returns {{ birth: Set<number>, survival: Set<number> }}
   */
  static parseRule(rule) {
    const [birthPart, survivalPart] = rule.toUpperCase().split('/');
    const toSet = part => new Set(part.slice(1).split('').map(Number));
    return { birth: toSet(birthPart), survival: toSet(survivalPart) };
  }

  #rows;
  #cols;
  #cellSize;
  #aliveColor;
  #deadColor;
  #birth;
  #survival;
  #cells;

  /**
   * @param {number} width nombre de colonnes
   * @param {number} height nombre de lignes
   * @param {object} [options]
   * @param {number} [options.cellSize] taille d'une case en px
   * @param {string} [options.aliveColor]
   * @param {string} [options.deadColor]
   * @param {Set<number>} [options.birth] nombres de voisins qui font naître
   * @param {Set<number>} [options.survival] nombres de voisins qui font survivre
   */
  constructor(width, height, {
    cellSize = 10,
    aliveColor = 'white',
    deadColor = 'black',
    birth = new Set([3]),
    survival = new Set([2, 3]),
  } = {}) {
    this.#cols = width;
    this.#rows = height;
    this.#cellSize = cellSize;
    this.#aliveColor = aliveColor;
    this.#deadColor = deadColor;
    this.#birth = birth;
    this.#survival = survival;
    this.#cells = Array.from({ length: height }, () => new Array(width).fill(0));
  }

  get rows() {
    return this.#rows;
  }

  get cols() {
    return this.#cols;
  }

  get cellSize() {
    return this.#cellSize;
  }

  isAlive(row, col) {
    return this.#cells[row][col] === 1;
  }

  /** Inverse l'état d'une cellule (vivant ↔ mort). */
  toggleCell(row, col) {
    this.#cells[row][col] = 1 - this.#cells[row][col];
  }

  /** Chaque cellule devient vivante avec la probabilité prob (entre 0 et 1). */
  randomize(prob) {
    for (let row = 0; row < this.#rows; row++) {
      for (let col = 0; col < this.#cols; col++) {
        this.#cells[row][col] = Math.random() < prob ? 1 : 0;
      }
    }
  }

  /** Nombre de voisins vivants ; les bords s'enroulent grâce au modulo euclidien. */
  countAliveNeighbors(row, col) {
    return Automaton.MOORE_OFFSETS.reduce((count, { dRow, dCol }) => {
      const r = moduloEuclidian(row + dRow, this.#rows);
      const c = moduloEuclidian(col + dCol, this.#cols);
      return count + this.#cells[r][c];
    }, 0);
  }

  /**
   * Passe à la génération suivante.
   * On note d'abord les cellules à basculer, puis on applique les changements :
   * la matrice n'est pas modifiée pendant le parcours.
   */
  nextGeneration() {
    const toSwitch = [];
    for (let row = 0; row < this.#rows; row++) {
      for (let col = 0; col < this.#cols; col++) {
        if (this.#mustSwitch(row, col)) toSwitch.push({ row, col });
      }
    }
    toSwitch.forEach(({ row, col }) => this.toggleCell(row, col));
  }

  /** Applique plusieurs générations d'un coup. */
  evolve(generations) {
    for (let i = 0; i < generations; i++) {
      this.nextGeneration();
    }
  }

  /** Dessine chaque cellule avec une marge externe d'1 px pour simuler une grille. */
  draw(ctx) {
    const size = this.#cellSize;
    for (let row = 0; row < this.#rows; row++) {
      for (let col = 0; col < this.#cols; col++) {
        ctx.fillStyle = this.isAlive(row, col) ? this.#aliveColor : this.#deadColor;
        ctx.fillRect(col * size, row * size, size - 1, size - 1);
      }
    }
  }

  /** Vivante hors de survival, ou morte dans birth : la cellule change d'état. */
  #mustSwitch(row, col) {
    const neighbors = this.countAliveNeighbors(row, col);
    return this.isAlive(row, col)
      ? !this.#survival.has(neighbors)
      : this.#birth.has(neighbors);
  }
}
