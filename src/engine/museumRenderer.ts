import {
  CORRIDORS,
  Exhibit,
  MAP_HEIGHT,
  MAP_WIDTH,
  PROPS,
  PropDef,
  WINGS,
  WingDef,
  WingId,
  getTileZone,
  getWingById,
} from '../data/museumData';
import { Camera, TILE_H, TILE_W, isoWorldOrigin, worldToScreen } from './isoMath';
import {
  getArtifactSprite,
  getGlitchSprite,
  getLinusSprite,
  getNpcSprite,
  getPaintingSprite,
  getPlayerSprite,
} from './pixelArt';

export interface PlayerState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  facingX: number;
  facingY: number;
  walkPhase: number;
  targetX: number | null;
  targetY: number | null;
}

export interface BotState {
  x: number;
  y: number;
}

export interface NpcVisitor {
  x: number;
  y: number;
  variant: number;
  waypoints: { x: number; y: number }[];
  wpIndex: number;
  pauseTimer: number;
  facingX: number;
}

export interface Spark {
  wx: number;
  wy: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  color: string;
}

export interface MuseumRenderState {
  player: PlayerState;
  bot: BotState;
  npcs: NpcVisitor[];
  activeExhibits: Exhibit[];
  camera: Camera;
  restoredIds: Set<string>;
  nearbyExhibit: Exhibit | null;
  hoveredExhibit: Exhibit | null;
  guidedExhibit: Exhibit | null;
  highContrast: boolean;
  time: number;
  sparks: Spark[];
}

interface DrawableEntity {
  depth: number;
  draw: (ctx: CanvasRenderingContext2D) => void;
}

const INK = '#16131c';
const WALL_H = 74;

function traceIsoDiamond(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number
) {
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + w * 0.5, cy + h * 0.5);
  ctx.lineTo(cx, cy + h);
  ctx.lineTo(cx - w * 0.5, cy + h * 0.5);
  ctx.closePath();
}

function drawRetroBox(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  height: number,
  topColor: string,
  leftColor: string,
  rightColor: string,
  inkColor = INK
) {
  const hw = w * 0.5;
  const hh = h * 0.5;

  ctx.beginPath();
  ctx.moveTo(cx - hw, cy);
  ctx.lineTo(cx, cy + hh);
  ctx.lineTo(cx, cy + hh - height);
  ctx.lineTo(cx - hw, cy - height);
  ctx.closePath();
  ctx.fillStyle = leftColor;
  ctx.fill();
  ctx.strokeStyle = inkColor;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx + hw, cy);
  ctx.lineTo(cx, cy + hh);
  ctx.lineTo(cx, cy + hh - height);
  ctx.lineTo(cx + hw, cy - height);
  ctx.closePath();
  ctx.fillStyle = rightColor;
  ctx.fill();
  ctx.strokeStyle = inkColor;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx, cy - hh - height);
  ctx.lineTo(cx + hw, cy - height);
  ctx.lineTo(cx, cy + hh - height);
  ctx.lineTo(cx - hw, cy - height);
  ctx.closePath();
  ctx.fillStyle = topColor;
  ctx.fill();
  ctx.strokeStyle = inkColor;
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function isCarpetTile(tx: number, ty: number, zone: WingId | 'corridor'): boolean {
  if (zone === 'corridor') {
    return ty === 13 || tx === 12 || tx === 13;
  }
  if (zone === 'hall') {
    return ((tx === 12 || tx === 13) && ty >= 9 && ty <= 16) || (ty === 13 && tx >= 9 && tx <= 16);
  }
  if (zone === 'insolites') {
    return ty === 13 && tx >= 3 && tx <= 7;
  }
  if (zone === 'collectifs') {
    return ty === 13 && tx >= 18 && tx <= 22;
  }
  if (zone === 'futur') {
    return (tx === 12 || tx === 13) && ty >= 3 && ty <= 7;
  }
  if (zone === 'ephemere') {
    return (
      ((tx === 12 || tx === 13) && ty >= 19 && ty <= 24) ||
      ((ty === 21 || ty === 24) && tx >= 7 && tx <= 18)
    );
  }
  return false;
}

function hasDecorativeWindow(tx: number, ty: number, side: 'ne' | 'nw'): boolean {
  if (side === 'ne') {
    return (
      (tx === 15 && ty === 9) ||
      (tx === 6 && ty === 8) ||
      (tx === 19 && ty === 8) ||
      (tx === 16 && ty === 1) ||
      (tx === 18 && ty === 19)
    );
  }
  return (tx === 1 && ty === 10) || (tx === 8 && ty === 4) || (tx === 5 && ty === 20);
}

