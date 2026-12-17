/* despertador e pomodoro */
import * as THREE from 'three';
import { PI } from '../core/env.js';
import { store } from '../core/store.js';
import { COL } from '../core/cena.js';
import { M, mk } from '../core/formas.js';
import { tool } from '../core/ferramentas.js';
import { chime, ensureAudio, sfx } from '../core/audio.js';
import { focus } from '../interacao/foco.js';

/* ---------- objeto 3D ---------- */
const clockParts = {};
{
  const g = new THREE.Group(); g.position.set(-0.55, 0.75, -0.3); g.rotation.y = 0.32;
  const body = new THREE.Group(); body.position.y = 0.175; body.rotation.x = -0.12; g.add(body);
  const shell = mk(new THREE.CylinderGeometry(0.14, 0.14, 0.065, 56), M(COL.sage)); shell.rotation.x = PI/2; body.add(shell);
  const face = mk(new THREE.CircleGeometry(0.122, 56), M(COL.paper), false, true); face.position.z = 0.0335; body.add(face);
  for(let i = 0; i < 12; i++){
    const a = i/12 * PI*2, big = i % 3 === 0;
    const t = mk(new THREE.BoxGeometry(0.006, big ? 0.02 : 0.011, 0.002), M(COL.ink), false, false);
    t.position.set(Math.sin(a)*0.093, Math.cos(a)*0.093, 0.035); t.rotation.z = -a; body.add(t);
  }
  const ringMat = new THREE.MeshBasicMaterial({ color:0xd9847b, side:THREE.DoubleSide });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.108, 0.118, 64, 1, PI/2 - PI*2, PI*2), ringMat);
  ring.position.z = 0.0345; body.add(ring);
  const hourPivot = new THREE.Group(); hourPivot.position.z = 0.037; body.add(hourPivot);
  const hour = mk(new THREE.BoxGeometry(0.011, 0.055, 0.003), M(COL.ink), true, false); hour.position.y = 0.024; hourPivot.add(hour);
  const minPivot = new THREE.Group(); minPivot.position.z = 0.04; body.add(minPivot);
  const min = mk(new THREE.BoxGeometry(0.007, 0.085, 0.003), M(COL.ink), true, false); min.position.y = 0.038; minPivot.add(min);
  const cap = mk(new THREE.CylinderGeometry(0.011, 0.011, 0.012, 20), M(COL.rose)); cap.rotation.x = PI/2; cap.position.z = 0.041; body.add(cap);
  [-1, 1].forEach(s => {
    const bell = mk(new THREE.SphereGeometry(0.042, 32, 16, 0, PI*2, 0, PI/2), M(COL.rose));
    bell.position.set(s*0.075, 0.115, 0); bell.rotation.z = -s*0.55; body.add(bell);
    const leg = mk(new THREE.CylinderGeometry(0.011, 0.014, 0.07, 12), M(COL.ink));
    leg.position.set(s*0.075, -0.135, -0.005); leg.rotation.z = s*0.45; body.add(leg);
  });
  const handle = mk(new THREE.TorusGeometry(0.05, 0.008, 10, 32, PI), M(COL.ink)); handle.position.y = 0.14; body.add(handle);
  Object.assign(clockParts, { ring, ringMat, hourPivot, minPivot });
  tool('clock', g);
}

/* ponteiros na hora real */
function updateHands(){
  const d = new Date();
  const mins = d.getMinutes() + d.getSeconds()/60;
  clockParts.minPivot.rotation.z = -mins/60 * PI*2;
  clockParts.hourPivot.rotation.z = -((d.getHours() % 12) + mins/60)/12 * PI*2;
}

/* ---------- pomodoro ---------- */
const T = { durations:store.get('durations', { focus:25, short:5, long:15 }), mode:'focus', running:false, endAt:0, remaining:0, cycles:0 };
const today = new Date().toISOString().slice(0, 10);
const cyc = store.get('cycles', { date:today, n:0 });
T.cycles = cyc.date === today ? cyc.n : 0;
T.remaining = T.durations.focus * 60000;
const timeEl = document.getElementById('time'), startBtn = document.getElementById('startBtn'),
      cyclesEl = document.getElementById('cycles'), chip = document.getElementById('chip'), chipText = document.getElementById('chipText');
