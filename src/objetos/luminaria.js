import * as THREE from 'three';
import { LUZ } from '../core/visual-r128.js';
import { reduceMotion } from '../core/env.js';
import { store } from '../core/store.js';
import { COL } from '../core/cena.js';
import { M, cylBetween, mk } from '../core/formas.js';
import { tool } from '../core/ferramentas.js';
import { sfx } from '../core/audio.js';

let lampLight, bulbMat;
{
  const lamp = new THREE.Group(); lamp.position.set(0.98, 0.75, -0.44); lamp.rotation.y = -1.05;
  const lampMat = M(COL.lamp, { roughness:0.55 });
  const base = mk(new THREE.CylinderGeometry(0.07, 0.08, 0.022, 32), lampMat); base.position.y = 0.011; lamp.add(base);
  const j1 = new THREE.Vector3(0, 0.02, 0), j2 = new THREE.Vector3(0, 0.36, -0.04), j3 = new THREE.Vector3(0, 0.44, 0.22);
  lamp.add(cylBetween(j1, j2, 0.008, lampMat)); lamp.add(cylBetween(j2, j3, 0.008, lampMat));
  const knuckle = mk(new THREE.SphereGeometry(0.014, 16, 12), lampMat); knuckle.position.copy(j2); lamp.add(knuckle);
  const shade = mk(new THREE.ConeGeometry(0.07, 0.1, 32, 1, true), M(COL.lamp, { roughness:0.55, side:THREE.DoubleSide }));
  shade.position.set(0, 0.41, 0.25); shade.rotation.x = 0.45; lamp.add(shade);
  bulbMat = new THREE.MeshBasicMaterial({ color:0xfff3d6 });
  const bulb = mk(new THREE.SphereGeometry(0.024, 16, 12), bulbMat, false, false);
  bulb.position.set(0, 0.375, 0.265); lamp.add(bulb);
  lampLight = new THREE.PointLight(0xffd9a8, 0.6 * LUZ, 2.8, 2); lampLight.position.set(0, 0.34, 0.29);
  lampLight.castShadow = true; lampLight.shadow.mapSize.set(512, 512);
  lampLight.shadow.camera.near = 0.02; lampLight.shadow.camera.far = 3; lampLight.shadow.bias = -0.002;
  lamp.add(lampLight);
  tool('lamp', lamp);
}

const BULB_ON = new THREE.Color(0xfff3d6), BULB_OFF = new THREE.Color(0x8f887a);
const state = { on:store.get('lampOn', true), level:0 };
state.level = state.on ? 1 : 0;
export function toggleLamp(){ state.on = !state.on; store.set('lampOn', state.on); sfx('switch'); }
export function stepLamp(dt, intensity){
  state.level += ((state.on ? 1 : 0) - state.level) * (reduceMotion ? 1 : Math.min(1, dt * 10));
  lampLight.intensity = intensity * state.level * LUZ;
  bulbMat.color.copy(BULB_OFF).lerp(BULB_ON, state.level);
}
