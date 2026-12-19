import type { Dot } from './points';

export interface Pointer {
  x: number;
  y: number;
}

export const NO_POINTER: Pointer = { x: -1e5, y: -1e5 };

const SPRING = 0.09;
const PUSH = 1.1;

/**
 * One physics step: every dot is pulled home by a spring and pushed
 * gently away from the pointer inside `radius`. Returns the largest move in
 * pixels, so the caller can stop animating once the field is at rest.
 */
export function step(dots: Dot[], pointer: Pointer, radius: number): number {
  const r2 = radius * radius;
  let moved = 0;
  for (const dot of dots) {
    let fx = (dot.hx - dot.x) * SPRING;
    let fy = (dot.hy - dot.y) * SPRING;
    const dx = dot.x - pointer.x;
    const dy = dot.y - pointer.y;
    const q = dx * dx + dy * dy;
    if (q < r2 && q > 0.01) {
      const f = ((1 - q / r2) * PUSH) / Math.sqrt(q);
      fx += dx * f;
      fy += dy * f;
    }
    dot.x += fx;
    dot.y += fy;
    moved = Math.max(moved, Math.abs(fx), Math.abs(fy));
  }
  return moved;
}
