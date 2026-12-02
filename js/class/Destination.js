/**
 * Destination choisie par l'utilisateur : uniquement des données.
 * Son dessin est fait par le thème, comme les autres éléments de la scène.
 */
export default class Destination {
  #cell = null;
  #isReachable = true;

  get cell() {
    return this.#cell === null ? null : { ...this.#cell };
  }

  get isReachable() {
    return this.#isReachable;
  }

  set(cell, isReachable) {
    this.#cell = { ...cell };
    this.#isReachable = isReachable;
  }

  clear() {
    this.#cell = null;
  }
}
