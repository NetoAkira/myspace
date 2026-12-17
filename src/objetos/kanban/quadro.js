/* títulos das colunas na parede, realce de coluna e bloco de post-its */
import * as THREE from 'three';
import { COL, scene } from '../../core/cena.js';
import { M, canvasTex, mk } from '../../core/formas.js';
import { tool } from '../../core/ferramentas.js';
import { KB, STATUS, STATUS_LABEL } from './config.js';

const headTexes = [];
export let colGlow;
export function drawHeads(){
  headTexes.forEach(({ tex, st }) => {
    const x = tex.ctx;
    x.fillStyle = '#fbf5e8'; x.fillRect(0, 0, 320, 96);
    x.fillStyle = '#3d3a4a'; x.font = '700 56px Caveat, cursive'; x.textAlign = 'center';
    x.fillText(STATUS_LABEL[st], 160, 68); x.textAlign = 'left';
    tex.t.needsUpdate = true;
  });
}
{
  const heads = new THREE.Group(); heads.position.set(0.12, KB.headY, -0.61);
  const tapes = [0xe4aaa3, 0xf1d99a, 0x93b39a];
  STATUS.forEach((st, i) => {
    const tex = canvasTex(320, 96); headTexes.push({ tex, st });
    const card = mk(new THREE.PlaneGeometry(0.2, 0.06), new THREE.MeshStandardMaterial({ map:tex.t, roughness:0.95 }), false, false);
    card.position.set(KB.x[i] - 0.12, 0, 0.002); card.rotation.z = [0.03, -0.02, 0.025][i]; heads.add(card);
    const tape = mk(new THREE.PlaneGeometry(0.075, 0.022), new THREE.MeshStandardMaterial({ color:tapes[i], transparent:true, opacity:0.8, roughness:0.9 }), false, false);
    tape.position.set(KB.x[i] - 0.12 + 0.005, 0.03, 0.003); tape.rotation.z = [-0.12, 0.1, -0.08][i]; heads.add(tape);
  });
  [-0.05, 0.29].forEach(x => {
    const line = new THREE.Mesh(new THREE.PlaneGeometry(0.003, 0.48), new THREE.MeshBasicMaterial({ color:0x3d3a4a, transparent:true, opacity:0.16 }));
    line.position.set(x - 0.12, -0.27, 0.001); heads.add(line);
  });
  drawHeads();
  tool('postits', heads);
  colGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.31, 0.56), new THREE.MeshBasicMaterial({ color:0xffffff, transparent:true, opacity:0.22, depthWrite:false }));
  colGlow.position.set(0, 1.07, -0.607); colGlow.visible = false; scene.add(colGlow);

  const stack = new THREE.Group(); stack.position.set(0.2, 0.75, -0.3); stack.rotation.y = 0.2;
  const block = mk(new THREE.BoxGeometry(0.1, 0.035, 0.1), M(COL.yellow)); block.position.y = 0.0175; stack.add(block);
  const sheet = mk(new THREE.BoxGeometry(0.1, 0.002, 0.1), M(0xfae79c)); sheet.position.y = 0.036; sheet.rotation.y = 0.12; stack.add(sheet);
  tool('stack', stack);
}
