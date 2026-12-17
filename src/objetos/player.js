/* player de música e estações geradas com Web Audio */
import * as THREE from 'three';
import { PI } from '../core/env.js';
import { store } from '../core/store.js';
import { COL } from '../core/cena.js';
import { M, canvasTex, mk, rbox } from '../core/formas.js';
import { tool } from '../core/ferramentas.js';
import { actx, audio, ensureAudio, master, setVolume } from '../core/audio.js';

/* ---------- objeto 3D ---------- */
const playerScreen = canvasTex(256, 192);
{
  const g = new THREE.Group(); g.position.set(0.5, 0.75, 0.2); g.rotation.y = -0.28;
  const body = mk(rbox(0.13, 0.21, 0.026, 0.026), M(COL.rose, { roughness:0.6 }));
  body.rotation.x = -PI/2; body.position.y = 0.013; g.add(body);
  const screen = mk(new THREE.PlaneGeometry(0.1, 0.075), new THREE.MeshBasicMaterial({ map:playerScreen.t }), false, false);
  screen.rotation.x = -PI/2; screen.position.set(0, 0.0265, -0.045); g.add(screen);
  const wheel = mk(new THREE.CircleGeometry(0.039, 48), M(COL.paper, { roughness:0.5 }), false, false);
  wheel.rotation.x = -PI/2; wheel.position.set(0, 0.0265, 0.047); g.add(wheel);
  const center = mk(new THREE.CircleGeometry(0.014, 32), M(COL.rose, { roughness:0.6 }), false, false);
  center.rotation.x = -PI/2; center.position.set(0, 0.0268, 0.047); g.add(center);
  // fone
  const wire = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.01, -0.105), new THREE.Vector3(0.02, 0.004, -0.17), new THREE.Vector3(0.12, 0.004, -0.2),
    new THREE.Vector3(0.2, 0.004, -0.12), new THREE.Vector3(0.17, 0.004, -0.02)
  ]);
  g.add(mk(new THREE.TubeGeometry(wire, 40, 0.0025, 6), M(COL.paper), true, false));
  [[0.17, -0.02], [0.2, -0.05]].forEach(p => {
    const bud = mk(new THREE.SphereGeometry(0.012, 16, 12), M(COL.paper)); bud.position.set(p[0], 0.01, p[1]); g.add(bud);
  });
  tool('player', g);
}

/* ---------- estações ---------- */
export const music = { station:store.get('station', 'acordes'), playing:false, bus:null, sources:[], timers:[] };
function noiseSrc(kind){
  const len = actx.sampleRate * 4, b = actx.createBuffer(1, len, actx.sampleRate), d = b.getChannelData(0);
  let last = 0;
  for(let i = 0; i < len; i++){
    const w = Math.random()*2 - 1;
    if(kind === 'brown'){ last = (last + 0.02*w) / 1.02; d[i] = last * 3.5; } else d[i] = w;
  }
  const s = actx.createBufferSource(); s.buffer = b; s.loop = true; s.start(); music.sources.push(s);
  return s;
}
function filt(type, f){ const x = actx.createBiquadFilter(); x.type = type; x.frequency.value = f; return x; }
function gain(v){ const g = actx.createGain(); g.gain.value = v; return g; }
const STATIONS = [
  { id:'acordes', name:'Acordes calmos', desc:'Piano suave em loop' },
  { id:'chuva',   name:'Chuva na janela', desc:'Chuva fina e constante' },
  { id:'marrom',  name:'Ruído marrom', desc:'Grave e uniforme, bom pra foco' }
];
function startStation(){
  if(!ensureAudio()) return;
  stopStation(true);
  const bus = actx.createGain(); bus.gain.setValueAtTime(0, actx.currentTime); bus.gain.linearRampToValueAtTime(1, actx.currentTime + 1.2); bus.connect(master);
  music.bus = bus;
  const st = music.station;
  if(st === 'chuva'){
    noiseSrc('white').connect(filt('highpass', 700)).connect(filt('lowpass', 5200)).connect(gain(0.16)).connect(bus);
    noiseSrc('brown').connect(filt('lowpass', 500)).connect(gain(0.45)).connect(bus);
  } else if(st === 'marrom'){
    noiseSrc('brown').connect(filt('lowpass', 900)).connect(gain(0.9)).connect(bus);
  } else {
    const lp = filt('lowpass', 1400), delay = actx.createDelay(1), fb = gain(0.35), wet = gain(0.32);
    delay.delayTime.value = 0.38;
    lp.connect(bus); lp.connect(delay); delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(bus);
    noiseSrc('white').connect(filt('highpass', 3000)).connect(gain(0.006)).connect(bus);
    const chords = [[220,261.63,329.63,392],[174.61,220,261.63,329.63],[196,246.94,293.66,349.23],[164.81,207.65,246.94,329.63]];
    let i = 0;
    const play = () => {
      if(!music.playing) return;
      const t = actx.currentTime;
      chords[i % 4].forEach((f, k) => {
        [-4, 4].forEach(det => {
          const o = actx.createOscillator(); o.type = k === 0 ? 'sine' : 'triangle';
          o.frequency.value = k === 0 ? f/2 : f; o.detune.value = det;
          const g = actx.createGain();
          g.gain.setValueAtTime(0.0001, t + k*0.12);
          g.gain.linearRampToValueAtTime(k === 0 ? 0.07 : 0.035, t + k*0.12 + 0.05);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 5.2);
          o.connect(g).connect(lp); o.start(t + k*0.12); o.stop(t + 5.4);
        });
      });
      i++;
    };
    music.playing = true; play();
    music.timers.push(setInterval(play, 4800));
  }
  music.playing = true;
  renderMusic();
}
function stopStation(silent){
  music.timers.forEach(clearInterval); music.timers = [];
  const bus = music.bus, srcs = music.sources;
  music.sources = []; music.bus = null;
  if(bus && actx){
    bus.gain.cancelScheduledValues(actx.currentTime);
    bus.gain.setValueAtTime(bus.gain.value, actx.currentTime);
    bus.gain.linearRampToValueAtTime(0, actx.currentTime + 0.4);
    setTimeout(() => { srcs.forEach(s => { try{ s.stop(); }catch(e){} }); try{ bus.disconnect(); }catch(e){} }, 500);
  }
  music.playing = false;
  if(!silent) renderMusic();
}

