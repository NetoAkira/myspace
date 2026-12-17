import * as THREE from 'three';
import { PI } from '../core/env.js';
import { store } from '../core/store.js';
import { COL } from '../core/cena.js';
import { M, canvasTex, mk, rbox, wrap } from '../core/formas.js';
import { tool } from '../core/ferramentas.js';

/* ---------- objeto 3D ---------- */
const pageL = canvasTex(512, 724), pageR = canvasTex(512, 724);
{
  const g = new THREE.Group(); g.position.set(-0.06, 0.75, 0.2); g.rotation.y = 0.06;
  const cover = mk(rbox(0.53, 0.37, 0.01, 0.015), M(COL.cover)); cover.rotation.x = -PI/2; cover.position.y = 0.005; g.add(cover);
  [[-1, pageL], [1, pageR]].forEach(([s, tex]) => {
    const page = mk(new THREE.BoxGeometry(0.248, 0.012, 0.35), M(COL.paper)); page.position.set(s*0.127, 0.016, 0); g.add(page);
    const top = mk(new THREE.PlaneGeometry(0.248, 0.35), new THREE.MeshStandardMaterial({ map:tex.t, roughness:0.95 }), false, true);
    top.rotation.x = -PI/2; top.position.set(s*0.127, 0.0222, 0); g.add(top);
  });
  for(let i = 0; i < 9; i++){
    const ringM = mk(new THREE.TorusGeometry(0.012, 0.0022, 8, 20), M(0xb9b4c4, { metalness:0.3, roughness:0.4 }));
    ringM.position.set(0, 0.022, -0.15 + i*0.0375); ringM.rotation.y = PI/2; g.add(ringM);
  }
  const pen = new THREE.Group(); pen.position.set(0.31, 0.012, 0.02); pen.rotation.y = 0.35;
  const barrel = mk(new THREE.CylinderGeometry(0.0065, 0.0065, 0.15, 16), M(COL.sage)); barrel.rotation.x = PI/2; pen.add(barrel);
  const tip = mk(new THREE.ConeGeometry(0.0065, 0.022, 16), M(COL.ink)); tip.rotation.x = PI/2; tip.position.z = 0.086; pen.add(tip);
  g.add(pen);
  tool('notebook', g);
}

/* ---------- anotações ---------- */
const notesEl = document.getElementById('notes'), savedEl = document.getElementById('saved');
notesEl.value = store.get('notes', '');
let notesTimer = null;
notesEl.addEventListener('input', () => {
  clearTimeout(notesTimer);
  notesTimer = setTimeout(() => { store.set('notes', notesEl.value); drawPages(); savedEl.textContent = 'Salvo neste navegador.'; }, 250);
});
function drawPage(tex, lines, header){
  const x = tex.ctx;
  x.fillStyle = '#fbf6ec'; x.fillRect(0, 0, 512, 724);
  x.strokeStyle = 'rgba(120,150,190,.35)'; x.lineWidth = 2;
  for(let y = 140; y < 724; y += 42){ x.beginPath(); x.moveTo(0, y); x.lineTo(512, y); x.stroke(); }
  x.strokeStyle = 'rgba(217,132,123,.45)'; x.beginPath(); x.moveTo(62, 0); x.lineTo(62, 724); x.stroke();
  if(header){ x.fillStyle = '#3d3a4a'; x.font = '700 56px Caveat, cursive'; x.fillText(header, 78, 96); }
  x.font = '500 36px Caveat, cursive';
  lines.forEach((l, i) => {
    x.fillStyle = l.placeholder ? 'rgba(61,58,74,.4)' : '#3d3a4a';
    x.fillText(l.text, 78, 132 + i*42);
  });
  tex.t.needsUpdate = true;
}
export function drawPages(){
  const x = pageL.ctx; x.font = '500 36px Caveat, cursive';
  const raw = notesEl.value.trim();
  let lines = raw ? wrap(x, notesEl.value, 400).map(t => ({ text:t })) : [{ text:'Clique pra escrever…', placeholder:true }];
  const rows = 14;
  const d = new Date();
  drawPage(pageL, lines.slice(0, rows), d.getDate() + '/' + (d.getMonth() + 1));
  drawPage(pageR, lines.slice(rows, rows + 14).map(l => l), '');
}
