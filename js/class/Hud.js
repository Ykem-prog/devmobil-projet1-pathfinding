/**
 * Affichage par-dessus la scène : numéro du niveau
 * et fondu au noir pendant le changement de niveau.
 */
export default class Hud {
  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} level
   * @param {number} fade 0 = transparent, 1 = noir complet
   */
  draw(ctx, level, fade) {
    if (fade > 0) {
      ctx.fillStyle = `rgba(0, 0, 0, ${fade})`;
      ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    }

    const text = `Niveau ${level}`;
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.textBaseline = 'top';
    const width = ctx.measureText(text).width;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)'; // fond lisible sur les deux thèmes
    ctx.beginPath();
    ctx.roundRect(6, 6, width + 16, 26, 6);
    ctx.fill();
    ctx.fillStyle = '#ffe9c4';
    ctx.fillText(text, 14, 11);
  }
}
