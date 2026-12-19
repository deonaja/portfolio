/** Dot grid produced by scripts/build_portrait.py. */
export interface PortraitGrid {
  readonly w: number;
  readonly h: number;
  /** 255 = background, 0-254 = tone-mapped luminance of the subject. */
  readonly data: Uint8Array;
}

export const BACKGROUND = 255;

interface GridFile {
  w: number;
  h: number;
  data: string;
}

function isGridFile(value: unknown): value is GridFile {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  return typeof v.w === 'number' && typeof v.h === 'number' && typeof v.data === 'string';
}

export async function loadGrid(url: string): Promise<PortraitGrid> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Portrait grid request failed: ${response.status}`);
  const json: unknown = await response.json();
  if (!isGridFile(json)) throw new Error('Portrait grid has an unexpected shape');

  const raw = atob(json.data);
  const data = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) data[i] = raw.charCodeAt(i);
  if (data.length !== json.w * json.h) throw new Error('Portrait grid size does not match its data');

  return { w: json.w, h: json.h, data };
}

/** Luminance 0..1 for a cell, 1 for background. */
export function luminanceAt(grid: PortraitGrid, index: number): number {
  const v = grid.data[index];
  return v === BACKGROUND ? 1 : v / 254;
}
