/* correção de cor por horário; bloom e desfoque existem, mas ficam zerados em `grade` */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { pixelRatio, reduceMotion } from '../core/env.js';
import { ui } from '../core/estado.js';
import { camera, renderer, scene } from '../core/cena.js';
import { camLook } from '../core/camera.js';
import { showSteam } from '../objetos/caneca.js';
import { amb } from './ambiencia.js';

const GradeShader = {
  uniforms:{ tDiffuse:{ value:null }, res:{ value:new THREE.Vector2(1, 1) }, sat:{ value:1 }, con:{ value:1 }, vig:{ value:0.2 }, grain:{ value:0.04 }, shTint:{ value:new THREE.Vector3() }, hiTint:{ value:new THREE.Vector3() } },
  vertexShader:'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader:[
    'uniform sampler2D tDiffuse; uniform vec2 res; uniform float sat; uniform float con; uniform float vig; uniform float grain; uniform vec3 shTint; uniform vec3 hiTint;',
    'varying vec2 vUv;',
    'float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }',
    'float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f); return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y); }',
    'void main(){',
    '  vec3 col = texture2D(tDiffuse, vUv).rgb;',
    '  float l = dot(col, vec3(0.299, 0.587, 0.114));',
    '  col = mix(vec3(l), col, sat);',
    '  col = (col - 0.5) * con + 0.5;',
    '  col += shTint * (1.0 - smoothstep(0.0, 0.6, l));',
    '  col += hiTint * smoothstep(0.4, 1.0, l);',
    '  vec2 d = vUv - 0.5; d.x *= res.x / res.y;',
    '  col *= 1.0 - vig * smoothstep(0.25, 0.95, length(d));',
    '  vec2 px = vUv * res;',
    '  float paper = (hash(floor(px)) - 0.5) * 0.6 + (vnoise(px / 3.0) - 0.5) * 0.8 + (vnoise(px / 40.0) - 0.5) * 0.5;',
    '  col += paper * grain;',
    '  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);',
    '}'
  ].join('\n')
};
const grade = { bloom:0, dof:0, grain:0, vig:0, sat:1.05, con:0.9 };
const FX = { ok:false, ap:0.006, mb:0.006 };
try{
  const sz = renderer.getDrawingBufferSize(new THREE.Vector2());
  const rt = new THREE.WebGLRenderTarget(Math.max(1, sz.x), Math.max(1, sz.y), { samples:4 });
  FX.composer = new EffectComposer(renderer, rt);
  FX.composer.addPass(new RenderPass(scene, camera));
  FX.bokeh = new BokehPass(scene, camera, { focus:1.5, aperture:0.006, maxblur:0.006 });
  const bokehRender = FX.bokeh.render.bind(FX.bokeh);
  FX.bokeh.render = function(){ showSteam(false); bokehRender.apply(null, arguments); showSteam(true); };
  FX.composer.addPass(FX.bokeh);
  FX.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.3, 0.6, 0.86);
  FX.composer.addPass(FX.bloom);
  FX.grade = new ShaderPass(GradeShader);
  FX.composer.addPass(FX.grade);
  FX.ok = true;
}catch(e){ FX.ok = false; }
export function stepFX(dt){
  if(!FX.ok) return;
  const c = amb.cur, u = FX.grade.uniforms;
  u.sat.value = c.sat * grade.sat;
  u.con.value = c.con * grade.con;
  u.vig.value = c.vig * grade.vig;
  u.grain.value = 0.04 * c.grain * grade.grain;
  u.shTint.value.copy(c.shTint); u.hiTint.value.copy(c.hiTint);
  FX.bloom.strength = c.bloom * grade.bloom;
  FX.bloom.enabled = FX.bloom.strength > 0.001;
  const k = reduceMotion ? 1 : Math.min(1, dt * 3);
  FX.ap += ((ui.focused ? 0.03 : 0.006) * grade.dof - FX.ap) * k;
  FX.mb += ((ui.focused ? 0.012 : 0.006) - FX.mb) * k;
  FX.bokeh.enabled = FX.ap > 0.0002;
  FX.bokeh.uniforms['focus'].value = camera.position.distanceTo(camLook);
  FX.bokeh.uniforms['aperture'].value = FX.ap;
  FX.bokeh.uniforms['maxblur'].value = FX.mb;
}
export function resizeFX(w, h){
  if(!FX.ok) return;
  FX.composer.setPixelRatio(pixelRatio());
  FX.composer.setSize(w, h);
  FX.bokeh.uniforms['aspect'].value = w / h;
  FX.grade.uniforms.res.value.set(w, h);
}
export function renderFrame(dt){
  if(FX.ok) FX.composer.render(dt); else renderer.render(scene, camera);
}
