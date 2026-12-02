import Automaton from './Automaton.js';
import AutomatonWithPathfinding from './AutomatonWithPathfinding.js';

/**
 * Génère un terrain de cavernes avec l'automate cellulaire,
 * puis un niveau complet : départ + sortie atteignable.
 */
export default class TerrainGenerator {
  #automatonOptions;
  #fillProbability;
  #generations;

  /**
   * @param {object} settings
   * @param {string} settings.rule règle B/S, ex. "B678/S345678"
   * @param {number} settings.fillProbability probabilité pour randomize
   * @param {number} settings.generations nombre de générations à calculer
   * @param {number} settings.cellSize taille d'une case en px
   * @param {{ alive: string, dead: string }} settings.colors cases libres / murs
   */
  constructor({ rule, fillProbability, generations, cellSize, colors }) {
    const { birth, survival } = Automaton.parseRule(rule);
    this.#automatonOptions = { cellSize, aliveColor: colors.alive, deadColor: colors.dead, birth, survival };
    this.#fillProbability = fillProbability;
    this.#generations = generations;
  }

  /** Recommence tant que le terrain obtenu ne contient aucune cellule libre. */
  generate(rows, cols) {
    let stage;
    do {
      stage = new AutomatonWithPathfinding(cols, rows, this.#automatonOptions);
      stage.randomize(this.#fillProbability);
      stage.evolve(this.#generations);
    } while (stage.getFreeCells().length === 0);
    return stage;
  }

  /**
   * Personnalisation : un niveau = terrain + case de départ + case de sortie.
   * La sortie est choisie parmi les cases reliées au départ, donc toujours atteignable.
   * @returns {{ stage: AutomatonWithPathfinding, startCell: {row, col}, exitCell: {row, col} }}
   */
  generateLevel(rows, cols) {
    let stage, startCell, reachable;
    do {
      stage = this.generate(rows, cols);
      startCell = stage.getRandomFreeCell();
      reachable = stage.getReachableCells(startCell);
    } while (reachable.length === 0); // départ isolé : on recommence

    const exitCell = this.#pickFarCell(startCell, reachable, Math.hypot(rows, cols) / 3);
    return { stage, startCell, exitCell };
  }

  /** Une case au hasard, si possible assez loin du départ. */
  #pickFarCell(start, candidates, minDistance) {
    const farCells = candidates.filter(cell =>
      Math.hypot(cell.row - start.row, cell.col - start.col) >= minDistance);
    const pool = farCells.length > 0 ? farCells : candidates;
    return pool[Math.floor(Math.random() * pool.length)];
  }
}
