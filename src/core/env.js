export const PI = Math.PI;
export const reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
export const pixelRatio = () => Math.min(window.devicePixelRatio || 1, 2);
export const isNarrow = () => innerWidth < 760;
