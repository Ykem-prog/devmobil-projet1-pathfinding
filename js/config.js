/** Paramètres du projet, regroupés pour pouvoir les modifier facilement. */

const destination = { reachable: '#4fd1c5', unreachable: '#e63946' };
const hero = '#e4572e';

export default {
  cellSize: 24,
  speed: 0.12, // pixels par milliseconde

  terrain: {
    rule: 'B678/S345678',
    fillProbability: 0.55,
    generations: 8,
    colors: { alive: '#e8e1d3', dead: '#3b3a44' }, // cases libres / murs
  },

  themes: {
    classic: {
      grid: '#2a2930',
      flow: 'rgba(59, 58, 68, 0.35)',
      hero,
      destination,
    },
    dungeon: {
      darkness: 0.68,
      flow: 'rgba(255, 214, 150, 0.45)',
      hero,
      destination,
    },
  },
};
