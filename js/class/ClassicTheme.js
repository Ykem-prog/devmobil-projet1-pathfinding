import Circle from './Circle.js';

/**
 * Thème de base : le rendu demandé par le TP
 * (grille de l'automate en deux couleurs, cercle simple).
 * Un thème crée le personnage et dessine la scène ; DungeonTheme hérite de
 * cette classe et redéfinit uniquement ce qui change.
 */
export default class ClassicTheme {
  #gridColor;
  #flowColor;
  #heroColor;
  #destinationColors;

  /**
   * @param {object} colors
   * @param {string} [colors.grid] couleur visible entre les cases
   * @param {string} colors.flow
   * @param {string} colors.hero
   * @param {{ reachable: string, unreachable: string }} colors.destination
   */
  constructor({ grid, flow, hero, destination }) {
    this.#gridColor = grid;
    this.#flowColor = flow;
    this.#heroColor = hero;
    this.#destinationColors = destination;
  }

  get flowColor() {
    return this.#flowColor;
  }

  get heroColor() {
    return this.#heroColor;
  }

  /** Méthode fabrique : chaque thème crée son propre personnage. */
  createHero(position, cellSize) {
    return new Circle({ position, radius: cellSize * 0.35, color: this.#heroColor });
  }

  update(dt) {}

  /** Fond (visible dans la marge d'1 px), puis dessin de l'automate lui-même. */
  drawStage(ctx, stage, layout) {
    ctx.fillStyle = this.#gridColor;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    stage.draw(ctx);
  }

  drawLighting(ctx, hero, layout) {}

  /** Sortie du niveau : une porte dorée. */
  drawExit(ctx, cell, layout) {
    const s = layout.cellSize;
    const x = cell.col * s;
    const y = cell.row * s;
    ctx.fillStyle = '#d9a441';
    ctx.fillRect(x + 2, y + 2, s - 4, s - 4);
    ctx.fillStyle = '#7a4f1d';
    ctx.fillRect(x + s * 0.3, y + s * 0.3, s * 0.4, s * 0.6);
  }

  /** Destination : anneau si atteignable, croix sinon. */
  drawDestination(ctx, destination, layout) {
    const cell = destination.cell;
    if (cell === null) return;

    const center = layout.cellToPosition(cell);
    const size = layout.cellSize * 0.4;
    ctx.lineWidth = 3;
    ctx.beginPath();

    if (destination.isReachable) {
      ctx.strokeStyle = this.#destinationColors.reachable;
      ctx.arc(center.x, center.y, size, 0, Math.PI * 2);
    } else {
      ctx.strokeStyle = this.#destinationColors.unreachable;
      ctx.moveTo(center.x - size, center.y - size);
      ctx.lineTo(center.x + size, center.y + size);
      ctx.moveTo(center.x + size, center.y - size);
      ctx.lineTo(center.x - size, center.y + size);
    }
    ctx.stroke();
  }
}