/* ---------- painel e telinha ---------- */
const stationsEl = document.getElementById('stations'), playBtn = document.getElementById('playBtn'), volEl = document.getElementById('vol');
STATIONS.forEach(s => {
  const b = document.createElement('button'); b.className = 'station'; b.dataset.id = s.id;
  b.innerHTML = '<span>' + s.name + '<small>' + s.desc + '</small></span><span aria-hidden="true"></span>';
  b.addEventListener('click', () => { music.station = s.id; store.set('station', s.id); startStation(); });
  stationsEl.appendChild(b);
});
playBtn.addEventListener('click', () => { music.playing ? stopStation() : startStation(); });
volEl.value = audio.volume;
volEl.addEventListener('input', () => { setVolume(+volEl.value); drawScreen(); });
export function renderMusic(){
  playBtn.textContent = music.playing ? 'Pausar' : 'Tocar';
  stationsEl.querySelectorAll('.station').forEach(b => {
    const on = b.dataset.id === music.station;
    b.classList.toggle('on', on);
    b.lastChild.textContent = on && music.playing ? '♪' : '';
  });
  drawScreen();
}
export function drawScreen(time){
  const x = playerScreen.ctx, st = STATIONS.find(s => s.id === music.station);
  x.fillStyle = '#34423a'; x.fillRect(0, 0, 256, 192);
  x.fillStyle = '#d6ecd0';
  x.font = '800 22px Nunito, sans-serif'; x.fillText(st.name, 16, 42);
  x.font = '600 17px Nunito, sans-serif'; x.globalAlpha = 0.75;
  x.fillText(music.playing ? 'tocando' : 'pausado', 16, 68); x.globalAlpha = 1;
  const t = (time || 0) / 1000;
  for(let i = 0; i < 14; i++){
    const h = music.playing ? 10 + Math.abs(Math.sin(t*3 + i*0.9) * Math.cos(t*1.7 + i*0.4)) * 52 : 6;
    x.fillRect(16 + i*16, 160 - h, 10, h);
  }
  x.globalAlpha = 0.35; x.fillRect(16, 174, 224, 5); x.globalAlpha = 1;
  x.fillRect(16, 174, 224 * audio.volume, 5);
  playerScreen.t.needsUpdate = true;
}

let screenAcc = 0;
export function updateScreen(now, dt){
  screenAcc += dt;
  if(music.playing && screenAcc > 0.12){ screenAcc = 0; drawScreen(now); }
}
