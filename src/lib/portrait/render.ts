import type { Pointer } from './physics';
import { dotAt, type Dot, type Field } from './points';

export type Mode = 'circuit' | 'dots' | 'scan';

/** Canvas colours; mountPortrait replaces them with the CSS tokens of the page. */
export const COLORS = { ink: '#0E0F0F', accent: '#2E55FF' };

export function useTokenColors(el: Element): void {
  const style = getComputedStyle(el);
  COLORS.ink = style.getPropertyValue('--color-ink').trim() || COLORS.ink;
  COLORS.accent = style.getPropertyValue('--color-accent').trim() || COLORS.accent;
}
const TAU = Math.PI * 2;
const NO_LENS = -1e4;

export interface Frame {
  readonly ctx: CanvasRenderingContext2D;
  readonly width: number;
  readonly height: number;
  readonly field: Field;
  readonly pointer: Pointer;
  readonly lensRadius: number;
}

/** 1 at the pointer, falling to 0 at the lens edge; 0 when no pointer is over the canvas. */
function lens(dot: Dot, frame: Frame): number {
  if (frame.pointer.x < NO_LENS) return 0;
  const dx = dot.hx - frame.pointer.x;
  const dy = dot.hy - frame.pointer.y;
  return Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / frame.lensRadius);
}

/* ---------------------------------------------------------------- circuit */

/** Cells at least this dark become traces; lighter ones become pads; the brightest stay empty. */
const TRACE_DARK = 0.5;
const PAD_MIN = 0.25;
const ROW_STEP = 3;
/** Trace weights, thin to thick, chosen by how dark the run is. */
const WEIGHTS = [0.3, 0.46, 0.62] as const;

function weightIndex(darkness: number): number {
  if (darkness < 0.65) return 0;
  if (darkness < 0.82) return 1;
  return 2;
}

/** Deterministic per-cell hash, so the routing stays the same every frame. */
function hash(col: number, row: number): number {
  return (Math.imul(col, 73856093) ^ Math.imul(row, 19349663)) >>> 0;
}

interface CircuitPens {
  readonly traces: Path2D[];
  readonly litTraces: Path2D[];
  readonly pads: Path2D;
  readonly litPads: Path2D;
}

function newPens(): CircuitPens {
  return {
    traces: WEIGHTS.map(() => new Path2D()),
    litTraces: WEIGHTS.map(() => new Path2D()),
    pads: new Path2D(),
    litPads: new Path2D(),
  };
}

function pad(pens: CircuitPens, dot: Dot, frame: Frame, radius: number): void {
  const path = lens(dot, frame) > 0.1 ? pens.litPads : pens.pads;
  path.moveTo(dot.x + radius, dot.y);
  path.arc(dot.x, dot.y, radius, 0, TAU);
}

function segment(pens: CircuitPens, from: Dot, to: Dot, frame: Frame): void {
  const set = lens(from, frame) > 0.1 ? pens.litTraces : pens.traces;
  const path = set[weightIndex((from.d + to.d) / 2)];
  path.moveTo(from.x, from.y);
  path.lineTo(to.x, to.y);
}

/** A horizontal run of dark cells: one trace, thicker where the photo is darker, with a pad at each end. */
function traceRun(pens: CircuitPens, start: Dot, frame: Frame): void {
  const { field } = frame;
  let current = start;
  let next = dotAt(field, current.col + 1, current.row);
  while (next && next.d >= TRACE_DARK) {
    segment(pens, current, next, frame);
    current = next;
    next = dotAt(field, current.col + 1, current.row);
  }
  pad(pens, start, frame, field.cell * (0.3 + 0.2 * start.d));
  if (current !== start) pad(pens, current, frame, field.cell * (0.3 + 0.2 * current.d));
}

/** A sparse link down to the next trace row, with a 45 degree jog at the end. */
function link(pens: CircuitPens, dot: Dot, frame: Frame): void {
  const target = dotAt(frame.field, dot.col + 1, dot.row + ROW_STEP);
  if (!target || target.d < TRACE_DARK) return;
  const set = lens(dot, frame) > 0.1 ? pens.litTraces : pens.traces;
  const path = set[0];
  path.moveTo(dot.x, dot.y);
  path.lineTo(dot.x, target.y - frame.field.cell);
  path.lineTo(target.x, target.y);
}

