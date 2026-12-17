import * as THREE from 'three';
import { PI, reduceMotion, isNarrow } from './env.js';
import { camera, renderer } from './cena.js';
import { ui } from './estado.js';

const OVERVIEW = { pos:new THREE.Vector3(0, 1.42, 1.05), look:new THREE.Vector3(0, 0.9, -0.22) };
const FOCUS = {
  clock:    { pos:new THREE.Vector3(-0.39, 1.0, 0.18),  look:new THREE.Vector3(-0.55, 0.93, -0.3) },
  player:   { pos:new THREE.Vector3(0.48, 1.18, 0.43),  look:new THREE.Vector3(0.5, 0.76, 0.18) },
  notebook: { pos:new THREE.Vector3(-0.06, 1.33, 0.55), look:new THREE.Vector3(-0.06, 0.76, 0.16) },
  postits:  { pos:new THREE.Vector3(0.12, 1.1, 0.5),  look:new THREE.Vector3(0.12, 1.08, -0.6) },
  window:   { pos:new THREE.Vector3(-0.66, 1.37, 0.2),  look:new THREE.Vector3(-0.74, 1.38, -0.6) }
};
export const camPos = OVERVIEW.pos.clone(), camLook = OVERVIEW.look.clone();
const goalPos = OVERVIEW.pos.clone(), goalLook = OVERVIEW.look.clone();
export const parallax = { x:0, y:0, tx:0, ty:0 };

/* campo de visão horizontal constante: telas estreitas enxergam a mesa inteira */
export function updateAspect(aspect){
  camera.aspect = aspect;
  const hfov = 74 * PI/180;
  camera.fov = Math.min(84, Math.max(45, 2 * Math.atan(Math.tan(hfov/2) / aspect) * 180/PI));
  camera.updateProjectionMatrix();
}
export function setGoal(name){
  if(!name){ goalPos.copy(OVERVIEW.pos); goalLook.copy(OVERVIEW.look); return; }
  const f = FOCUS[name];
  const pos = f.pos.clone(), look = f.look.clone();
  const dir = new THREE.Vector3().subVectors(look, pos);
  const d = dir.length(); dir.normalize();
  const right = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0,1,0)).normalize();
  const up = new THREE.Vector3().crossVectors(right, dir).normalize();
  const halfH = d * Math.tan(camera.fov * PI/360), halfW = halfH * camera.aspect;
  const shift = isNarrow() ? up.multiplyScalar(-halfH * 0.46) : right.multiplyScalar(halfW * 0.34);
  goalPos.copy(pos.add(shift)); goalLook.copy(look.add(shift));
}
export function updateCamera(dt){
  const k = reduceMotion ? 1 : 1 - Math.exp(-dt * 3.6);
  camPos.lerp(goalPos, k); camLook.lerp(goalLook, k);
  parallax.x += (parallax.tx - parallax.x) * Math.min(1, dt*3);
  parallax.y += (parallax.ty - parallax.y) * Math.min(1, dt*3);
  const amt = reduceMotion ? 0 : (ui.focused ? 0.012 : 0.09);
  camera.position.set(camPos.x + parallax.x*amt*0.35, camPos.y - parallax.y*amt*0.2, camPos.z);
  camera.lookAt(camLook.x + parallax.x*amt, camLook.y - parallax.y*amt*0.6, camLook.z);
}

/* raio do ponteiro */
export const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
export function setRay(e){
  const r = renderer.domElement.getBoundingClientRect();
  ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
}
