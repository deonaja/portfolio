import { loadGrid, type PortraitGrid } from './grid';
import { NO_POINTER, step, type Pointer } from './physics';
import { buildField, scatter, settle, type Field } from './points';
import { draw, useTokenColors, type Mode } from './render';

export type { Mode } from './render';

export interface PortraitOptions {
  readonly gridUrl: string;
  readonly initialMode: Mode;
  /** Portrait height as a share of the canvas height. */
  readonly portraitShare: number;
}

export interface PortraitController {
  setMode(mode: Mode): void;
  destroy(): void;
}

/** Wire the canvas: load the grid, keep the field sized to the canvas, run the loop only while visible. */
export async function mountPortrait(canvas: HTMLCanvasElement, options: PortraitOptions): Promise<PortraitController> {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context is unavailable');
  const grid: PortraitGrid = await loadGrid(options.gridUrl);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  useTokenColors(canvas);

  let field: Field = { dots: [], cell: 1, edgeThreshold: 1, cols: 0, lookup: new Int32Array(0) };
  let mode: Mode = options.initialMode;
  let pointer: Pointer = NO_POINTER;
  let width = 0;
  let height = 0;
  let frameId = 0;
  let running = false;
  let visible = true;
  /** Below this many pixels of movement per frame the field counts as at rest. */
  const REST = 0.03;

  const render = () => draw({ ctx, width, height, field, pointer, lensRadius: Math.min(190, width * 0.22) }, mode);

  function resize(): void {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    field = buildField(grid, { width, height, portraitShare: options.portraitShare }, field.dots);
    if (reduced.matches) {
      settle(field.dots);
      render();
    } else {
      wake();
    }
  }

  /** Animate until the dots are at rest, then idle until something wakes the field again. */
  function loop(): void {
    const moved = step(field.dots, pointer, Math.min(110, width * 0.14));
    // At rest the picture no longer changes until the pointer moves or the mode switches.
    if (moved < REST) {
      // With no pointer pushing, snap the last sub-pixel offsets home so traces stay straight.
      if (pointer === NO_POINTER) settle(field.dots);
      render();
      running = false;
      return;
    }
    render();
    frameId = requestAnimationFrame(loop);
  }

  function wake(): void {
    if (running || reduced.matches || !visible || document.hidden) return;
    running = true;
    frameId = requestAnimationFrame(loop);
  }

  function restart(): void {
    cancelAnimationFrame(frameId);
    running = false;
    if (reduced.matches) {
      settle(field.dots);
      render();
    } else {
      wake();
    }
  }

  const onPointerMove = (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    pointer = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    if (reduced.matches) render();
    else wake();
  };
  const onPointerLeave = () => {
    pointer = NO_POINTER;
    if (reduced.matches) render();
    else wake();
  };

  const resizeObserver = new ResizeObserver(resize);
  const visibilityObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    restart();
  });

  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerleave', onPointerLeave);
  document.addEventListener('visibilitychange', restart);
  reduced.addEventListener('change', restart);
  resizeObserver.observe(canvas);
  visibilityObserver.observe(canvas);
  resize();
  restart();

  return {
    setMode(next: Mode) {
      mode = next;
      if (reduced.matches) {
        render();
      } else {
        scatter(field.dots, field.cell * 10);
        wake();
      }
    },
    destroy() {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('visibilitychange', restart);
      reduced.removeEventListener('change', restart);
    },
  };
}
