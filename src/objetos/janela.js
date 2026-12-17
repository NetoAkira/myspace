/* janela: céu conforme o horário, chuva conforme a estação do player */
import * as THREE from 'three';
import { PI, reduceMotion } from '../core/env.js';
import { canvasTex, M, mk } from '../core/formas.js';
import { tool } from '../core/ferramentas.js';
import { amb } from '../ambiencia/ambiencia.js';
import { music } from './player.js';

const win = canvasTex(512, 576);
const rainDrops = Array.from({ length:70 }, () => ({ x:Math.random()*512, y:Math.random()*600, l:14 + Math.random()*26, v:380 + Math.random()*320 }));
const beads = Array.from({ length:40 }, () => ({ x:Math.random()*512, y:Math.random()*576, r:1.5 + Math.random()*3 }));
const stars = Array.from({ length:60 }, () => ({ x:Math.random()*512, y:Math.random()*330, r:0.6 + Math.random()*1.6, p:Math.random()*6 }));
const GREY = new THREE.Color('#8d93a3');
{
  const g = new THREE.Group(); g.position.set(-0.74, 1.38, -0.6);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5625), new THREE.MeshBasicMaterial({ map:win.t }));
  glass.position.z = 0.004; g.add(glass);
  const fm = M(0xf7f2ea);
  [[0, 0.3, 0.58, 0.04, 0.03], [0, -0.3, 0.62, 0.035, 0.08], [-0.27, 0, 0.04, 0.64, 0.03], [0.27, 0, 0.04, 0.64, 0.03], [0, 0, 0.5, 0.016, 0.02], [0, 0, 0.016, 0.56, 0.02]].forEach(([x, y, w, h, d]) => {
    const b = mk(new THREE.BoxGeometry(w, h, d), fm); b.position.set(x, y, d/2); g.add(b);
  });
  tool('window', g);
}
function drawWindow(now, dtw){
  const x = win.ctx, P = amb.cur, rain = music.playing && music.station === 'chuva';
  const top = P.skyTop.clone(), bot = P.skyBot.clone();
  if(rain){ top.lerp(GREY, 0.45); bot.lerp(GREY, 0.45); }
  const g = x.createLinearGradient(0, 0, 0, 576);
  g.addColorStop(0, '#' + top.getHexString()); g.addColorStop(1, '#' + bot.getHexString());
  x.fillStyle = g; x.fillRect(0, 0, 512, 576);
  const dim = rain ? 0.3 : 1;
  if(P.starA > 0.01){
    x.fillStyle = '#ffffff';
    stars.forEach(s => { x.globalAlpha = P.starA * dim * (0.6 + 0.4*Math.sin(now/700 + s.p)); x.beginPath(); x.arc(s.x, s.y, s.r, 0, PI*2); x.fill(); });
    x.globalAlpha = 1;
  }
  if(P.sunA > 0.01){
    const sy = P.sunY * 576, a = P.sunA * dim;
    const rg = x.createRadialGradient(330, sy, 0, 330, sy, 120);
    rg.addColorStop(0, 'rgba(255,244,214,' + (0.95*a) + ')'); rg.addColorStop(0.3, 'rgba(255,216,170,' + (0.55*a) + ')'); rg.addColorStop(1, 'rgba(255,216,170,0)');
    x.fillStyle = rg; x.fillRect(0, 0, 512, 576);
  }
  if(P.moonA > 0.01){
    x.globalAlpha = P.moonA * (rain ? 0.35 : 1);
    x.fillStyle = '#f4f1e3'; x.beginPath(); x.arc(150, 120, 34, 0, PI*2); x.fill();
    x.fillStyle = '#' + top.clone().lerp(bot, 0.2).getHexString(); x.beginPath(); x.arc(167, 109, 30, 0, PI*2); x.fill();
    x.globalAlpha = 1;
  }
  const hA = '#' + P.hillA.getHexString(), hB = '#' + P.hillB.getHexString();
  x.fillStyle = hA; x.beginPath(); x.moveTo(0, 576); x.lineTo(0, 430); x.quadraticCurveTo(140, 360, 300, 420); x.quadraticCurveTo(420, 465, 512, 400); x.lineTo(512, 576); x.fill();
  [[96, 412], [258, 418], [408, 436]].forEach(([hx, hy]) => {
    x.fillStyle = hA; x.fillRect(hx, hy - 26, 30, 30);
    x.beginPath(); x.moveTo(hx - 4, hy - 26); x.lineTo(hx + 15, hy - 42); x.lineTo(hx + 34, hy - 26); x.fill();
    if(P.lightsA > 0.01){ x.fillStyle = 'rgba(255,212,140,' + P.lightsA + ')'; x.fillRect(hx + 11, hy - 18, 8, 8); }
  });
  x.fillStyle = hB; x.beginPath(); x.moveTo(0, 576); x.lineTo(0, 500); x.quadraticCurveTo(220, 440, 512, 510); x.lineTo(512, 576); x.fill();
  if(rain){
    x.strokeStyle = 'rgba(235,240,255,.45)'; x.lineWidth = 2;
    rainDrops.forEach(d => {
      if(!reduceMotion){ d.y += d.v * dtw; if(d.y > 600){ d.y = -30; d.x = Math.random()*512; } }
      x.beginPath(); x.moveTo(d.x, d.y); x.lineTo(d.x - 3, d.y + d.l); x.stroke();
    });
    x.fillStyle = 'rgba(235,240,255,.5)';
    beads.forEach(b => { x.beginPath(); x.arc(b.x, b.y, b.r, 0, PI*2); x.fill(); });
  }
  win.t.needsUpdate = true;
}

let winAcc = 1;
export function updateWindow(now, dt){
  winAcc += dt;
  if(winAcc > 1/24){ drawWindow(now, winAcc); winAcc = 0; }
}
