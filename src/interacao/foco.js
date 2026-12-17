/* aproximar a câmera de um objeto e abrir o painel da ferramenta */
import { isNarrow, reduceMotion } from '../core/env.js';
import { ui } from '../core/estado.js';
import { setGoal } from '../core/camera.js';
import { sfx } from '../core/audio.js';
import { toggleLamp } from '../objetos/luminaria.js';

const tip = document.getElementById('tip'), hint = document.getElementById('hint'), backBtn = document.getElementById('back');
const panels = { clock:'panel-clock', player:'panel-player', notebook:'panel-notebook', postits:'panel-postits', window:'panel-window' };
let panelTimer = null;
export function focus(name){
  if(name === 'lamp'){ toggleLamp(); return; }
  if(ui.focused === name) return;
  sfx('tok');
  ui.focused = name;
  hint.classList.add('gone');
  tip.classList.remove('on');
  backBtn.hidden = false;
  Object.values(panels).forEach(id => document.getElementById(id).classList.remove('open'));
  setGoal(name);
  clearTimeout(panelTimer);
  panelTimer = setTimeout(() => {
    const p = document.getElementById(panels[name]);
    p.classList.add('open');
    if(name === 'postits' && !isNarrow()) document.getElementById('taskInput').focus({ preventScroll:true });
  }, reduceMotion ? 0 : 380);
}
export function unfocus(){
  if(ui.focused) sfx('back');
  ui.focused = null;
  clearTimeout(panelTimer);
  Object.values(panels).forEach(id => document.getElementById(id).classList.remove('open'));
  backBtn.hidden = true;
  setGoal(null);
}
backBtn.addEventListener('click', unfocus);
