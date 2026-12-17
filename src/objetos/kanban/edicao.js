/* edição direto no post-it */
import * as THREE from 'three';
import { ui } from '../../core/estado.js';
import { camera } from '../../core/cena.js';
import { KB } from './config.js';
import { addTask, drawNote, kb, saveTasks, views } from './tarefas.js';

const noteInput = document.getElementById('noteInput');
export function createAndEdit(){ startEdit(addTask('', 'todo', 'stick').id, true); }
export function finishEdit(){ if(ui.editing) noteInput.blur(); }
export function updateEditor(){ if(ui.editing) positionEditor(); }
export function startEdit(id, isNew){
  const t = kb.tasks.find(x => x.id === id); if(!t) return;
  ui.editing = { id, isNew, orig:t.text };
  noteInput.value = t.text; noteInput.hidden = false;
  positionEditor();
  noteInput.focus({ preventScroll:true }); noteInput.select();
}
function positionEditor(){
  const v = views.get(ui.editing.id); if(!v) return;
  const p = new THREE.Vector3(v.mesh.position.x, v.mesh.position.y - KB.size/2, v.mesh.position.z).project(camera);
  noteInput.style.left = Math.min(innerWidth - 115, Math.max(115, (p.x + 1) / 2 * innerWidth)) + 'px';
  noteInput.style.top = Math.min(innerHeight - 60, (1 - p.y) / 2 * innerHeight + 10) + 'px';
}
function commitEdit(){
  if(!ui.editing) return;
  const ed = ui.editing; ui.editing = null; noteInput.hidden = true;
  const t = kb.tasks.find(x => x.id === ed.id); if(!t) return;
  t.text = noteInput.value.trim();
  if(!t.text) kb.tasks = kb.tasks.filter(x => x !== t);
  saveTasks();
}
function cancelEdit(){
  if(!ui.editing) return;
  const ed = ui.editing; ui.editing = null; noteInput.hidden = true;
  const t = kb.tasks.find(x => x.id === ed.id); if(!t) return;
  if(!ed.orig) kb.tasks = kb.tasks.filter(x => x !== t); else t.text = ed.orig;
  saveTasks();
}
noteInput.addEventListener('input', () => {
  if(!ui.editing) return;
  const t = kb.tasks.find(x => x.id === ui.editing.id), v = t && views.get(t.id);
  if(t && v){ t.text = noteInput.value; drawNote(v); }
});
noteInput.addEventListener('keydown', e => {
  e.stopPropagation();
  if(e.key === 'Enter'){ e.preventDefault(); noteInput.blur(); }
  else if(e.key === 'Escape'){ e.preventDefault(); cancelEdit(); }
});
noteInput.addEventListener('blur', commitEdit);
