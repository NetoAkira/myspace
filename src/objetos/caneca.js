import * as THREE from 'three';
import { PI } from '../core/env.js';
import { COL, scene } from '../core/cena.js';
import { M, SOFT, mk } from '../core/formas.js';

const MUG = new THREE.Vector3(0.82, 0.75, -0.06);
{
  const mug = new THREE.Group(); mug.position.copy(MUG);
  const cup = mk(new THREE.CylinderGeometry(0.045, 0.041, 0.1, 32), M(COL.mug)); cup.position.y = 0.05; mug.add(cup);
  const coffee = mk(new THREE.CircleGeometry(0.04, 32), M(0x7a5541, { roughness:0.3 }), false, false); coffee.rotation.x = -PI/2; coffee.position.y = 0.092; mug.add(coffee);
  const band = mk(new THREE.CylinderGeometry(0.0455, 0.0445, 0.018, 32), M(COL.sage)); band.position.y = 0.065; mug.add(band);
  const handle = mk(new THREE.TorusGeometry(0.026, 0.008, 10, 24, PI*1.3), M(COL.mug)); handle.position.set(0.048, 0.05, 0); handle.rotation.z = -PI*0.65; mug.add(handle);
  scene.add(mug);
}

/* vapor */
const steam = [];
for(let i = 0; i < 6; i++){
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map:SOFT, color:0xffffff, transparent:true, opacity:0, depthWrite:false }));
  scene.add(s); steam.push(s);
}
export function updateSteam(ts){
  steam.forEach((s, i) => {
    const p = (ts * 0.22 + i / steam.length) % 1;
    s.position.set(MUG.x + Math.sin(p*5 + i)*0.018, MUG.y + 0.1 + p*0.24, MUG.z + Math.cos(p*4 + i)*0.01);
    const sc = 0.03 + p*0.07; s.scale.set(sc, sc, 1);
    s.material.opacity = Math.sin(p * PI) * 0.3;
  });
}
export function showSteam(v){ steam.forEach(s => { s.visible = v; }); }