export function renderMuseum(
  ctx: CanvasRenderingContext2D,
  viewW: number,
  viewH: number,
  state: MuseumRenderState
) {
  const { camera, time, highContrast } = state;
  ctx.imageSmoothingEnabled = false;

  // 1. Warm retro dark-plum interior void
  ctx.fillStyle = highContrast ? '#08080c' : '#1b1524';
  ctx.fillRect(0, 0, viewW, viewH);

  if (!highContrast) {
    ctx.fillStyle = '#221a2e';
    const cell = 24;
    for (let y = 0; y < viewH; y += cell) {
      for (let x = ((y / cell) % 2) * cell; x < viewW; x += cell * 2) {
        ctx.fillRect(x, y, cell, cell);
      }
    }
  }

  ctx.save();
  ctx.translate(Math.round(viewW * 0.5), Math.round(viewH * 0.5));
  ctx.scale(camera.zoom, camera.zoom);
  ctx.translate(-Math.round(camera.x), -Math.round(camera.y));
  ctx.imageSmoothingEnabled = false;

  // 2. Floors, carpets, cutaway slabs, and two-tone boiserie back walls
  for (let ty = 0; ty < MAP_HEIGHT; ty++) {
    for (let tx = 0; tx < MAP_WIDTH; tx++) {
      const zone = getTileZone(tx, ty);
      if (!zone) continue;

      const { ix, iy } = isoWorldOrigin(tx, ty);
      const checker = (tx + ty) % 2 === 0;
      const wingRef: WingDef = zone === 'corridor' ? WINGS[0] : getWingById(zone);

      let fill = checker ? wingRef.floorPrimary : wingRef.floorSecondary;
      if (zone === 'corridor') {
        fill = checker ? '#9c7853' : '#8d6b48';
      }
      if (highContrast) {
        fill = checker ? '#252936' : '#191c26';
      }

      traceIsoDiamond(ctx, ix, iy, TILE_W, TILE_H);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = highContrast ? 'rgba(255,255,255,0.2)' : 'rgba(22,19,28,0.22)';
      ctx.lineWidth = 1;
      ctx.stroke();

      if (!highContrast && zone !== 'futur') {
        ctx.strokeStyle = 'rgba(255,244,218,0.09)';
        ctx.beginPath();
        ctx.moveTo(ix - TILE_W * 0.25, iy + TILE_H * 0.25);
        ctx.lineTo(ix + TILE_W * 0.25, iy + TILE_H * 0.75);
        ctx.stroke();
      }

      if (isCarpetTile(tx, ty, zone)) {
        const cor = CORRIDORS.find(
          (c) => tx >= c.x1 && tx <= c.x2 && ty >= c.y1 && ty <= c.y2
        );
        const cCol = highContrast
          ? '#6b1824'
          : cor?.carpetColor ?? wingRef.carpetColor;

        traceIsoDiamond(ctx, ix, iy + 3, TILE_W - 10, TILE_H - 6);
        ctx.fillStyle = cCol;
        ctx.fill();
        ctx.strokeStyle = wingRef.carpetTrim;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      const southVoid = getTileZone(tx, ty + 1) === null;
      const eastVoid = getTileZone(tx + 1, ty) === null;
      const slab = 14;
      if (southVoid) {
        ctx.beginPath();
        ctx.moveTo(ix - TILE_W * 0.5, iy + TILE_H * 0.5);
        ctx.lineTo(ix, iy + TILE_H);
        ctx.lineTo(ix, iy + TILE_H + slab);
        ctx.lineTo(ix - TILE_W * 0.5, iy + TILE_H * 0.5 + slab);
        ctx.closePath();
        ctx.fillStyle = '#33241f';
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      if (eastVoid) {
        ctx.beginPath();
        ctx.moveTo(ix + TILE_W * 0.5, iy + TILE_H * 0.5);
        ctx.lineTo(ix, iy + TILE_H);
        ctx.lineTo(ix, iy + TILE_H + slab);
        ctx.lineTo(ix + TILE_W * 0.5, iy + TILE_H * 0.5 + slab);
        ctx.closePath();
        ctx.fillStyle = '#47332a';
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      const northVoid = getTileZone(tx, ty - 1) === null;
      const westVoid = getTileZone(tx - 1, ty) === null;

      if (northVoid) {
        drawBackWallSegment(ctx, ix, iy, 'ne', wingRef, highContrast);
        if (hasDecorativeWindow(tx, ty, 'ne')) {
          drawRetroWallWindow(ctx, ix, iy, 'ne', wingRef);
        }
      }
      if (westVoid) {
        drawBackWallSegment(ctx, ix, iy, 'nw', wingRef, highContrast);
        if (hasDecorativeWindow(tx, ty, 'nw')) {
          drawRetroWallWindow(ctx, ix, iy, 'nw', wingRef);
        }
      }
    }
  }

  // 3. Draw WALL EXHIBITS mounted flush on the museum walls
  for (const ex of state.activeExhibits) {
    if (ex.display === 'pedestal') continue;
    const restored = state.restoredIds.has(ex.id);
    const highlighted =
      state.nearbyExhibit?.id === ex.id || state.hoveredExhibit?.id === ex.id;
    const isGuided = state.guidedExhibit?.id === ex.id;
    drawWallExhibit(ctx, ex, restored, highlighted, isGuided, time);
  }

  // 4. Wing floor labels
  for (const w of WINGS) {
    const cx = (w.bounds.x1 + w.bounds.x2 + 1) * 0.5;
    const cy = w.bounds.y2 - 0.45;
    const { ix, iy } = isoWorldOrigin(cx, cy);
    ctx.save();
    ctx.font = '700 9px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(22, 19, 28, 0.6)';
    ctx.fillText(w.shortName.toUpperCase(), ix + 1, iy + 19);
    ctx.fillStyle = '#f7e5b7';
    ctx.fillText(w.shortName.toUpperCase(), ix, iy + 18);
    ctx.restore();
  }

  // 5. Click-to-walk cursor
  if (state.player.targetX !== null && state.player.targetY !== null) {
    const { ix, iy } = isoWorldOrigin(state.player.targetX, state.player.targetY);
    const pulse = Math.sin(time * 8) * 3;
    ctx.save();
    ctx.strokeStyle = '#f5d76e';
    ctx.lineWidth = 2;
    traceIsoDiamond(
      ctx,
      ix,
      iy + TILE_H * 0.5 - (10 + pulse * 0.5),
      26 + pulse,
      13 + pulse * 0.5
    );
    ctx.stroke();
    ctx.restore();
  }

  // 6. Guided tour breadcrumb trail
  if (state.guidedExhibit) {
    const pIso = isoWorldOrigin(state.player.x, state.player.y);
    const gIso = isoWorldOrigin(state.guidedExhibit.viewX, state.guidedExhibit.viewY);
    ctx.save();
    ctx.setLineDash([6, 6]);
    ctx.lineDashOffset = -time * 28;
    ctx.strokeStyle = '#f5d76e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(pIso.ix, pIso.iy + TILE_H * 0.5);
    ctx.lineTo(gIso.ix, gIso.iy + TILE_H * 0.5);
    ctx.stroke();
    ctx.restore();
  }

  // 7. Velvet ropes around the centerpiece vitrines (Hall & Futur Babelia)
  drawVelvetRopesAround(ctx, 11.9, 11.7, 13.7, 13.3);
  drawVelvetRopesAround(ctx, 13.6, 3.7, 15.4, 5.3);

  // 8. Depth-sorted floor drawables
  const drawables: DrawableEntity[] = [];

  for (const prop of PROPS) {
    drawables.push({
      depth: prop.x + prop.y,
      draw: (c) => drawProp(c, prop, time),
    });
  }

  for (const ex of state.activeExhibits) {
    if (ex.display !== 'pedestal') continue;
    const restored = state.restoredIds.has(ex.id);
    const highlighted =
      state.nearbyExhibit?.id === ex.id || state.hoveredExhibit?.id === ex.id;
    const isGuided = state.guidedExhibit?.id === ex.id;
    drawables.push({
      depth: ex.x + ex.y,
      draw: (c) => drawPedestalExhibit(c, ex, restored, highlighted, isGuided, time),
    });
  }

  for (const npc of state.npcs) {
    drawables.push({
      depth: npc.x + npc.y + 0.03,
      draw: (c) => drawNpcVisitor(c, npc, time),
    });
  }

  drawables.push({
    depth: state.player.x + state.player.y + 0.05,
    draw: (c) => drawRetroPlayer(c, state.player, time),
  });

  drawables.push({
    depth: state.bot.x + state.bot.y + 0.06,
    draw: (c) => drawLinusGuide(c, state.bot, time),
  });

  drawables.sort((a, b) => a.depth - b.depth);
  for (const item of drawables) {
    item.draw(ctx);
  }

  // 9. Retro pixel sparks
  for (const sp of state.sparks) {
    const { ix, iy } = isoWorldOrigin(sp.wx, sp.wy);
    const alpha = Math.max(0, sp.life / sp.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = sp.color;
    ctx.fillRect(Math.round(ix - 2), Math.round(iy + TILE_H * 0.5 - sp.z), 4, 4);
    ctx.restore();
  }

  ctx.restore();

  // 10. Retro pixel-framed hover/nearby tooltip with museum inventory ID
  const activeLabelEx = state.hoveredExhibit ?? state.nearbyExhibit;
  if (activeLabelEx) {
    const restored = state.restoredIds.has(activeLabelEx.id);
    const zOffset = activeLabelEx.display === 'pedestal' ? 88 : 96;
    const pos = worldToScreen(activeLabelEx.x, activeLabelEx.y, camera, viewW, viewH, zOffset);
    drawRetroTooltip(
      ctx,
      pos.sx,
      pos.sy,
      activeLabelEx.title,
      restored
        ? `${activeLabelEx.inventoryNo} · ${activeLabelEx.year} · Restauré [OK]`
        : `[404] ${activeLabelEx.inventoryNo} — Cliquez pour casser les blocs`,
      restored ? activeLabelEx.accent : '#e11d48'
    );
  }

  // 11. Retro Museum Floorplan Minimap (bottom-right)
  drawMinimap(ctx, viewW, viewH, state);
}

function drawBackWallSegment(
  ctx: CanvasRenderingContext2D,
  ix: number,
  iy: number,
  side: 'ne' | 'nw',
  wing: WingDef,
  highContrast: boolean
) {
  const dx = side === 'ne' ? TILE_W * 0.5 : -TILE_W * 0.5;
  const dy = TILE_H * 0.5;
  const wainscotH = 26;

  const upperCol = highContrast
    ? side === 'ne'
      ? '#2b3245'
      : '#1f2536'
    : side === 'ne'
      ? wing.wallUpperRight
      : wing.wallUpperLeft;
  const lowerCol = highContrast
    ? '#141824'
    : side === 'ne'
      ? wing.wallLowerRight
      : wing.wallLowerLeft;

  ctx.beginPath();
  ctx.moveTo(ix, iy - wainscotH);
  ctx.lineTo(ix + dx, iy + dy - wainscotH);
  ctx.lineTo(ix + dx, iy + dy - WALL_H);
  ctx.lineTo(ix, iy - WALL_H);
  ctx.closePath();
  ctx.fillStyle = upperCol;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(ix, iy);
  ctx.lineTo(ix + dx, iy + dy);
  ctx.lineTo(ix + dx, iy + dy - wainscotH);
  ctx.lineTo(ix, iy - wainscotH);
  ctx.closePath();
  ctx.fillStyle = lowerCol;
  ctx.fill();

  ctx.strokeStyle = 'rgba(22, 19, 28, 0.28)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(ix + dx * 0.5, iy + dy * 0.5 - 3);
  ctx.lineTo(ix + dx * 0.5, iy + dy * 0.5 - wainscotH + 3);
  ctx.stroke();

  ctx.strokeStyle = wing.wallTrim;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(ix, iy - wainscotH);
  ctx.lineTo(ix + dx, iy + dy - wainscotH);
  ctx.stroke();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(ix, iy - WALL_H);
  ctx.lineTo(ix + dx, iy + dy - WALL_H);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(22, 19, 28, 0.16)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(ix, iy);
  ctx.lineTo(ix, iy - WALL_H);
  ctx.stroke();
}

function drawRetroWallWindow(
  ctx: CanvasRenderingContext2D,
  ix: number,
  iy: number,
  side: 'ne' | 'nw',
  wing: WingDef
) {
  ctx.save();
  ctx.globalAlpha = 0.13;
  ctx.fillStyle = '#fff5cc';
  traceIsoDiamond(ctx, ix, iy, TILE_W, TILE_H);
  ctx.fill();
  ctx.globalAlpha = 1;

  if (side === 'ne') {
    ctx.transform(1, 0.5, 0, 1, ix + 8, iy - 62);
  } else {
    ctx.transform(1, -0.5, 0, 1, ix - 30, iy - 43);
  }

  ctx.fillStyle = '#3a2b22';
  ctx.fillRect(0, 0, 22, 32);
  ctx.fillStyle = wing.id === 'futur' || wing.id === 'ephemere' ? '#1e3557' : '#8fd3f4';
  ctx.fillRect(2, 2, 18, 28);
  ctx.fillStyle = wing.id === 'futur' || wing.id === 'ephemere' ? '#f5d76e' : '#e0f7ff';
  ctx.fillRect(4, 4, 6, 8);
  ctx.fillRect(12, 14, 5, 6);
  ctx.fillStyle = '#3a2b22';
  ctx.fillRect(10, 0, 2, 32);
  ctx.fillRect(0, 14, 22, 2);
  ctx.restore();
}

function drawWallExhibit(
  ctx: CanvasRenderingContext2D,
  ex: Exhibit,
  restored: boolean,
  highlighted: boolean,
  isGuided: boolean,
  time: number
) {
  const { ix, iy } = isoWorldOrigin(ex.x, ex.y);
  const isNE = ex.display === 'wall-ne';

  const floorX = isNE ? ix + 18 : ix - 18;
  const floorY = iy + TILE_H * 0.5 + 8;
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(floorX, floorY, highlighted ? 30 : 24, highlighted ? 15 : 12, 0, 0, Math.PI * 2);
  ctx.fillStyle = restored ? '#fff3c4' : '#fb7185';
  ctx.globalAlpha = highlighted ? 0.34 : 0.16;
  ctx.fill();
  if (highlighted || isGuided) {
    ctx.globalAlpha = 0.9;
    ctx.strokeStyle = isGuided ? '#f5d76e' : restored ? ex.accent : '#f43f5e';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (isNE) {
    ctx.transform(1, 0.5, 0, 1, ix + 4, iy - 64);
  } else {
    ctx.transform(1, -0.5, 0, 1, ix - 44, iy - 42);
  }

  const fw = 42;
  const fh = 32;

  ctx.fillStyle = INK;
  ctx.fillRect(fw * 0.5 - 9, -8, 18, 5);
  ctx.fillStyle = '#e8b04b';
  ctx.fillRect(fw * 0.5 - 8, -7, 16, 3);
  ctx.fillStyle = restored ? 'rgba(255, 245, 196, 0.22)' : 'rgba(244, 63, 94, 0.2)';
  ctx.beginPath();
  ctx.moveTo(fw * 0.5 - 7, -4);
  ctx.lineTo(fw * 0.5 + 7, -4);
  ctx.lineTo(fw + 4, fh + 6);
  ctx.lineTo(-4, fh + 6);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(22, 19, 28, 0.42)';
  ctx.fillRect(3, 3, fw, fh);

  const frameCol =
    ex.exhibitionType === 'ephemere'
      ? '#c084fc'
      : ex.exhibitionType === 'insolite'
        ? '#e07a3d'
        : '#e8b04b';

  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, fw, fh);
  ctx.fillStyle = highlighted ? '#ffe07d' : restored ? frameCol : '#9f1239';
  ctx.fillRect(2, 2, fw - 4, fh - 4);
  ctx.fillStyle = restored ? '#5c3b28' : '#4c0519';
  ctx.fillRect(4, 4, fw - 8, fh - 8);
  ctx.fillStyle = '#f7f3e6';
  ctx.fillRect(5, 5, fw - 10, fh - 10);

  if (restored) {
    const sprite = getPaintingSprite(ex.artifactKind);
    ctx.drawImage(sprite, 6, 6, fw - 12, fh - 12);
  } else {
    const glitch = getGlitchSprite();
    const jitter = Math.sin(time * 24 + ex.x) > 0.72 ? 2 : 0;
    ctx.drawImage(glitch, 6 + jitter, 6, fw - 12, fh - 12);
    ctx.fillStyle = '#16131c';
    ctx.fillRect(9, 12, fw - 18, 9);
    ctx.fillStyle = '#fb7185';
    ctx.font = '700 7px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('404', fw * 0.5, 19);
  }

  ctx.fillStyle = INK;
  ctx.fillRect(fw + 3, fh - 11, 9, 7);
  ctx.fillStyle = '#e8b04b';
  ctx.fillRect(fw + 4, fh - 10, 7, 5);
  ctx.fillStyle = '#5c3b28';
  ctx.fillRect(fw + 5, fh - 8, 5, 1);

  ctx.restore();

  if (!restored) {
    const bounce = Math.round(Math.abs(Math.sin(time * 4.5)) * 6);
    const bx = isNE ? ix + 24 : ix - 22;
    const by = iy - 76 - bounce;
    ctx.save();
    ctx.fillStyle = INK;
    ctx.fillRect(bx - 8, by - 9, 16, 16);
    ctx.fillStyle = '#e11d48';
    ctx.fillRect(bx - 6, by - 7, 12, 12);
    ctx.fillStyle = '#fff5f5';
    ctx.fillRect(bx - 1, by - 5, 2, 5);
    ctx.fillRect(bx - 1, by + 2, 2, 2);
    ctx.restore();
  }
}

function drawPedestalExhibit(
  ctx: CanvasRenderingContext2D,
  ex: Exhibit,
  restored: boolean,
  highlighted: boolean,
  isGuided: boolean,
  time: number
) {
  const { ix, iy } = isoWorldOrigin(ex.x, ex.y);
  const cy = iy + TILE_H * 0.5;

  ctx.save();
  ctx.beginPath();
  ctx.ellipse(ix, cy + 3, highlighted ? 38 : 30, highlighted ? 19 : 15, 0, 0, Math.PI * 2);
  ctx.fillStyle = restored ? '#fff3c4' : '#f43f5e';
  ctx.globalAlpha = highlighted ? 0.34 : 0.16;
  ctx.fill();
  if (highlighted || isGuided) {
    ctx.globalAlpha = 0.92;
    ctx.strokeStyle = isGuided ? '#f5d76e' : restored ? ex.accent : '#f43f5e';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();

  drawRetroBox(ctx, ix, cy, 42, 21, 26, '#d9c8a9', '#66432e', '#82563c');

  ctx.fillStyle = '#e8b04b';
  ctx.fillRect(ix + 5, cy - 11, 8, 5);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1;
  ctx.strokeRect(ix + 5, cy - 11, 8, 5);

  traceIsoDiamond(ctx, ix, cy - 34, 30, 15);
  ctx.fillStyle =
    !restored
      ? '#4c0519'
      : ex.exhibitionType === 'ephemere'
        ? '#5b2e6e'
        : '#8d2432';
  ctx.fill();
  ctx.strokeStyle = '#e8b04b';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  const bob = Math.round(Math.sin(time * 3 + ex.x) * 2.5);
  const artY = cy - 52 + bob;

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (restored) {
    const sprite = getArtifactSprite(ex.artifactKind);
    ctx.drawImage(sprite, Math.round(ix - 15), Math.round(artY - 14), 30, 30);
  } else {
    const glitch = getGlitchSprite();
    const jitter = Math.sin(time * 26 + ex.x) > 0.72 ? 2 : 0;
    ctx.drawImage(glitch, Math.round(ix - 14 + jitter), Math.round(artY - 12), 28, 28);
    ctx.fillStyle = INK;
    ctx.fillRect(ix - 13, artY - 4, 26, 11);
    ctx.fillStyle = '#fb7185';
    ctx.font = '700 7px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('404', ix, artY + 4);
  }
  ctx.restore();

  const gh = 36;
  const gBase = cy - 26;
  ctx.save();
  ctx.fillStyle = restored ? 'rgba(186, 230, 253, 0.2)' : 'rgba(251, 113, 133, 0.18)';
  ctx.beginPath();
  ctx.moveTo(ix - 19, gBase);
  ctx.lineTo(ix, gBase + 9.5);
  ctx.lineTo(ix + 19, gBase);
  ctx.lineTo(ix + 19, gBase - gh);
  ctx.lineTo(ix, gBase - 9.5 - gh);
  ctx.lineTo(ix - 19, gBase - gh);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(ix - 12, gBase - 12);
  ctx.lineTo(ix - 6, gBase - 26);
  ctx.moveTo(ix + 7, gBase - 18);
  ctx.lineTo(ix + 11, gBase - 28);
  ctx.stroke();

  const frameTint = restored
    ? ex.exhibitionType === 'ephemere'
      ? '#c084fc'
      : '#e8b04b'
    : '#fb7185';
  ctx.strokeStyle = frameTint;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(ix - 19, gBase);
  ctx.lineTo(ix - 19, gBase - gh);
  ctx.moveTo(ix + 19, gBase);
  ctx.lineTo(ix + 19, gBase - gh);
  ctx.moveTo(ix, gBase + 9.5);
  ctx.lineTo(ix, gBase + 9.5 - gh);
  ctx.stroke();

  traceIsoDiamond(ctx, ix, gBase - gh - 9.5, 38, 19);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fill();
  ctx.strokeStyle = frameTint;
  ctx.stroke();
  ctx.restore();

  if (!restored) {
    const bounce = Math.round(Math.abs(Math.sin(time * 4.5)) * 6);
    const by = gBase - gh - 24 - bounce;
    ctx.save();
    ctx.fillStyle = INK;
    ctx.fillRect(ix - 8, by - 9, 16, 16);
    ctx.fillStyle = '#e11d48';
    ctx.fillRect(ix - 6, by - 7, 12, 12);
    ctx.fillStyle = '#fff5f5';
    ctx.fillRect(ix - 1, by - 5, 2, 5);
    ctx.fillRect(ix - 1, by + 2, 2, 2);
    ctx.restore();
  }
}

function drawVelvetRopesAround(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number
) {
  const corners = [
    isoWorldOrigin(x1, y1),
    isoWorldOrigin(x2, y1),
    isoWorldOrigin(x2, y2),
    isoWorldOrigin(x1, y2),
  ];
  ctx.save();
  ctx.strokeStyle = '#a82233';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 4; i++) {
    const a = corners[i];
    const b = corners[(i + 1) % 4];
    const ax = a.ix;
    const ay = a.iy + TILE_H * 0.5 - 12;
    const bx = b.ix;
    const by = b.iy + TILE_H * 0.5 - 12;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo((ax + bx) * 0.5, (ay + by) * 0.5 + 6, bx, by);
    ctx.stroke();
  }
  ctx.restore();
}

function drawProp(ctx: CanvasRenderingContext2D, prop: PropDef, time: number) {
  const { ix, iy } = isoWorldOrigin(prop.x, prop.y);
  const cy = iy + TILE_H * 0.5;

  if (prop.kind === 'ropePost') {
    ctx.fillStyle = INK;
    ctx.fillRect(ix - 4, cy - 2, 8, 4);
    ctx.fillStyle = '#e8b04b';
    ctx.fillRect(ix - 1.5, cy - 15, 3, 14);
    ctx.fillStyle = '#ffe07d';
    ctx.fillRect(ix - 2.5, cy - 17, 5, 4);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1;
    ctx.strokeRect(ix - 2.5, cy - 17, 5, 4);
    return;
  }

  if (prop.kind === 'signBoard') {
    // Museum standing information easel
    ctx.fillStyle = INK;
    ctx.fillRect(ix - 2, cy - 28, 4, 28);
    ctx.fillStyle = '#66432e';
    ctx.fillRect(ix - 14, cy - 36, 28, 16);
    ctx.strokeStyle = '#e8b04b';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(ix - 14, cy - 36, 28, 16);
    ctx.fillStyle = '#f7f3e6';
    ctx.font = '700 5px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(prop.label ?? 'INFO', ix, cy - 26);
    return;
  }

  if (prop.kind === 'plant') {
    drawRetroBox(ctx, ix, cy, 22, 11, 14, '#c76d44', '#8c4427', '#a85432');
    const sway = Math.round(Math.sin(time * 2 + prop.x));
    ctx.fillStyle = INK;
    ctx.fillRect(ix - 12 + sway, cy - 35, 24, 20);
    ctx.fillStyle = '#2a6642';
    ctx.fillRect(ix - 10 + sway, cy - 33, 20, 16);
    ctx.fillStyle = '#4ba363';
    ctx.fillRect(ix - 8 + sway, cy - 39, 16, 14);
    ctx.fillStyle = '#9ad663';
    ctx.fillRect(ix - 5 + sway, cy - 37, 6, 5);
    return;
  }

  if (prop.kind === 'bench') {
    drawRetroBox(ctx, ix, cy, 40, 18, 8, '#7a4e32', '#4a2e1d', '#613d27');
    drawRetroBox(ctx, ix, cy - 8, 36, 15, 5, '#b02e3e', '#781d29', '#942533');
    return;
  }

  if (prop.kind === 'desk') {
    drawRetroBox(ctx, ix, cy, 46, 22, 22, '#e3cfa9', '#5c3b28', '#784e35');
    ctx.fillStyle = '#f7f3e6';
    ctx.fillRect(ix - 8, cy - 26, 9, 4);
    ctx.fillStyle = '#e8b04b';
    ctx.fillRect(ix + 5, cy - 26, 5, 4);
    ctx.fillStyle = INK;
    ctx.fillRect(ix - 12, cy - 11, 16, 6);
    ctx.fillStyle = '#f5d76e';
    ctx.font = '700 5px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('INFO', ix - 4, cy - 6);
    return;
  }

  if (prop.kind === 'pillar') {
    drawRetroBox(ctx, ix, cy, 26, 13, 62, '#e6edf5', '#7e8fa6', '#a8b8cc');
    drawRetroBox(ctx, ix, cy - 58, 30, 15, 6, '#e8b04b', '#9e6b1d', '#c78c2e');
  }
}

function drawNpcVisitor(ctx: CanvasRenderingContext2D, npc: NpcVisitor, time: number) {
  const { ix, iy } = isoWorldOrigin(npc.x, npc.y);
  const cy = iy + TILE_H * 0.5;
  const bob = npc.pauseTimer > 0 ? 0 : Math.round(Math.abs(Math.sin(time * 7 + npc.variant)) * 2);
  const sprite = getNpcSprite(npc.variant);

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = 'rgba(22, 19, 28, 0.36)';
  ctx.beginPath();
  ctx.ellipse(ix, cy + 2, 10, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(Math.round(ix), Math.round(cy - 2 - bob));
  if (npc.facingX < -0.05) ctx.scale(-1, 1);
  ctx.drawImage(sprite, -13, -36, 26, 36);
  ctx.restore();
}

function drawRetroPlayer(ctx: CanvasRenderingContext2D, player: PlayerState, time: number) {
  const { ix, iy } = isoWorldOrigin(player.x, player.y);
  const cy = iy + TILE_H * 0.5;
  const moving = Math.hypot(player.vx, player.vy) > 0.05;

  const frameIdx = moving ? (Math.floor(player.walkPhase * 8) % 2 === 0 ? 1 : 2) : 0;
  const bob = moving ? 0 : Math.round(Math.sin(time * 3) * 0.8);
  const sprite = getPlayerSprite(frameIdx);

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = 'rgba(22, 19, 28, 0.42)';
  ctx.beginPath();
  ctx.ellipse(ix, cy + 2, 12, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  const flip = player.facingX < -0.15;
  ctx.translate(Math.round(ix), Math.round(cy - 2 + bob));
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(sprite, -15, -40, 30, 40);
  ctx.restore();
}

function drawLinusGuide(ctx: CanvasRenderingContext2D, bot: BotState, time: number) {
  const { ix, iy } = isoWorldOrigin(bot.x, bot.y);
  const cy = iy + TILE_H * 0.5;
  const bob = Math.round(Math.sin(time * 3.5) * 1.2);
  const sprite = getLinusSprite();

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = 'rgba(22, 19, 28, 0.38)';
  ctx.beginPath();
  ctx.ellipse(ix, cy + 2, 11, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.drawImage(sprite, Math.round(ix - 14), Math.round(cy - 38 + bob), 28, 38);

  ctx.fillStyle = INK;
  ctx.fillRect(Math.round(ix - 17), Math.round(cy - 49 + bob), 34, 9);
  ctx.fillStyle = '#63c5ea';
  ctx.font = '700 6px "Press Start 2P", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('LINUS', Math.round(ix), Math.round(cy - 42 + bob));
  ctx.restore();
}

function drawRetroTooltip(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  title: string,
  sub: string,
  accent: string
) {
  ctx.save();
  ctx.font = '700 13px "Space Grotesk", sans-serif';
  const tw = ctx.measureText(title).width + 26;
  ctx.font = '700 11px "JetBrains Mono", monospace';
  const sw = ctx.measureText(sub).width + 26;
  const w = Math.max(tw, sw, 220);
  const h = 46;
  const bx = Math.round(Math.max(12, Math.min(ctx.canvas.width - w - 12, x - w * 0.5)));
  const by = Math.round(Math.max(80, y - h));

  ctx.fillStyle = INK;
  ctx.fillRect(bx + 3, by + 3, w, h);
  ctx.fillStyle = '#20192b';
  ctx.fillRect(bx, by, w, h);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.strokeRect(bx + 1, by + 1, w - 2, h - 2);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#fdf8ea';
  ctx.font = '700 13px "Space Grotesk", sans-serif';
  ctx.fillText(title, bx + w * 0.5, by + 19);

  ctx.fillStyle = accent;
  ctx.font = '700 11px "JetBrains Mono", monospace';
  ctx.fillText(sub, bx + w * 0.5, by + 36);
  ctx.restore();
}

function drawMinimap(
  ctx: CanvasRenderingContext2D,
  viewW: number,
  viewH: number,
  state: MuseumRenderState
) {
  if (viewW < 640) return;
  const scale = 5.0;
  const pad = 10;
  const mapW = Math.round(MAP_WIDTH * scale + pad * 2);
  const mapH = Math.round(MAP_HEIGHT * scale + pad * 2);
  const ox = viewW - mapW - 16;
  const oy = viewH - mapH - 16;

  ctx.save();
  ctx.fillStyle = INK;
  ctx.fillRect(ox + 3, oy + 3, mapW, mapH);
  ctx.fillStyle = '#1f1829';
  ctx.fillRect(ox, oy, mapW, mapH);
  ctx.strokeStyle = '#e8b04b';
  ctx.lineWidth = 2;
  ctx.strokeRect(ox + 1, oy + 1, mapW - 2, mapH - 2);

  ctx.fillStyle = '#5c493b';
  for (const c of CORRIDORS) {
    ctx.fillRect(
      ox + pad + c.x1 * scale,
      oy + pad + c.y1 * scale,
      (c.x2 - c.x1 + 1) * scale,
      (c.y2 - c.y1 + 1) * scale
    );
  }

  for (const w of WINGS) {
    ctx.fillStyle = w.accent;
    ctx.globalAlpha = 0.25;
    ctx.fillRect(
      ox + pad + w.bounds.x1 * scale,
      oy + pad + w.bounds.y1 * scale,
      (w.bounds.x2 - w.bounds.x1 + 1) * scale,
      (w.bounds.y2 - w.bounds.y1 + 1) * scale
    );
    ctx.globalAlpha = 0.85;
    ctx.strokeStyle = w.accent;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(
      ox + pad + w.bounds.x1 * scale,
      oy + pad + w.bounds.y1 * scale,
      (w.bounds.x2 - w.bounds.x1 + 1) * scale,
      (w.bounds.y2 - w.bounds.y1 + 1) * scale
    );
  }
  ctx.globalAlpha = 1;

  for (const ex of state.activeExhibits) {
    const restored = state.restoredIds.has(ex.id);
    const exX = Math.round(ox + pad + ex.x * scale);
    const exY = Math.round(oy + pad + ex.y * scale);
    ctx.fillStyle = restored ? '#4da870' : '#f43f5e';
    if (ex.display === 'pedestal') {
      ctx.fillRect(exX - 3, exY - 3, 6, 6);
      ctx.strokeStyle = '#fdf8ea';
      ctx.lineWidth = 1;
      ctx.strokeRect(exX - 3, exY - 3, 6, 6);
    } else {
      ctx.fillRect(exX - 3, exY - 2, 6, 4);
    }
  }

  const px = Math.round(ox + pad + state.player.x * scale);
  const py = Math.round(oy + pad + state.player.y * scale);
  ctx.fillStyle = '#f5d76e';
  ctx.fillRect(px - 3, py - 3, 6, 6);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(px - 3, py - 3, 6, 6);
  ctx.restore();
}

export function getWingAt(wx: number, wy: number): WingId {
  const zone = getTileZone(Math.floor(wx), Math.floor(wy));
  if (zone && zone !== 'corridor') return zone;
  let best: WingId = 'hall';
  let bestD = Infinity;
  for (const w of WINGS) {
    const cx = (w.bounds.x1 + w.bounds.x2) * 0.5;
    const cy = (w.bounds.y1 + w.bounds.y2) * 0.5;
    const d = Math.hypot(wx - cx, wy - cy);
    if (d < bestD) {
      bestD = d;
      best = w.id;
    }
  }
  return best;
}
