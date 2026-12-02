/**
 * Transforme les pointerdown sur le canvas en coordonnées du canvas,
 * en tenant compte d'un éventuel redimensionnement CSS.
 */
export default class PointerInput {
  #canvas;

  /**
   * @param {HTMLCanvasElement} canvas
   * @param {(x: number, y: number) => void} onPoint
   */
  constructor(canvas, onPoint) {
    this.#canvas = canvas;
    canvas.addEventListener('pointerdown', event => {
      const { x, y } = this.#toCanvasCoordinates(event);
      onPoint(x, y);
    });
  }

  #toCanvasCoordinates(event) {
    const rect = this.#canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (this.#canvas.width / rect.width),
      y: (event.clientY - rect.top) * (this.#canvas.height / rect.height),
    };
  }
}
