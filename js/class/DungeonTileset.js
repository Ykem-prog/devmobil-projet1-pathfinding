import Torch from './Torch.js';

/**
 * Dessine le terrain en donjon. Le terrain ne change pas pendant l'animation :
 * on le dessine une seule fois dans un canvas hors écran (cache),
 * puis on recopie cette image à chaque frame.
 */
export default class DungeonTileset {
  static TORCH_CHANCE = 0.12;
  static TORCH_MIN_DISTANCE = 5;

  #cache = null;
  #cachedStage = null;
  #torches = [];

  get torches() {
    return this.#torches;
  }

  draw(ctx, stage, layout) {
    if (stage !== this.#cachedStage) this.#build(stage, layout);
    ctx.drawImage(this.#cache, 0, 0);
  }

  /** Dessine toutes les cases une fois et place les torches. */
  #build(stage, layout) {
    const s = layout.cellSize;
    this.#cache = document.createElement('canvas');
    this.#cache.width = stage.cols * s;
    this.#cache.height = stage.rows * s;
    const ctx = this.#cache.getContext('2d');
    this.#torches = [];

    for (let row = 0; row < stage.rows; row++) {
      for (let col = 0; col < stage.cols; col++) {
        const x = col * s;
        const y = row * s;
        if (stage.isWalkable(row, col)) {
          this.#drawFloor(ctx, x, y, s);
          if (!stage.isWalkable(row - 1, col)) this.#drawWallShadow(ctx, x, y, s);
          if (this.#touchesWall(stage, row, col) && Math.random() < 0.15) this.#drawMoss(ctx, x, y, s);
        } else {
          this.#drawWall(ctx, x, y, s);
          if (stage.isWalkable(row + 1, col)) {
            this.#drawWallFace(ctx, x, y, s);
            this.#tryPlaceTorch(row, col);
          }
        }
      }
    }
    this.#cachedStage = stage;
  }

  #touchesWall(stage, row, col) {
    return !stage.isWalkable(row - 1, col) || !stage.isWalkable(row + 1, col)
      || !stage.isWalkable(row, col - 1) || !stage.isWalkable(row, col + 1);
  }

  #tryPlaceTorch(row, col) {
    if (Math.random() > DungeonTileset.TORCH_CHANCE) return;
    const tooClose = this.#torches.some(torch =>
      Math.hypot(torch.row - row, torch.col - col) < DungeonTileset.TORCH_MIN_DISTANCE);
    if (!tooClose) this.#torches.push(new Torch(row, col));
  }

  #drawFloor(ctx, x, y, s) {
    const lightness = 22 + Math.random() * 6;
    ctx.fillStyle = `hsl(30, 12%, ${lightness}%)`;
    ctx.fillRect(x, y, s, s);
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)'; // joints des dalles
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, s - 1, s - 1);
    if (Math.random() < 0.1) this.#drawCrack(ctx, x, y, s);
  }

  #drawCrack(ctx, x, y, s) {
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    ctx.moveTo(x + s * 0.2, y + s * 0.3);
    ctx.lineTo(x + s * 0.45, y + s * 0.5);
    ctx.lineTo(x + s * 0.4, y + s * 0.75);
    ctx.stroke();
  }

  #drawWall(ctx, x, y, s) {
    ctx.fillStyle = '#16141b';
    ctx.fillRect(x, y, s, s);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
    for (let i = 0; i < 3; i++) {
      ctx.fillRect(x + Math.random() * s, y + Math.random() * s, 2, 2);
    }
  }

  /** Face avant d'un mur, visible quand il y a du sol juste en dessous. */
  #drawWallFace(ctx, x, y, s) {
    const top = y + s * 0.4;
    const height = s * 0.6;
    ctx.fillStyle = '#3a3340';
    ctx.fillRect(x, top, s, height);
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)'; // briques
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, top + height / 2);
    ctx.lineTo(x + s, top + height / 2);
    ctx.moveTo(x + s / 2, top);
    ctx.lineTo(x + s / 2, top + height / 2);
    ctx.moveTo(x + s / 4, top + height / 2);
    ctx.lineTo(x + s / 4, top + height);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)'; // arête éclairée
    ctx.fillRect(x, top, s, 2);
  }

  #drawWallShadow(ctx, x, y, s) {
    const gradient = ctx.createLinearGradient(0, y, 0, y + s * 0.5);
    gradient.addColorStop(0, 'rgba(0, 0, 0, 0.45)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(x, y, s, s * 0.5);
  }

  #drawMoss(ctx, x, y, s) {
    ctx.fillStyle = 'rgba(92, 130, 60, 0.7)';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(x + Math.random() * s, y + Math.random() * s, s * 0.08, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
