/** Modulo toujours positif : moduloEuclidian(-1, 10) === 9. Sert au tore plat. */
export function moduloEuclidian(op1, op2) {
  return ((op1 % op2) + op2) % op2;
}