/**
 * Circuit board: every third row of the portrait becomes PCB traces whose
 * weight follows the photo's darkness. Mid tones become pads sized by
 * darkness, and the brightest areas stay empty so the face still reads.
 */
function drawCircuit(frame: Frame): void {
  const { ctx, field } = frame;
  const pens = newPens();

  for (const dot of field.dots) {
    if (dot.row % ROW_STEP !== 0) continue;
    if (dot.d >= TRACE_DARK) {
      const left = dotAt(field, dot.col - 1, dot.row);
      if (!left || left.d < TRACE_DARK) traceRun(pens, dot, frame);
      if (hash(dot.col, dot.row) % 11 === 0) link(pens, dot, frame);
    } else if (dot.d >= PAD_MIN && dot.col % 2 === 0) {
      pad(pens, dot, frame, field.cell * (0.1 + 0.3 * dot.d));
    }
  }

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  WEIGHTS.forEach((w, i) => {
    ctx.lineWidth = Math.max(0.8, field.cell * w);
    ctx.strokeStyle = COLORS.ink;
    ctx.stroke(pens.traces[i]);
    ctx.strokeStyle = COLORS.accent;
    ctx.stroke(pens.litTraces[i]);
  });
  ctx.lineWidth = Math.max(0.8, field.cell * 0.18);
  ctx.strokeStyle = COLORS.ink;
  ctx.stroke(pens.pads);
  ctx.strokeStyle = COLORS.accent;
  ctx.stroke(pens.litPads);
}

/* ------------------------------------------------------------------- scan */

function drawScan(frame: Frame): void {
  const { ctx, field } = frame;
  const ink = new Path2D();
  const lit = new Path2D();
  for (const dot of field.dots) {
    const thickness = Math.max(0.6, dot.d * field.cell * 0.85);
    (lens(dot, frame) > 0.1 ? lit : ink).rect(dot.x - field.cell / 2, dot.y - thickness / 2, field.cell + 0.5, thickness);
  }
  ctx.fillStyle = COLORS.ink;
  ctx.fill(ink);
  ctx.fillStyle = COLORS.accent;
  ctx.fill(lit);
}

/* ------------------------------------------------------------------- dots */

/** Lens fade steps: dots inside the lens fade in a few batches instead of one colour per dot. */
const FADE_STEPS = 4;

/** Halftone dots; inside the lens, strong edges turn into a blue edge map. */
function drawDots(frame: Frame): void {
  const { ctx, field } = frame;
  const ink = new Path2D();
  const edges = new Path2D();
  const faded: Path2D[] = Array.from({ length: FADE_STEPS }, () => new Path2D());
  const size = field.cell * 0.7;

  for (const dot of field.dots) {
    const l = lens(dot, frame);
    if (l > 0 && dot.e >= field.edgeThreshold) {
      edges.rect(dot.x - size / 2, dot.y - size / 2, size, size);
      continue;
    }
    const r = dot.d * field.cell * (l > 0 ? 0.5 : 0.56);
    const path = l > 0 ? faded[Math.min(FADE_STEPS - 1, Math.floor(l * FADE_STEPS))] : ink;
    path.moveTo(dot.x + r, dot.y);
    path.arc(dot.x, dot.y, r, 0, TAU);
  }

  ctx.fillStyle = COLORS.ink;
  ctx.fill(ink);
  faded.forEach((path, i) => {
    const l = (i + 0.5) / FADE_STEPS;
    ctx.globalAlpha = 0.12 + 0.5 * (1 - l);
    ctx.fill(path);
  });
  ctx.globalAlpha = 1;
  ctx.fillStyle = COLORS.accent;
  ctx.fill(edges);
}

export function draw(frame: Frame, mode: Mode): void {
  frame.ctx.clearRect(0, 0, frame.width, frame.height);
  if (mode === 'circuit') drawCircuit(frame);
  else if (mode === 'scan') drawScan(frame);
  else drawDots(frame);
}
