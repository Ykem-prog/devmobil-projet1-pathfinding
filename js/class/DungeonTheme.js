import Adventurer from './Adventurer.js';
import ClassicTheme from './ClassicTheme.js';
import DungeonTileset from './DungeonTileset.js';
import Lighting from './Lighting.js';

/**
 * Personnalisation : thème donjon (dalles, murs en pierre, torches,
 * aventurier et éclairage). Hérite de ClassicTheme et redéfinit le dessin.
 * La destination garde le dessin hérité.
 */
export default class DungeonTheme extends ClassicTheme {
  #tileset = new DungeonTileset();
  #lighting;
  #time = 0;

  constructor({ darkness, ...colors }) {
    super(colors);
    this.#lighting = new Lighting(darkness);
  }

  createHero(position, cellSize) {
    return new Adventurer({ position, radius: cellSize * 0.35, color: this.heroColor, size: cellSize });
  }

  /** Le temps fait vaciller les flammes et pulser la sortie. */
  update(dt) {
    this.#time += dt;
  }

  drawStage(ctx, stage, layout) {
    this.#tileset.draw(ctx, stage, layout);
    this.#tileset.torches.forEach(torch => torch.draw(ctx, layout.cellSize, this.#time));
  }

  /** @param {Adventurer} hero */
  drawLighting(ctx, hero, layout) {
    const lantern = hero.getLanternPosition();
    const lights = [
      { x: lantern.x, y: lantern.y, radius: layout.cellSize * 6 },
      ...this.#tileset.torches.map(torch => torch.getLight(layout.cellSize, this.#time)),
    ];
    this.#lighting.draw(ctx, lights);
  }

  /** Sortie du niveau : un escalier qui descend, entouré d'une lueur bleue qui pulse. */
  drawExit(ctx, cell, layout) {
    const s = layout.cellSize;
    const x = cell.col * s;
    const y = cell.row * s;
    const stepCount = 4;
    const stepHeight = (s - 4) / stepCount;

    ctx.fillStyle = '#0b0a10'; // trou
    ctx.fillRect(x + 2, y + 2, s - 4, s - 4);
    for (let i = 0; i < stepCount; i++) { // marches de plus en plus sombres et étroites
      const inset = 3 + i * 1.5;
      ctx.fillStyle = `hsl(30, 10%, ${38 - i * 8}%)`;
      ctx.fillRect(x + inset, y + 2 + i * stepHeight, s - inset * 2, stepHeight - 1);
    }

    const pulse = 0.45 + 0.3 * Math.sin(this.#time * 0.005);
    ctx.strokeStyle = `rgba(120, 200, 255, ${pulse})`;
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, s - 2, s - 2);
  }
}
