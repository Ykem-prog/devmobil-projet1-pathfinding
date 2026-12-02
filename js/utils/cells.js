/** Vrai si deux cellules { row, col } désignent la même case. */
export function isSameCell(a, b) {
  return a.row === b.row && a.col === b.col;
}
