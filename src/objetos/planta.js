import * as THREE from 'three';
import { reduceMotion } from '../core/env.js';
import { COL, scene } from '../core/cena.js';
import { M, mk } from '../core/formas.js';

const plantFoliage = new THREE.Group();
{
  const plant = new THREE.Group(); plant.position.set(-0.98, 0.75, -0.34);
  const pot = mk(new THREE.CylinderGeometry(0.075, 0.058, 0.12, 32), M(COL.terracotta)); pot.position.y = 0.06; plant.add(pot);
  const rim = mk(new THREE.CylinderGeometry(0.082, 0.082, 0.022, 32), M(COL.terracotta)); rim.position.y = 0.115; plant.add(rim);
  const leaves = [[0,0.2,0,0.075],[0.05,0.27,0.02,0.055],[-0.05,0.25,-0.02,0.06],[0.01,0.33,-0.01,0.045],[-0.03,0.17,0.05,0.05],[0.06,0.18,-0.04,0.045]];
  plantFoliage.position.y = 0.12; plant.add(plantFoliage);
  leaves.forEach((l, i) => {
    const leaf = mk(new THREE.IcosahedronGeometry(l[3], 1), M(i % 2 ? COL.leaf1 : COL.leaf2, { flatShading:true }));
    leaf.position.set(l[0], l[1] - 0.12, l[2]); plantFoliage.add(leaf);
  });
  scene.add(plant);
}

/* balanço leve das folhas */
export function updatePlant(ts){
  if(!reduceMotion){ plantFoliage.rotation.z = Math.sin(ts*0.7)*0.025; plantFoliage.rotation.x = Math.sin(ts*0.5 + 1)*0.018; }
}
