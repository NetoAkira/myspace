/* mouse, toque e atalhos de teclado */
import { ui } from '../core/estado.js';
import { renderer, scene } from '../core/cena.js';
import { parallax, ray, setRay } from '../core/camera.js';
import { toggleLamp } from '../objetos/luminaria.js';
import { startPause } from '../objetos/relogio.js';
import { views } from '../objetos/kanban/tarefas.js';
import { createAndEdit, startEdit } from '../objetos/kanban/edicao.js';
import { endDrag, startDrag, updateDrag } from '../objetos/kanban/arraste.js';
import { focus, unfocus } from './foco.js';

const LABELS = { clock:'Pomodoro', player:'Música', notebook:'Caderno', postits:'Ver lista de tarefas', lamp:'Acender ou apagar', window:'Janelas do mundo', stack:'Arraste pra parede', trash:'Lixeira' };
const tip = document.getElementById('tip'), hint = document.getElementById('hint');
let down = null, pending = null;

function hitInfo(e){
  setRay(e);
  const hits = ray.intersectObjects(scene.children, true);
  for(const h of hits){
    let o = h.object;
    if(ui.drag && o === ui.drag.view.mesh) continue;
    if(o.userData && o.userData.taskId != null){
      const v = views.get(o.userData.taskId);
      if(v && v.mesh === o) return { kind:'note', id:o.userData.taskId };
      continue;
    }
    while(o){ if(o.userData && o.userData.tool) return { kind:'tool', tool:o.userData.tool }; o = o.parent; }
  }
  return null;
}
function pick(e){ const h = hitInfo(e); return h && h.kind === 'tool' ? h.tool : null; }
renderer.domElement.addEventListener('pointermove', e => {
  parallax.tx = (e.clientX / innerWidth) * 2 - 1;
  parallax.ty = (e.clientY / innerHeight) * 2 - 1;
  if(pending && !ui.drag && down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) startDrag(pending);
  if(ui.drag){ setRay(e); updateDrag(); return; }
  const h = e.pointerType === 'mouse' ? hitInfo(e) : null;
  ui.hovered = h && h.kind === 'tool' && h.tool !== ui.focused ? h.tool : null;
  ui.hoverNote = h && h.kind === 'note' ? h.id : null;
  const label = ui.hoverNote != null ? 'Clique pra editar, arraste pra mover' : ui.hovered ? LABELS[ui.hovered] : '';
  renderer.domElement.style.cursor = (ui.hoverNote != null || ui.hovered === 'stack') ? 'grab' : ui.hovered && ui.hovered !== 'trash' ? 'pointer' : (ui.focused ? 'zoom-out' : 'default');
  if(label){ tip.textContent = label; tip.style.left = e.clientX + 'px'; tip.style.top = e.clientY + 'px'; tip.classList.add('on'); }
  else tip.classList.remove('on');
});
renderer.domElement.addEventListener('pointerleave', () => { if(!ui.drag){ ui.hovered = null; ui.hoverNote = null; } tip.classList.remove('on'); });
renderer.domElement.addEventListener('pointerdown', e => {
  down = { x:e.clientX, y:e.clientY };
  const h = hitInfo(e);
  pending = null;
  if(h && h.kind === 'note') pending = { type:'note', id:h.id };
  else if(h && h.kind === 'tool' && h.tool === 'stack') pending = { type:'new' };
  if(pending){ try{ renderer.domElement.setPointerCapture(e.pointerId); }catch(_){} }
});
renderer.domElement.addEventListener('pointerup', e => {
  try{ renderer.domElement.releasePointerCapture(e.pointerId); }catch(_){}
  if(ui.drag){ endDrag(false); down = null; pending = null; return; }
  const moved = !down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8;
  down = null;
  const p = pending; pending = null;
  if(moved) return;
  hint.classList.add('gone');
  if(p && p.type === 'note'){ startEdit(p.id, false); return; }
  if(p && p.type === 'new'){ createAndEdit(); return; }
  const t = pick(e);
  if(t === 'trash') return;
  if(t) focus(t); else if(ui.focused) unfocus();
});
renderer.domElement.addEventListener('pointercancel', () => { if(ui.drag) endDrag(true); pending = null; down = null; });

addEventListener('keydown', e => {
  const typing = /INPUT|TEXTAREA/.test(document.activeElement && document.activeElement.tagName);
  if(e.key === 'Escape'){ if(typing) document.activeElement.blur(); unfocus(); return; }
  if(typing) return;
  const map = { '1':'clock', '2':'player', '3':'notebook', '4':'postits', '5':'window' };
  if(map[e.key]) focus(map[e.key]);
  if(e.key === 'l' || e.key === 'L') toggleLamp();
  if(e.key === ' ' && ui.focused === 'clock'){ e.preventDefault(); startPause(); }
});
