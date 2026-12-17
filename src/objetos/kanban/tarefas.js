/* tarefas: dados, post-its na parede e lista do painel */
import * as THREE from 'three';
import { PI } from '../../core/env.js';
import { store } from '../../core/store.js';
import { ui } from '../../core/estado.js';
import { scene } from '../../core/cena.js';
import { canvasTex, mk, wrap } from '../../core/formas.js';
import { sfx } from '../../core/audio.js';
import { KB, NOTE_COLORS, STACK_POS, STATUS, STATUS_LABEL } from './config.js';
import { drawHeads } from './quadro.js';

export const kb = {
  tasks:store.get('tasks', []).map(t => ({ id:t.id, text:t.text || '', status:t.status || (t.done ? 'done' : 'todo') }))
};
const tasksEl = document.getElementById('tasks'), emptyEl = document.getElementById('empty'), taskInput = document.getElementById('taskInput');
export const views = new Map(), dying = [];
let viewsReady = false;
document.getElementById('addForm').addEventListener('submit', e => {
  e.preventDefault();
  const v = taskInput.value.trim(); if(!v) return;
  taskInput.value = ''; addTask(v, 'todo', 'paper');
});
document.getElementById('clearDone').addEventListener('click', () => { kb.tasks = kb.tasks.filter(t => t.status !== 'done'); saveTasks(); sfx('paper'); });
export function addTask(text, status, sound){
  const t = { id:Date.now(), text, status };
  kb.tasks.push(t); saveTasks(); sfx(sound);
  return t;
}
function moveTask(t, st){ kb.tasks = kb.tasks.filter(x => x !== t); t.status = st; kb.tasks.push(t); saveTasks(); sfx('stick'); }
export function saveTasks(){ store.set('tasks', kb.tasks.map(t => ({ id:t.id, text:t.text, status:t.status }))); renderTasks(); }
export function renderTasks(){
  tasksEl.innerHTML = '';
  if(kb.tasks.length) STATUS.forEach(st => {
    const list = kb.tasks.filter(t => t.status === st);
    const h = document.createElement('li'); h.className = 'group'; h.textContent = STATUS_LABEL[st] + ' (' + list.length + ')'; tasksEl.appendChild(h);
    list.forEach(t => {
      const li = document.createElement('li'); if(st === 'done') li.className = 'done';
      const sp = document.createElement('span'); sp.textContent = t.text || '(sem texto)';
      const sel = document.createElement('select'); sel.setAttribute('aria-label', 'Mover tarefa');
      STATUS.forEach(s2 => { const o = document.createElement('option'); o.value = s2; o.textContent = STATUS_LABEL[s2]; sel.appendChild(o); });
      sel.value = st; sel.addEventListener('change', () => moveTask(t, sel.value));
      const del = document.createElement('button'); del.className = 'del'; del.textContent = '×'; del.setAttribute('aria-label', 'Apagar tarefa');
      del.addEventListener('click', () => { kb.tasks = kb.tasks.filter(x => x !== t); saveTasks(); sfx('crumple'); });
      li.append(sp, sel, del); tasksEl.appendChild(li);
    });
  });
  emptyEl.hidden = kb.tasks.length > 0;
  syncViews();
}
function noteColor(id){ return NOTE_COLORS[Math.abs(Math.round(id)) % 4]; }
export function drawNote(v){
  const t = v.task, x = v.tex.ctx;
  x.clearRect(0, 0, 256, 256);
  x.fillStyle = noteColor(t.id); x.fillRect(0, 0, 256, 256);
  x.fillStyle = 'rgba(0,0,0,.05)'; x.fillRect(0, 0, 256, 46);
  x.fillStyle = '#3d3a4a'; x.textAlign = 'center'; x.font = '700 40px Caveat, cursive';
  const empty = !t.text.trim(), done = t.status === 'done';
  const lines = wrap(x, empty ? '…' : t.text, 216).slice(0, 4);
  const y0 = 140 - (lines.length - 1) * 21;
  x.globalAlpha = empty ? 0.35 : done ? 0.45 : 1;
  lines.forEach((l, k) => {
    x.fillText(l, 128, y0 + k*42);
    if(done && !empty){ const w = x.measureText(l).width; x.fillRect(128 - w/2, y0 + k*42 - 12, w, 3); }
  });
  x.globalAlpha = 1; x.textAlign = 'left';
  v.tex.t.needsUpdate = true;
  v.sig = t.text + '|' + t.status;
}
export function createView(task){
  const tex = canvasTex(256, 256);
  const mesh = mk(new THREE.PlaneGeometry(KB.size, KB.size), new THREE.MeshStandardMaterial({ map:tex.t, roughness:0.95, side:THREE.DoubleSide }), false, false);
  mesh.userData.taskId = task.id;
  mesh.position.copy(STACK_POS); mesh.rotation.x = -PI/2; mesh.scale.setScalar(0.85);
  scene.add(mesh);
  const v = { task, mesh, tex, target:new THREE.Vector3(), rotZ:0, dragPos:new THREE.Vector3(), dragRotX:0, sig:'' };
  drawNote(v);
  return v;
}
export function killView(v, to){ v.target.copy(to || v.mesh.position); dying.push(v); }
function layout(){
  STATUS.forEach((st, ci) => {
    const list = kb.tasks.filter(t => t.status === st);
    const n = list.length, gap = n > 1 ? Math.min(0.125, 0.38 / (n - 1)) : 0.125;
    list.forEach((t, ri) => {
      const v = views.get(t.id); if(!v) return;
      const j = (Math.sin(t.id * 0.001) * 43758.5453) % 1;
      v.target.set(KB.x[ci] + j*0.015, KB.top - ri*gap, KB.z + ri*0.0012);
      v.rotZ = j * 0.07;
    });
  });
}
function syncViews(){
  const ids = new Set(kb.tasks.map(t => t.id)), created = [];
  views.forEach((v, id) => { if(!ids.has(id)){ views.delete(id); killView(v); } });
  kb.tasks.forEach(t => {
    let v = views.get(t.id);
    if(!v){ v = createView(t); views.set(t.id, v); created.push(v); }
    v.task = t;
    if(v.sig !== t.text + '|' + t.status) drawNote(v);
  });
  layout();
  if(!viewsReady) created.forEach(v => { v.mesh.position.copy(v.target); v.mesh.rotation.set(0, 0, v.rotZ); v.mesh.scale.setScalar(1); });
  viewsReady = true;
}
export function drawWallNotes(){ views.forEach(drawNote); drawHeads(); }
export function updateNotes(dt){
  const kf = Math.min(1, dt * 9), kd = Math.min(1, dt * 18);
  const step = v => {
    const m = v.mesh, dragged = ui.drag && ui.drag.view === v;
    m.position.lerp(dragged ? v.dragPos : v.target, dragged ? kd : kf);
    m.rotation.x += ((dragged ? v.dragRotX : 0) - m.rotation.x) * kd;
    m.rotation.z += ((dragged ? 0 : v.rotZ) - m.rotation.z) * kf;
    const s = dragged ? (ui.drag.overTrash ? 0.55 : 1.08) : ui.hoverNote === v.task.id ? 1.06 : 1;
    m.scale.setScalar(m.scale.x + (s - m.scale.x) * kf);
  };
  views.forEach(step);
  if(ui.drag && ui.drag.isNew) step(ui.drag.view);
  for(let i = dying.length - 1; i >= 0; i--){
    const v = dying[i];
    v.mesh.position.lerp(v.target, kf);
    v.mesh.scale.multiplyScalar(Math.max(0, 1 - dt * 5));
    if(v.mesh.scale.x < 0.04){ scene.remove(v.mesh); v.mesh.geometry.dispose(); v.mesh.material.dispose(); v.tex.t.dispose(); dying.splice(i, 1); }
  }
}
