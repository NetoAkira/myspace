/* parede, quadro, mesa e sombras de contato */
import * as THREE from 'three';
import { PI } from '../core/env.js';
import { COL, scene } from '../core/cena.js';
import { M, SOFT, canvasTex, mk, rbox } from '../core/formas.js';

/* parede e quadro */
const wall = mk(new THREE.PlaneGeometry(8, 5), M(COL.wall), false, true);
wall.position.set(0, 1.6, -0.62); scene.add(wall);

{
  const f = canvasTex(320, 400), x = f.ctx;
  x.fillStyle = '#f4eee3'; x.fillRect(0,0,320,400);
  x.fillStyle = '#c9d6c6'; x.beginPath(); x.ellipse(160, 420, 260, 170, 0, 0, PI*2); x.fill();
  x.fillStyle = '#a8c0a6'; x.beginPath(); x.ellipse(40, 440, 180, 150, 0, 0, PI*2); x.fill();
  x.fillStyle = '#e9b4a9'; x.beginPath(); x.arc(205, 150, 52, 0, PI*2); x.fill();
  f.t.needsUpdate = true;
  const g = new THREE.Group(); g.position.set(0.88, 1.22, -0.6);
  const border = mk(rbox(0.36, 0.44, 0.02, 0.01), M(0xf7f2ea)); g.add(border);
  const art = mk(new THREE.PlaneGeometry(0.3, 0.38), new THREE.MeshStandardMaterial({ map:f.t, roughness:0.9 }), false, false);
  art.position.z = 0.011; g.add(art);
  scene.add(g);
}

/* mesa */
{
  const tex = canvasTex(1024, 512), x = tex.ctx;
  x.fillStyle = '#d6b088'; x.fillRect(0,0,1024,512);
  for(let i = 0; i < 90; i++){
    x.strokeStyle = 'rgba(150,105,65,' + (0.04 + Math.random()*0.06) + ')';
    x.lineWidth = 1 + Math.random()*2;
    const y = Math.random()*512;
    x.beginPath(); x.moveTo(0, y);
    for(let px = 0; px <= 1024; px += 64) x.lineTo(px, y + Math.sin(px/140 + i)*6);
    x.stroke();
  }
  tex.t.needsUpdate = true;
  const top = mk(rbox(2.5, 1.24, 0.07, 0.05), M(0xffffff, { map:tex.t }));
  top.rotation.x = -PI/2; top.position.set(0, 0.715, 0); scene.add(top);
}

/* sombras de contato: manchas suaves sob cada objeto, no espírito de ilustração */
[[-0.55, -0.3, 0.36, 0.15, 0.32, 0.4], [0.5, 0.2, 0.2, 0.29, -0.28, 0.35], [-0.06, 0.2, 0.62, 0.46, 0.06, 0.28],
 [0.2, -0.3, 0.17, 0.17, 0.2, 0.4], [0.82, -0.06, 0.15, 0.15, 0, 0.45], [-0.98, -0.34, 0.21, 0.21, 0, 0.45], [0.98, -0.44, 0.21, 0.21, 0, 0.4], [0.7, -0.43, 0.19, 0.19, 0, 0.45]
].forEach(([x, z, w, d, ry, op]) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map:SOFT, color:0x3a2c3a, transparent:true, opacity:op, depthWrite:false }));
  m.rotation.set(-PI/2, 0, ry); m.position.set(x, 0.7512, z); m.renderOrder = 1; scene.add(m);
});
