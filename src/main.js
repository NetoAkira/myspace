/* a ordem importa: visual-r128 precisa rodar antes de qualquer cor ou material */
import './core/visual-r128.js';
import { ui } from './core/estado.js';
import { renderer } from './core/cena.js';
import { setGoal, updateAspect, updateCamera } from './core/camera.js';
import { updateTools } from './core/ferramentas.js';
import { updateWindow } from './objetos/janela.js';
import './objetos/cenario.js';
import { renderTimer, updateClock } from './objetos/relogio.js';
import { drawScreen, renderMusic, updateScreen } from './objetos/player.js';
import { drawPages } from './objetos/caderno.js';
import { drawWallNotes, renderTasks, updateNotes } from './objetos/kanban/tarefas.js';
import { updateEditor } from './objetos/kanban/edicao.js';
import { renderTrashBalls } from './objetos/lixeira.js';
import { updateSteam } from './objetos/caneca.js';
import { updatePlant } from './objetos/planta.js';
import { applyMode, stepAmb } from './ambiencia/ambiencia.js';
import { renderFrame, resizeFX, stepFX } from './ambiencia/pos-processamento.js';
import './interacao/ponteiro.js';

function resize(){
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  updateAspect(w / h);
  resizeFX(w, h);
  if(ui.focused) setGoal(ui.focused);
}

let last = performance.now();
function frame(now){
  const dt = Math.min(0.05, (now - last) / 1000), ts = now / 1000;
  last = now;
  updateClock();
  stepAmb(dt);
  updateSteam(ts);
  updatePlant(ts);
  updateWindow(now, dt);
  updateScreen(now, dt);
  updateNotes(dt);
  updateEditor();
  updateTools(dt, ui.hovered);
  updateCamera(dt);
  stepFX(dt);
  renderFrame(dt);
  requestAnimationFrame(frame);
}

addEventListener('resize', resize);
resize();
applyMode(true);
renderTrashBalls();
renderTimer(true); renderMusic(); renderTasks(); drawPages();
if(document.fonts && document.fonts.load){
  Promise.all([document.fonts.load('700 40px Caveat'), document.fonts.load('500 36px Caveat'), document.fonts.load('800 22px Nunito')])
    .then(() => { drawPages(); drawWallNotes(); drawScreen(); }).catch(() => {});
}
requestAnimationFrame(frame);
