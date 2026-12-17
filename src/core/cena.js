import * as THREE from 'three';
import { LUZ } from './visual-r128.js';
import { pixelRatio } from './env.js';

export const COL = {
  wall:0xd8dde6, desk:0xd6b088, sage:0x93b39a, rose:0xe4aaa3, paper:0xfbf5e8,
  ink:0x3d3a4a, cover:0x8c9fc2, terracotta:0xd99b82, leaf1:0x7fa684, leaf2:0x9cc29e,
  mug:0xf3e7d3, lamp:0xf1d99a, yellow:0xf6df84
};
const stage = document.getElementById('stage');
export const renderer = new THREE.WebGLRenderer({ antialias:true });
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
renderer.setPixelRatio(pixelRatio());
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.BasicShadowMap; // a suavização é feita em visual-r128.js
stage.appendChild(renderer.domElement);

export const scene = new THREE.Scene();
scene.background = new THREE.Color(COL.wall);
export const camera = new THREE.PerspectiveCamera(45, 1, 0.01, 20);

export const hemi = new THREE.HemisphereLight(0xfff6ea, 0xb9a48a, 0.72 * LUZ); scene.add(hemi);
export const ambient = new THREE.AmbientLight(0xffffff, 0.12 * LUZ); scene.add(ambient);
export const sun = new THREE.DirectionalLight(0xfff1dd, 0.7 * LUZ);
sun.position.set(-1.6, 3.2, 2.2);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left:-1.8, right:1.8, top:1.8, bottom:-1.8, near:0.5, far:8 });
sun.shadow.bias = -0.0006;
sun.shadow.radius = 4;
scene.add(sun);
