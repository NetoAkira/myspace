/* iluminação por horário (automático, dia, fim de tarde, noite) e controles do topo */
import * as THREE from 'three';
import { LUZ } from '../core/visual-r128.js';
import { reduceMotion } from '../core/env.js';
import { store } from '../core/store.js';
import { ambient, hemi, scene, sun } from '../core/cena.js';
import { audio, sfx } from '../core/audio.js';
import { stepLamp } from '../objetos/luminaria.js';

function preset(o){ const r = {}; for(const k in o){ const v = o[k]; r[k] = typeof v === 'number' ? v : Array.isArray(v) ? new THREE.Vector3(v[0], v[1], v[2]) : new THREE.Color(v); } return r; }
function cloneP(p){ const r = {}; for(const k in p) r[k] = typeof p[k] === 'number' ? p[k] : p[k].clone(); return r; }
const PRESETS = {
  day:   preset({ skyTop:'#9ccbea', skyBot:'#eef4f2', hillA:'#a9c7a3', hillB:'#8fb28f', sunY:0.28, sunA:1, moonA:0, starA:0, lightsA:0, hemiSky:'#fff6ea', hemiGround:'#b9a48a', hemiI:0.72, ambI:0.12, sunColor:'#fff1dd', sunI:0.7, sunPos:[-1.6, 3.2, 2.2], lampI:0.35, bg:'#d8dde6', sat:1.04, con:1.03, vig:0.18, bloom:0.22, grain:1, shTint:[-0.01, 0.0, 0.03], hiTint:[0.03, 0.02, 0.0] }),
  dusk:  preset({ skyTop:'#7280b8', skyBot:'#f4ae88', hillA:'#86809a', hillB:'#676a85', sunY:0.66, sunA:1, moonA:0, starA:0.15, lightsA:0.5, hemiSky:'#ffd2bd', hemiGround:'#8f7c86', hemiI:0.48, ambI:0.08, sunColor:'#ffa77f', sunI:0.62, sunPos:[-3.2, 1.3, 1.4], lampI:0.85, bg:'#c9c0cc', sat:1.1, con:1.05, vig:0.26, bloom:0.4, grain:1, shTint:[0.0, -0.01, 0.05], hiTint:[0.06, 0.025, -0.02] }),
  night: preset({ skyTop:'#121831', skyBot:'#2f3b66', hillA:'#26304a', hillB:'#1b2338', sunY:0.9, sunA:0, moonA:1, starA:1, lightsA:1, hemiSky:'#8e9ad0', hemiGround:'#2c2a3a', hemiI:0.2, ambI:0.05, sunColor:'#a9b6ff', sunI:0.14, sunPos:[-2.2, 2.6, 1.2], lampI:1.6, bg:'#2a2d36', sat:0.96, con:1.07, vig:0.36, bloom:0.75, grain:1.2, shTint:[-0.01, 0.0, 0.06], hiTint:[0.06, 0.03, 0.0] })
};
export const amb = { mode:store.get('ambMode', 'auto'), cur:cloneP(PRESETS.day), target:PRESETS.day };
function phaseFor(mode){
  if(mode !== 'auto') return mode;
  const d = new Date(), h = d.getHours() + d.getMinutes()/60;
  return h >= 6.5 && h < 17 ? 'day' : h >= 17 && h < 19 ? 'dusk' : 'night';
}
export function applyMode(instant){ amb.target = PRESETS[phaseFor(amb.mode)]; if(instant) amb.cur = cloneP(amb.target); renderAmbUI(); }
export function stepAmb(dt){
  const k = reduceMotion ? 1 : 1 - Math.exp(-dt * 2.2), c = amb.cur, t = amb.target;
  for(const key in c){ if(typeof c[key] === 'number') c[key] += (t[key] - c[key]) * k; else c[key].lerp(t[key], k); }
  hemi.color.copy(c.hemiSky); hemi.groundColor.copy(c.hemiGround); hemi.intensity = c.hemiI * LUZ;
  ambient.intensity = c.ambI * LUZ; sun.color.copy(c.sunColor); sun.intensity = c.sunI * LUZ; sun.position.copy(c.sunPos);
  scene.background.copy(c.bg);
  stepLamp(dt, c.lampI);
}
const ambBtns = document.querySelectorAll('#ambience [data-amb]'), soundBtn = document.getElementById('soundBtn');
ambBtns.forEach(b => b.addEventListener('click', () => { amb.mode = b.dataset.amb; store.set('ambMode', amb.mode); applyMode(false); sfx('switch'); }));
soundBtn.addEventListener('click', () => { audio.sound = !audio.sound; store.set('sound', audio.sound); renderAmbUI(); sfx('switch'); });
function renderAmbUI(){
  ambBtns.forEach(b => b.classList.toggle('on', b.dataset.amb === amb.mode));
  soundBtn.setAttribute('aria-pressed', String(audio.sound));
  soundBtn.title = audio.sound ? 'Desligar sons da mesa' : 'Ligar sons da mesa';
}
setInterval(() => { if(amb.mode === 'auto') applyMode(false); }, 60000);
