/**
 * Project thumbnails in the hero's language: each thumbnail is drawn as a
 * halftone of dots. Image thumbnails resolve to the real picture on hover or
 * focus (CSS crossfade); figure thumbnails (a number) light up blue.
 */

const CELL = 7;
const INK = '#0E0F0F';
const ACCENT = '#2E55FF';
const TAU = Math.PI * 2;

/** Luminance 0..1 for every cell of a source drawn at cols x rows. */
function sampleSource(draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void, cols: number, rows: number): Float32Array {
  const off = document.createElement('canvas');
  off.width = cols;
  off.height = rows;
  const ctx = off.getContext('2d', { willReadFrequently: true });
  if (!ctx) return new Float32Array(cols * rows).fill(1);
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, cols, rows);
  draw(ctx, cols, rows);
  const px = ctx.getImageData(0, 0, cols, rows).data;
  const lum = new Float32Array(cols * rows);
  for (let i = 0; i < lum.length; i++) {
    lum[i] = (0.2126 * px[i * 4] + 0.7152 * px[i * 4 + 1] + 0.0722 * px[i * 4 + 2]) / 255;
  }
  return lum;
}

/** Stretch luminance between the 3rd and 97th percentile so pale screenshots still read as dots. */
function stretch(lum: Float32Array): Float32Array {
  const sorted = Array.from(lum).sort((a, b) => a - b);
  const lo = sorted[Math.floor(sorted.length * 0.03)] ?? 0;
  const hi = sorted[Math.floor(sorted.length * 0.97)] ?? 1;
  const span = Math.max(0.05, hi - lo);
  return lum.map((v) => Math.min(1, Math.max(0, (v - lo) / span)));
}

function coverImage(img: HTMLImageElement) {
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const dw = img.naturalWidth * scale;
    ctx.drawImage(img, (w - dw) / 2, 0, dw, img.naturalHeight * scale);
  };
}

function figureText(text: string) {
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = '#000';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    let size = h * 0.72;
    ctx.font = `600 ${size}px "Geist Variable", sans-serif`;
    const width = ctx.measureText(text).width;
    if (width > w * 0.86) size *= (w * 0.86) / width;
    ctx.font = `600 ${size}px "Geist Variable", sans-serif`;
    ctx.fillText(text, w / 2, h / 2 + size * 0.04);
  };
}

function paint(canvas: HTMLCanvasElement, lum: Float32Array, cols: number, rows: number, color: string): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const darkness = 1 - lum[y * cols + x];
      if (darkness < 0.06) continue;
      const r = Math.pow(darkness, 0.85) * CELL * 0.52;
      const cx = x * CELL + CELL / 2;
      const cy = y * CELL + CELL / 2;
      ctx.moveTo(cx + r, cy);
      ctx.arc(cx, cy, r, 0, TAU);
    }
  }
  ctx.fill();
}

async function render(thumb: HTMLElement): Promise<void> {
  const canvas = thumb.querySelector('canvas');
  if (!canvas) return;
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!width || !height) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  canvas.getContext('2d')?.setTransform(dpr, 0, 0, dpr, 0, 0);

  const cols = Math.floor(width / CELL);
  const rows = Math.floor(height / CELL);
  const img = thumb.querySelector('img');
  const figure = thumb.dataset.figure;

  if (img) {
    if (!img.complete) {
      await new Promise<void>((resolve) => {
        img.addEventListener('load', () => resolve(), { once: true });
        img.addEventListener('error', () => resolve(), { once: true });
      });
    }
    if (img.naturalWidth === 0) return;
    paint(canvas, stretch(sampleSource(coverImage(img), cols, rows)), cols, rows, INK);
    thumb.dataset.painted = 'true';
  } else if (figure) {
    // Canvas text does not request a font by itself, so load Geist before sampling.
    await document.fonts.load('600 48px "Geist Variable"').catch(() => undefined);
    const lum = sampleSource(figureText(figure), cols, rows);
    const state = { lum, cols, rows, color: INK };
    figures.set(thumb, state);
    paint(canvas, lum, cols, rows, state.color);
    thumb.dataset.painted = 'true';
    bindFigureHover(thumb, canvas);
  }
}

interface FigureState {
  lum: Float32Array;
  cols: number;
  rows: number;
  color: string;
}

/** Latest sampling per figure thumbnail, so hover repaints match the current size. */
const figures = new WeakMap<HTMLElement, FigureState>();

function bindFigureHover(thumb: HTMLElement, canvas: HTMLCanvasElement): void {
  const host = thumb.closest<HTMLElement>('[data-thumb-host]') ?? thumb;
  if (host.dataset.thumbBound) return;
  host.dataset.thumbBound = 'true';
  const set = (color: string) => () => {
    const state = figures.get(thumb);
    if (!state) return;
    state.color = color;
    paint(canvas, state.lum, state.cols, state.rows, color);
  };
  host.addEventListener('pointerenter', set(ACCENT));
  host.addEventListener('pointerleave', set(INK));
  host.addEventListener('focusin', set(ACCENT));
  host.addEventListener('focusout', set(INK));
}

/** Render every thumbnail once it is near the viewport, and again when it resizes. */
export function mountThumbs(root: ParentNode = document): void {
  const thumbs = Array.from(root.querySelectorAll<HTMLElement>('[data-thumb]'));
  const seen = new WeakSet<HTMLElement>();
  const resize = new ResizeObserver((entries) => {
    for (const entry of entries) if (seen.has(entry.target as HTMLElement)) void render(entry.target as HTMLElement);
  });
  const reveal = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const thumb = entry.target as HTMLElement;
        reveal.unobserve(thumb);
        seen.add(thumb);
        void render(thumb);
      }
    },
    { rootMargin: '200px' },
  );
  for (const thumb of thumbs) {
    reveal.observe(thumb);
    resize.observe(thumb);
  }

  // Paint the rest once the browser is idle, so fast scrollers never meet an empty slot.
  const paintAll = () => {
    for (const thumb of thumbs) {
      if (seen.has(thumb)) continue;
      reveal.unobserve(thumb);
      seen.add(thumb);
      void render(thumb);
    }
  };
  if ('requestIdleCallback' in window) window.requestIdleCallback(paintAll, { timeout: 2000 });
  else setTimeout(paintAll, 1200);
}
