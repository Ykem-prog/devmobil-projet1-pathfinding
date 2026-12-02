import config from './config.js';
import PathfindingApp from './class/PathfindingApp.js';
import PointerInput from './class/PointerInput.js';

const canvas = document.querySelector('#stage');
const app = new PathfindingApp(canvas, config);

new PointerInput(canvas, (x, y) => app.handlePointer(x, y));

document.querySelector('#new-terrain').addEventListener('click', () => app.regenerate());
document.querySelector('#toggle-flow').addEventListener('click', () => app.toggleFlow());
document.querySelector('#next-theme').addEventListener('click', () => app.nextTheme());

// MainLoop est chargé en global par index.html. Pas de simulation par défaut (1000/60 ms).
MainLoop
  .setUpdate(dt => app.update(dt))
  .setDraw(() => app.draw())
  .start();
