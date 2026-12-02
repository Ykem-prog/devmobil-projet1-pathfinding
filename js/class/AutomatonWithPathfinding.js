import Automaton from './Automaton.js';

/**
 * Automate utilisé comme terrain (stage) :
 *   1 = cellule libre, 0 = mur.
 * Ajoute la recherche de chemin par parcours en largeur (BFS).
 * Contrairement à l'automate, les déplacements ne traversent pas les bords.
 */
export default class AutomatonWithPathfinding extends Automaton {
  #flowMap;

  /** Mêmes paramètres que Automaton : (largeur, hauteur, options). */
  constructor(width, height, options) {
    super(width, height, options);
    this.initFlowMap();
  }

  isInside(row, col) {
    return row >= 0 && row < this.rows && col >= 0 && col < this.cols;
  }

  /** Une cellule est praticable si elle est dans la grille et libre. */
  isWalkable(row, col) {
    return this.isInside(row, col) && this.isAlive(row, col);
  }

  /** Liste de toutes les cellules libres, au format { row, col }. */
  getFreeCells() {
    const freeCells = [];
    for (let row = 0; row < this.rows; row++) {
      for (let col = 0; col < this.cols; col++) {
        if (this.isAlive(row, col)) freeCells.push({ row, col });
      }
    }
    return freeCells;
  }

  /** Une cellule libre au hasard, ou null si le terrain n'en a aucune. */
  getRandomFreeCell() {
    const freeCells = this.getFreeCells();
    if (freeCells.length === 0) return null;
    return freeCells[Math.floor(Math.random() * freeCells.length)];
  }

  /**
   * Cellules libres reliées à from (sans from elle-même).
   * Utilise le BFS depuis from, puis remet la flowMap à zéro.
   */
  getReachableCells(from) {
    this.flowFieldTo(from.row, from.col);
    const reachable = this.getFreeCells().filter(cell => this.getNextCell(cell) !== false);
    this.initFlowMap();
    return reachable;
  }

  /** Voisins de Moore praticables (sans couper les coins des murs). */
  getWalkableNeighbors({ row, col }) {
    return Automaton.MOORE_OFFSETS
      .filter(({ dRow, dCol }) => this.#canMove(row, col, dRow, dCol))
      .map(({ dRow, dCol }) => ({ row: row + dRow, col: col + dCol }));
  }

  initFlowMap() {
    this.#flowMap = [];
    for (let row = 0; row < this.rows; row++) {
      this.#flowMap[row] = [];
      for (let col = 0; col < this.cols; col++) {
        this.#flowMap[row][col] = false;
      }
    }
  }

  /** BFS depuis la destination (code fourni, flowMap rendue privée). */
  flowFieldTo(row, col) {
    this.initFlowMap();
    const frontier = [];
    frontier.push({ row, col });
    this.#flowMap[row][col] = { row, col };

    while (frontier.length > 0) {
      const cell = frontier.shift();

      this.getWalkableNeighbors(cell).forEach(next => {
        if (this.#flowMap[next.row][next.col] === false) {
          frontier.push(next);
          this.#flowMap[next.row][next.col] = cell;
        }
      });
    }
    this.#flowMap[row][col] = false;
  }

  /**
   * Prochaine cellule à rejoindre depuis cell, ou false
   * (à destination, sur un mur ou cellule inaccessible).
   * Retourne une copie : la flowMap ne peut pas être modifiée de l'extérieur.
   */
  getNextCell({ row, col }) {
    const next = this.#flowMap[row][col];
    return next === false ? false : { row: next.row, col: next.col };
  }

  /**
   * Peut-on aller de (row, col) vers (row + dRow, col + dCol) ?
   * Pour une diagonale, les deux cellules qui bordent le déplacement
   * doivent aussi être libres.
   */
  #canMove(row, col, dRow, dCol) {
    if (!this.isWalkable(row + dRow, col + dCol)) return false;

    const isDiagonal = dRow !== 0 && dCol !== 0;
    if (!isDiagonal) return true;

    return this.isWalkable(row + dRow, col) && this.isWalkable(row, col + dCol);
  }
}
