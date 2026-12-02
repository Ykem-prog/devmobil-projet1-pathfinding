/**
 * Personnalisation : dessine une flèche par cellule
 * vers la prochaine cellule indiquée dans flowMap.
 */
export default class FlowRenderer {
  #isVisible = false;

  toggle() {
    this.#isVisible = !this.#isVisible;
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('./AutomatonWithPathfinding.js').default} stage
   * @param {import('./GridLayout.js').default} layout
   * @param {string} color couleur fournie par le thème
   */
  draw(ctx, stage, layout, color) {
    if (!this.#isVisible) return;

    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    for (let row = 0; row < stage.rows; row++) {
      for (let col = 0; col < stage.cols; col++) {
        const next = stage.getNextCell({ row, col });
        if (next !== false) {
          this.#drawArrow(ctx, layout.cellToPosition({ row, col }), next.row - row, next.col - col, layout.cellSize);
        }
      }
    }
  }

  /** Flèche centrée sur la cellule, orientée selon (dRow, dCol). */
  #drawArrow(ctx, center, dRow, dCol, cellSize) {
    const angle = Math.atan2(dRow, dCol);
    const half = cellSize * 0.3;
    const head = cellSize * 0.15;

    ctx.save();
    ctx.translate(center.x, center.y);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(-half, 0);
    ctx.lineTo(half, 0);
    ctx.moveTo(half - head, -head);
    ctx.lineTo(half, 0);
    ctx.lineTo(half - head, head);
    ctx.stroke();
    ctx.restore();
  }
}
