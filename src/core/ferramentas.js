/* registro dos objetos clicáveis da mesa */
import { scene } from './cena.js';

export const tools = {};
export function tool(name, group){ group.userData.tool = name; tools[name] = group; scene.add(group); return group; }

/* cresce de leve o objeto sob o mouse */
export function updateTools(dt, hovered){
  for(const k in tools){
    const target = hovered === k ? 1.045 : 1;
    const g = tools[k];
    g.scale.setScalar(g.scale.x + (target - g.scale.x) * Math.min(1, dt*12));
  }
}
