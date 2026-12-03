export const TILE_W = 76;
export const TILE_H = 38;

export interface Camera {
  x: number;
  y: number;
  zoom: number;
}

/** Convert continuous world tile coords (wx, wy) to isometric screen coords */
export function worldToScreen(
  wx: number,
  wy: number,
  cam: Camera,
  viewW: number,
  viewH: number,
  z = 0
): { sx: number; sy: number } {
  const isoX = (wx - wy) * (TILE_W * 0.5);
  const isoY = (wx + wy) * (TILE_H * 0.5) - z;
  return {
    sx: (isoX - cam.x) * cam.zoom + viewW * 0.5,
    sy: (isoY - cam.y) * cam.zoom + viewH * 0.5,
  };
}

/** Convert screen pixel coords back to continuous world coords (z = 0 plane) */
export function screenToWorld(
  sx: number,
  sy: number,
  cam: Camera,
  viewW: number,
  viewH: number
): { wx: number; wy: number } {
  const isoX = (sx - viewW * 0.5) / cam.zoom + cam.x;
  const isoY = (sy - viewH * 0.5) / cam.zoom + cam.y;
  const wx = (isoX / (TILE_W * 0.5) + isoY / (TILE_H * 0.5)) * 0.5;
  const wy = (isoY / (TILE_H * 0.5) - isoX / (TILE_W * 0.5)) * 0.5;
  return { wx, wy };
}

export function isoWorldOrigin(wx: number, wy: number): { ix: number; iy: number } {
  return {
    ix: (wx - wy) * (TILE_W * 0.5),
    iy: (wx + wy) * (TILE_H * 0.5),
  };
}
