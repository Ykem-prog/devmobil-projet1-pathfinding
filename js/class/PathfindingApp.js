import { isSameCell } from '../utils/cells.js';
import ClassicTheme from './ClassicTheme.js';
import Destination from './Destination.js';
import DungeonTheme from './DungeonTheme.js';
import FlowRenderer from './FlowRenderer.js';
import GridLayout from './GridLayout.js';
import Hud from './Hud.js';
import LevelManager from './LevelManager.js';
import PathFollower from './PathFollower.js';
import TerrainGenerator from './TerrainGenerator.js';
import Tweens from './Tweens.js';

/**
 * Chef d'orchestre : relie les niveaux, le personnage, l'animation et le dessin.
 * Ne contient ni la logique du BFS, ni celle des tweens, ni celle du dessin
 * des éléments : il délègue à chaque classe.
 * Interface publique utilisée par main.js : handlePointer, regenerate,
 * nextTheme, toggleFlow, update, draw.
 */
export default class PathfindingApp {
  #ctx;
  #config;
  #layout;
  #tweens = new Tweens();
  #levels;
  #destination = new Destination();
  #flowRenderer = new FlowRenderer();
  #hud = new Hud();
  #themes;
  #themeIndex = 0;
  #follower;

  /**
   * @param {HTMLCanvasElement} canvas
   * @param {object} config voir config.js
   */
  constructor(canvas, config) {
    this.#ctx = canvas.getContext('2d');
    this.#config = config;
    this.#layout = new GridLayout(config.cellSize);
    this.#themes = [new DungeonTheme(config.themes.dungeon), new ClassicTheme(config.themes.classic)];

    const rows = Math.floor(canvas.height / config.cellSize);
    const cols = Math.floor(canvas.width / config.cellSize);
    this.#levels = new LevelManager(
      new TerrainGenerator({ ...config.terrain, cellSize: config.cellSize }),
      this.#tweens,
      rows,
      cols,
    );
    this.#startLevel();
  }

  /** Appelé au toucher ou au clic, en coordonnées du canvas. */
  handlePointer(x, y) {
    if (this.#isBusy) return;

    const stage = this.#levels.stage;
    const cell = this.#layout.positionToCell(x, y);
    if (!stage.isWalkable(cell.row, cell.col)) return;

    stage.flowFieldTo(cell.row, cell.col);

    const heroCell = this.#follower.cell;
    const isAtDestination = isSameCell(cell, heroCell);
    const isReachable = isAtDestination || stage.getNextCell(heroCell) !== false;
    this.#destination.set(cell, isReachable);

    if (isReachable && !isAtDestination) {
      this.#follower.start();
    }
  }

  /** Personnalisation : nouveau terrain, refusé pendant un trajet. */
  regenerate() {
    if (this.#isBusy) return;
    this.#levels.regenerate();
    this.#startLevel();
  }

  /** Personnalisation : thème suivant. Le personnage est recréé par le nouveau thème. */
  nextTheme() {
    if (this.#isBusy) return;
    this.#themeIndex = (this.#themeIndex + 1) % this.#themes.length;
    this.#placeHero(this.#follower.cell);
  }

  /** Personnalisation : affiche ou masque les flèches du flot. */
  toggleFlow() {
    this.#flowRenderer.toggle();
  }

  update(dt) {
    this.#tweens.update(dt);
    this.#theme.update(dt);
  }

  draw() {
    const ctx = this.#ctx;
    const stage = this.#levels.stage;
    const hero = this.#follower.circle;
    // Ordre des calques : sol → obscurité → sortie → flot → destination → personnage → HUD
    this.#theme.drawStage(ctx, stage, this.#layout);
    this.#theme.drawLighting(ctx, hero, this.#layout);
    this.#theme.drawExit(ctx, this.#levels.exitCell, this.#layout);
    this.#flowRenderer.draw(ctx, stage, this.#layout, this.#theme.flowColor);
    this.#theme.drawDestination(ctx, this.#destination, this.#layout);
    hero.draw(ctx); // Circle ou Adventurer : même appel, dessin différent
    this.#hud.draw(ctx, this.#levels.level, this.#levels.fade);
  }

  get #theme() {
    return this.#themes[this.#themeIndex];
  }

  /** Vrai pendant un trajet ou un changement de niveau : les actions sont ignorées. */
  get #isBusy() {
    return this.#follower.isMoving || this.#levels.isTransitioning;
  }

  #startLevel() {
    this.#destination.clear();
    this.#placeHero(this.#levels.startCell);
  }

  /** Crée le personnage du thème actif sur une case, et son PathFollower. */
  #placeHero(cell) {
    const hero = this.#theme.createHero(this.#layout.cellToPosition(cell), this.#config.cellSize);
    this.#follower = new PathFollower({
      circle: hero,
      cell,
      stage: this.#levels.stage,
      layout: this.#layout,
      tweens: this.#tweens,
      speed: this.#config.speed,
      onArrive: arrivedCell => this.#handleArrival(arrivedCell),
    });
  }

  /** Arrivé sur la sortie : on passe au niveau suivant. */
  #handleArrival(cell) {
    if (this.#levels.isExit(cell)) {
      this.#levels.goToNext(() => this.#startLevel());
    }
  }
}
