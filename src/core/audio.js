/* contexto de áudio e sons de interação */
import { store } from './store.js';

export let actx = null, master = null;
export const audio = { volume:store.get('volume', 0.6), sound:store.get('sound', true) };

export function ensureAudio(){
  if(!actx){
    const AC = window.AudioContext || window.webkitAudioContext;
    if(!AC) return null;
    actx = new AC(); master = actx.createGain(); master.gain.value = audio.volume; master.connect(actx.destination);
  }
  if(actx.state === 'suspended') actx.resume();
  return actx;
}
export function setVolume(v){ audio.volume = v; store.set('volume', v); if(master) master.gain.value = v; }

let noiseShort = null;
export function sfx(kind){
  if(!audio.sound || !ensureAudio()) return;
  const t = actx.currentTime, out = actx.createGain(); out.gain.value = 0.9; out.connect(actx.destination);
  if(!noiseShort){ const len = Math.floor(actx.sampleRate * 0.5); noiseShort = actx.createBuffer(1, len, actx.sampleRate); const d = noiseShort.getChannelData(0); for(let i = 0; i < len; i++) d[i] = Math.random()*2 - 1; }
  const tone = (f1, f2, dur, vol) => { const o = actx.createOscillator(), g = actx.createGain(); o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.02); };
  const hiss = (f1, f2, dur, vol, q, delay) => { const t0 = t + (delay || 0), s = actx.createBufferSource(), b = actx.createBiquadFilter(), g = actx.createGain(); s.buffer = noiseShort; b.type = 'bandpass'; b.Q.value = q || 1; b.frequency.setValueAtTime(f1, t0); b.frequency.exponentialRampToValueAtTime(f2, t0 + dur); g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(vol, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur); s.connect(b).connect(g).connect(out); s.start(t0); s.stop(t0 + dur + 0.02); };
  if(kind === 'tok'){ tone(240, 140, 0.09, 0.16); hiss(1800, 900, 0.04, 0.12, 2); }
  else if(kind === 'back'){ tone(180, 120, 0.08, 0.1); }
  else if(kind === 'switch'){ hiss(4200, 3000, 0.025, 0.25, 3); hiss(3200, 2400, 0.025, 0.18, 3, 0.06); }
  else if(kind === 'paper'){ hiss(700, 3200, 0.18, 0.12, 0.8); }
  else if(kind === 'stick'){ tone(320, 200, 0.05, 0.08); hiss(2600, 1400, 0.05, 0.14, 1.5); }
  else if(kind === 'crumple'){ for(let i = 0; i < 6; i++) hiss(900 + Math.random()*2500, 600 + Math.random()*1500, 0.05 + Math.random()*0.05, 0.12, 1.2, i*0.045); tone(120, 70, 0.12, 0.12); }
}

export function chime(){
  if(!ensureAudio()) return;
  const t = actx.currentTime;
  [659.25, 880, 1318.5].forEach((f, i) => {
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t + i*0.22); g.gain.linearRampToValueAtTime(0.25, t + i*0.22 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + i*0.22 + 1.4);
    o.connect(g).connect(actx.destination); o.start(t + i*0.22); o.stop(t + i*0.22 + 1.5);
  });
}
