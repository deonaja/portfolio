import { BACKGROUND, luminanceAt, type PortraitGrid } from './grid';

export interface Dot {
  /** Home position the dot springs back to. */
  readonly hx: number;
  readonly hy: number;
  /** Current position. */
  x: number;
  y: number;
  /** Darkness 0..1, drives dot size. */
  readonly d: number;
  /** Edge strength from the Sobel operator. */
  readonly e: number;
  /** Cell coordinates in the source grid. */
  readonly col: number;
  readonly row: number;
}

export interface Layout {
  readonly width: number;
  readonly height: number;
  /** Portrait height as a share of the canvas height. */
  readonly portraitShare: number;
}

export interface Field {
  readonly dots: Dot[];
  readonly cell: number;
  /** Edge strength at the 75th percentile: only stronger edges light up. */
  readonly edgeThreshold: number;
  /** Grid width, and grid cell index -> dot index (-1 for background). */
  readonly cols: number;
  readonly lookup: Int32Array;
}

/** The dot in the cell at (col, row), if the subject covers that cell. */
export function dotAt(field: Field, col: number, row: number): Dot | undefined {
  const k = field.lookup[row * field.cols + col];
  return k === undefined || k < 0 ? undefined : field.dots[k];
}

function sobel(grid: PortraitGrid, i: number): number {
  const w = grid.w;
  const L = (k: number) => luminanceAt(grid, k);
  const gx = L(i + 1 - w) + 2 * L(i + 1) + L(i + 1 + w) - L(i - 1 - w) - 2 * L(i - 1) - L(i - 1 + w);
  const gy = L(i - 1 + w) + 2 * L(i + w) + L(i + 1 + w) - L(i - 1 - w) - 2 * L(i - w) - L(i + 1 - w);
  return Math.hypot(gx, gy);
}

/** Lay the grid out bottom-centred on the canvas and build one dot per subject cell. */
export function buildField(grid: PortraitGrid, layout: Layout, previous: readonly Dot[] = []): Field {
  const portraitHeight = layout.height * layout.portraitShare;
  const cell = portraitHeight / grid.h;
  const ox = (layout.width - grid.w * cell) / 2;
  const oy = layout.height - portraitHeight;
  const dots: Dot[] = [];
  const lookup = new Int32Array(grid.w * grid.h).fill(-1);

  for (let y = 1; y < grid.h - 1; y++) {
    for (let x = 1; x < grid.w - 1; x++) {
      const i = y * grid.w + x;
      if (grid.data[i] === BACKGROUND) continue;
      const hx = ox + x * cell + cell / 2;
      const hy = oy + y * cell + cell / 2;
      const prev = previous[dots.length];
      lookup[i] = dots.length;
      dots.push({
        col: x,
        row: y,
        hx,
        hy,
        x: prev ? prev.x : hx + (Math.random() - 0.5) * layout.width * 0.6,
        y: prev ? prev.y : hy + (Math.random() - 0.5) * layout.height * 0.6,
        d: 0.1 + 0.9 * Math.pow(1 - luminanceAt(grid, i), 0.8),
        e: sobel(grid, i),
      });
    }
  }

  const edges = dots.map((dot) => dot.e).sort((a, b) => a - b);
  const edgeThreshold = edges[Math.floor(edges.length * 0.75)] ?? 1;
  return { dots, cell, edgeThreshold, cols: grid.w, lookup };
}

export function settle(dots: Dot[]): void {
  for (const dot of dots) {
    dot.x = dot.hx;
    dot.y = dot.hy;
  }
}

export function scatter(dots: Dot[], amount: number): void {
  for (const dot of dots) {
    dot.x += (Math.random() - 0.5) * amount;
    dot.y += (Math.random() - 0.5) * amount;
  }
}
