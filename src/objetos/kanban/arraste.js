/* arrastar post-its: do bloco pra parede, entre colunas e pra lixeira */
import * as THREE from 'three';
import { PI } from '../../core/env.js';
import { ui } from '../../core/estado.js';
import { renderer } from '../../core/cena.js';
import { ray } from '../../core/camera.js';
import { sfx } from '../../core/audio.js';
import { TRASH, addTrash } from '../lixeira.js';
import { KB, STACK_POS, STATUS } from './config.js';
import { colGlow } from './quadro.js';
import { createView, kb, killView, saveTasks, views } from './tarefas.js';
import { finishEdit, startEdit } from './edicao.js';

const tip = document.getElementById('tip');
const tmpV = new THREE.Vector3();
const wallPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0.6);
const deskPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.79);
/* zona da lixeira: ela própria e uma faixa acima da boca, medida no plano vertical que passa por ela */
const trashPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -TRASH.z);
const TRASH_ZONE = { halfW:0.12, above:0.45 };
function overTrashZone(){
  if(ray.ray.intersectPlane(trashPlane, tmpV) && Math.abs(tmpV.x - TRASH.x) < TRASH_ZONE.halfW
    && tmpV.y > TRASH.y && tmpV.y < TRASH.y + TRASH_ZONE.above) return true;
  return !!ray.ray.intersectPlane(deskPlane, tmpV) && Math.hypot(tmpV.x - TRASH.x, tmpV.z - TRASH.z) < 0.15;
}
function colFromX(x){ return x < -0.05 ? 0 : x < 0.29 ? 1 : 2; }
export function startDrag(p){
  finishEdit();
  let task, view;
  if(p.type === 'new'){
    task = { id:Date.now(), text:'', status:'todo' };
    view = createView(task);
  } else {
    task = kb.tasks.find(t => t.id === p.id); view = views.get(p.id);
    if(!task || !view) return;
  }
  view.dragPos.copy(view.mesh.position); view.dragRotX = view.mesh.rotation.x;
  ui.drag = { task, view, isNew:p.type === 'new', over:null, col:0, dropY:0, overTrash:false };
  ui.hoverNote = null; tip.classList.remove('on');
  sfx('paper');
}
export function updateDrag(){
  const v = ui.drag.view;
  if(overTrashZone()){
    ui.drag.over = 'desk'; ui.drag.overTrash = true;
    v.dragPos.set(TRASH.x, 0.93, TRASH.z); v.dragRotX = -PI/2 + 0.25;
  } else if(ray.ray.intersectPlane(wallPlane, tmpV) && tmpV.y > 0.82 && Math.abs(tmpV.x) < 1.25){
    v.dragPos.set(tmpV.x, tmpV.y, -0.585); v.dragRotX = 0;
    ui.drag.over = 'wall'; ui.drag.col = colFromX(tmpV.x); ui.drag.dropY = tmpV.y; ui.drag.overTrash = false;
  } else if(ray.ray.intersectPlane(deskPlane, tmpV)){
    ui.drag.over = 'desk'; ui.drag.overTrash = false;
    v.dragPos.set(tmpV.x, 0.8, tmpV.z);
    v.dragRotX = -PI/2 + 0.25;
  }
  colGlow.visible = ui.drag.over === 'wall';
  if(colGlow.visible) colGlow.position.x = KB.x[ui.drag.col];
  ui.hovered = ui.drag.overTrash ? 'trash' : null;
  renderer.domElement.style.cursor = 'grabbing';
}
export function endDrag(cancel){
  const d = ui.drag; ui.drag = null; colGlow.visible = false; ui.hovered = null;
  const v = d.view;
  if(!cancel && d.overTrash){
    if(!d.isNew){ kb.tasks = kb.tasks.filter(t => t !== d.task); views.delete(d.task.id); }
    killView(v, TRASH.clone().add(new THREE.Vector3(0, 0.05, 0)));
    addTrash();
    sfx('crumple');
    if(!d.isNew) saveTasks();
    return;
  }
  if(!cancel && d.over === 'wall'){
    const st = STATUS[d.col];
    if(!d.isNew) kb.tasks = kb.tasks.filter(t => t !== d.task);
    d.task.status = st;
    const list = kb.tasks.filter(t => t.status === st);
    let before = null;
    for(const t of list){ const tv = views.get(t.id); if(tv && tv.target.y < d.dropY){ before = t; break; } }
    if(before) kb.tasks.splice(kb.tasks.indexOf(before), 0, d.task);
    else if(list.length) kb.tasks.splice(kb.tasks.indexOf(list[list.length - 1]) + 1, 0, d.task);
    else kb.tasks.push(d.task);
    if(d.isNew) views.set(d.task.id, v);
    sfx('stick');
    saveTasks();
    if(d.isNew) startEdit(d.task.id, true);
    return;
  }
  if(d.isNew) killView(v, STACK_POS.clone());
}
