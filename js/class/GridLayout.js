import Vector2D from './Vector2D.js';

/**
 * Conversion entre coordonnées de grille { row, col }
 * et positions en pixels sur le canvas.
 */
export default class GridLayout {
  #cellSize;

  constructor(cellSize) {
    this.#cellSize = cellSize;
  }

  get cellSize() {
    return this.#cellSize;
  }

  /** Centre de la cellule, en pixels. */
  cellToPosition({ row, col }) {
    return new Vector2D({
      x: (col + 0.5) * this.#cellSize,
      y: (row + 0.5) * this.#cellSize,
    });
  }

  /** Cellule qui contient le point (x, y). Peut être hors de la grille. */
  positionToCell(x, y) {
    return {
      row: Math.floor(y / this.#cellSize),
      col: Math.floor(x / this.#cellSize),
    };
  }
}
