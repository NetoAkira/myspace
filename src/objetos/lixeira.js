import * as THREE from 'three';
import { PI } from '../core/env.js';
import { store } from '../core/store.js';
import { M, mk } from '../core/formas.js';
import { tool } from '../core/ferramentas.js';
import { NOTE_COLORS } from './kanban/config.js';

export const TRASH = new THREE.Vector3(0.7, 0.75, -0.43);
let trashBalls = [];
const trashGroup = new THREE.Group();
{
  const tg = trashGroup; tg.position.copy(TRASH);
  const binMat = M(0xc9c3dc, { side:THREE.DoubleSide });
  const bin = mk(new THREE.CylinderGeometry(0.068, 0.055, 0.13, 32, 1, true), binMat); bin.position.y = 0.065; tg.add(bin);
  const bottom = mk(new THREE.CircleGeometry(0.055, 32), binMat); bottom.rotation.x = -PI/2; bottom.position.y = 0.002; tg.add(bottom);
  const rim = mk(new THREE.TorusGeometry(0.068, 0.0045, 8, 40), M(0xb3acc9)); rim.rotation.x = PI/2; rim.position.y = 0.13; tg.add(rim);
  tool('trash', tg);
}
let trashed = store.get('trashed', 0);
export function renderTrashBalls(){
  trashBalls.forEach(b => trashGroup.remove(b)); trashBalls = [];
  for(let i = 0; i < Math.min(trashed, 5); i++){
    const b = mk(new THREE.IcosahedronGeometry(0.026, 0), M(new THREE.Color(NOTE_COLORS[i % 4]).getHex(), { flatShading:true }));
    const a = i * 2.4;
    b.position.set(Math.cos(a)*0.022, 0.03 + i*0.016, Math.sin(a)*0.022); b.rotation.set(i, i*2, i*3);
    trashGroup.add(b); trashBalls.push(b);
  }
}
export function addTrash(){ trashed++; store.set('trashed', trashed); renderTrashBalls(); }