const MODE_LABEL = { focus:'Foco', short:'Pausa', long:'Pausa longa' };
document.querySelectorAll('.tabs button').forEach(b => b.addEventListener('click', () => { T.mode = b.dataset.mode; resetTimer(); }));
startBtn.addEventListener('click', startPause);
document.getElementById('resetBtn').addEventListener('click', resetTimer);
chip.addEventListener('click', () => focus('clock'));
document.getElementById('toWindow').addEventListener('click', () => focus('window'));
['focus', 'short', 'long'].forEach(k => {
  const el = document.getElementById('d-' + k); el.value = T.durations[k];
  el.addEventListener('change', () => {
    const v = Math.max(1, Math.min(+el.max, Math.round(+el.value || 1))); el.value = v;
    T.durations[k] = v; store.set('durations', T.durations);
    if(!T.running && T.mode === k) resetTimer();
  });
});
export function startPause(){
  ensureAudio(); sfx('switch');
  if(T.running){ T.remaining = Math.max(0, T.endAt - Date.now()); T.running = false; }
  else { T.endAt = Date.now() + T.remaining; T.running = true; }
  renderTimer(true);
}
function resetTimer(){ T.running = false; T.remaining = T.durations[T.mode] * 60000; renderTimer(true); }
function tickTimer(){
  if(!T.running) return;
  T.remaining = T.endAt - Date.now();
  if(T.remaining <= 0){
    chime();
    if(T.mode === 'focus'){ T.cycles++; store.set('cycles', { date:today, n:T.cycles }); T.mode = T.cycles % 4 === 0 ? 'long' : 'short'; }
    else T.mode = 'focus';
    T.running = false; T.remaining = T.durations[T.mode] * 60000;
    renderTimer(true);
  }
}
function fmt(ms){ const s = Math.max(0, Math.ceil(ms / 1000)); return String(Math.floor(s/60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }
let lastText = '', lastFrac = -1;
export function renderTimer(force){
  const text = fmt(T.remaining);
  const total = T.durations[T.mode] * 60000;
  const active = T.running || T.remaining < total;
  if(text !== lastText || force){
    lastText = text;
    timeEl.textContent = text;
    chipText.textContent = text + ' ' + MODE_LABEL[T.mode] + (T.running ? '' : ' (pausado)');
    document.title = active ? text + ' · ' + MODE_LABEL[T.mode] : 'Mesa';
  }
  if(force){
    startBtn.textContent = T.running ? 'Pausar' : (T.remaining < total ? 'Continuar' : 'Iniciar');
    document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.mode === T.mode));
    cyclesEl.textContent = T.cycles === 1 ? '1 ciclo de foco hoje' : T.cycles + ' ciclos de foco hoje';
    chip.hidden = !active;
    chip.classList.toggle('break', T.mode !== 'focus');
    document.getElementById('toWindow').hidden = T.mode === 'focus';
    document.getElementById('windowSub').textContent = T.mode === 'focus'
      ? (T.running ? 'Você ainda está em foco. Que tal guardar a janela pra pausa?' : 'Na pausa, olhe pela janela de alguém em outro lugar do planeta.')
      : 'É hora da pausa. Olhe pela janela de alguém em outro lugar do planeta.';
    clockParts.ringMat.color.set(T.mode === 'focus' ? 0xd9847b : 0x6f9a78);
  }
  const frac = Math.max(0.0001, Math.min(1, T.remaining / total));
  if(Math.abs(frac - lastFrac) > 0.0015 || force){
    lastFrac = frac;
    const len = frac * PI * 2;
    clockParts.ring.geometry.dispose();
    clockParts.ring.geometry = new THREE.RingGeometry(0.108, 0.118, 64, 1, PI/2 - len, len);
  }
}

export function updateClock(){ tickTimer(); renderTimer(false); updateHands(); }
