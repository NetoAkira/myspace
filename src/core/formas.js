/* construção de malhas, texturas em canvas e texto */
import * as THREE from 'three';

export const M = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color:c, roughness:0.86, metalness:0 }, o || {}));
export function mk(g, m, cast, recv){ const x = new THREE.Mesh(g, m); x.castShadow = cast !== false; x.receiveShadow = recv !== false; return x; }
function rrShape(w, h, r){
  const s = new THREE.Shape(), x = -w/2, y = -h/2;
  r = Math.min(r, w/2, h/2);
  s.moveTo(x+r, y); s.lineTo(x+w-r, y); s.quadraticCurveTo(x+w, y, x+w, y+r);
  s.lineTo(x+w, y+h-r); s.quadraticCurveTo(x+w, y+h, x+w-r, y+h);
  s.lineTo(x+r, y+h); s.quadraticCurveTo(x, y+h, x, y+h-r);
  s.lineTo(x, y+r); s.quadraticCurveTo(x, y, x+r, y);
  return s;
}
export function rbox(w, h, d, r, b){
  b = b == null ? Math.min(r, d/2) * 0.7 : b;
  const g = new THREE.ExtrudeGeometry(rrShape(w-2*b, h-2*b, Math.max(0.002, r-b)), {
    depth:Math.max(0.0005, d-2*b), bevelEnabled:true, bevelThickness:b, bevelSize:b, bevelSegments:3, curveSegments:10
  });
  g.center();
  return g;
}
export function canvasTex(w, h){
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4;
  return { c, ctx:c.getContext('2d'), t };
}
export function wrap(ctx, text, maxW){
  const out = [];
  String(text).split('\n').forEach(p => {
    if(!p.trim()){ out.push(''); return; }
    let line = '';
    p.split(/\s+/).forEach(w => {
      const t = line ? line + ' ' + w : w;
      if(ctx.measureText(t).width > maxW && line){ out.push(line); line = w; }
      else line = t;
    });
    out.push(line);
  });
  return out;
}
export function cylBetween(a, b, r, mat){
  const dir = new THREE.Vector3().subVectors(b, a), len = dir.length();
  const m = mk(new THREE.CylinderGeometry(r, r, len, 16), mat);
  m.position.copy(a).addScaledVector(dir, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), dir.normalize());
  return m;
}

/* mancha suave usada no vapor e nas sombras de contato */
function softTex(){
  const t = canvasTex(64, 64), x = t.ctx, g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.4, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64); t.t.needsUpdate = true; return t.t;
}
export const SOFT = softTex();
