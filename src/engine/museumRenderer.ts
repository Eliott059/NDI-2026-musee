import {
  CORRIDORS,
  EXHIBITS,
  Exhibit,
  MAP_HEIGHT,
  MAP_WIDTH,
  PROPS,
  PropDef,
  WINGS,
  WingId,
  getTileZone,
  getWingById,
} from '../data/museumData';
import { Camera, TILE_H, TILE_W, isoWorldOrigin, worldToScreen } from './isoMath';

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

export interface MuseumRenderState {
  player: PlayerState;
  bot: BotState;
  camera: Camera;
  restoredIds: Set<string>;
  nearbyExhibit: Exhibit | null;
  hoveredExhibit: Exhibit | null;
  guidedExhibit: Exhibit | null;
  highContrast: boolean;
  time: number;
  /** Ambient celebration sparks when an exhibit gets restored */
  sparks: Spark[];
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

interface DrawableEntity {
  depth: number;
  draw: (ctx: CanvasRenderingContext2D) => void;
}

/** Draw an isometric diamond tile centered on top-left grid corner (tx, ty) */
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

/** Draw a 3D isometric box whose bottom diamond center is (cx, cy) */
function drawIsoBox(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  height: number,
  topColor: string,
  leftColor: string,
  rightColor: string,
  strokeColor?: string
) {
  const hw = w * 0.5;
  const hh = h * 0.5;

  // Left face
  ctx.beginPath();
  ctx.moveTo(cx - hw, cy);
  ctx.lineTo(cx, cy + hh);
  ctx.lineTo(cx, cy + hh - height);
  ctx.lineTo(cx - hw, cy - height);
  ctx.closePath();
  ctx.fillStyle = leftColor;
  ctx.fill();
  if (strokeColor) {
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // Right face
  ctx.beginPath();
  ctx.moveTo(cx + hw, cy);
  ctx.lineTo(cx, cy + hh);
  ctx.lineTo(cx, cy + hh - height);
  ctx.lineTo(cx + hw, cy - height);
  ctx.closePath();
  ctx.fillStyle = rightColor;
  ctx.fill();
  if (strokeColor) {
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // Top face
  ctx.beginPath();
  ctx.moveTo(cx, cy - hh - height);
  ctx.lineTo(cx + hw, cy - height);
  ctx.lineTo(cx, cy + hh - height);
  ctx.lineTo(cx - hw, cy - height);
  ctx.closePath();
  ctx.fillStyle = topColor;
  ctx.fill();
  if (strokeColor) {
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

export function renderMuseum(
  ctx: CanvasRenderingContext2D,
  viewW: number,
  viewH: number,
  state: MuseumRenderState
) {
  const { camera, time, highContrast } = state;

  // 1. Background sky / museum void gradient
  const bgGrad = ctx.createRadialGradient(
    viewW * 0.5,
    viewH * 0.45,
    60,
    viewW * 0.5,
    viewH * 0.5,
    Math.max(viewW, viewH) * 0.78
  );
  if (highContrast) {
    bgGrad.addColorStop(0, '#0c0f1a');
    bgGrad.addColorStop(1, '#020409');
  } else {
    bgGrad.addColorStop(0, '#141b30');
    bgGrad.addColorStop(0.6, '#0b1020');
    bgGrad.addColorStop(1, '#060913');
  }
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, viewW, viewH);

  // Subtle floating ambient starlight dots in background
  ctx.save();
  ctx.fillStyle = 'rgba(148, 197, 255, 0.14)';
  for (let i = 0; i < 28; i++) {
    const px = ((i * 197.3 + time * 4) % (viewW + 40)) - 20;
    const py = ((i * 131.7) % viewH);
    const r = (i % 3) * 0.7 + 0.8;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Transform into zoomed isometric camera space
  ctx.save();
  ctx.translate(viewW * 0.5, viewH * 0.5);
  ctx.scale(camera.zoom, camera.zoom);
  ctx.translate(-camera.x, -camera.y);

  // 2. Floor tiles & outer North/West architectural walls
  const wallHeight = 54;
  for (let ty = 0; ty < MAP_HEIGHT; ty++) {
    for (let tx = 0; tx < MAP_WIDTH; tx++) {
      const zone = getTileZone(tx, ty);
      if (!zone) continue;

      const { ix, iy } = isoWorldOrigin(tx, ty);
      const checker = (tx + ty) % 2 === 0;

      // Determine tile styling
      let fill = '#22293e';
      let stroke = 'rgba(255,255,255,0.05)';
      let accent = '#64748b';

      if (zone === 'corridor') {
        fill = checker ? '#1f283d' : '#1a2235';
        const cor = CORRIDORS.find(
          (c) => tx >= c.x1 && tx <= c.x2 && ty >= c.y1 && ty <= c.y2
        );
        accent = cor?.wingColor ?? '#94a3b8';
      } else {
        const wing = getWingById(zone);
        fill = checker ? wing.floorPrimary : wing.floorSecondary;
        accent = wing.accent;
      }

      if (highContrast) {
        fill = checker ? '#1b2234' : '#121826';
        stroke = 'rgba(255,255,255,0.16)';
      }

      // Draw slab thickness on outer south/east exposed edges
      const southVoid = getTileZone(tx, ty + 1) === null;
      const eastVoid = getTileZone(tx + 1, ty) === null;
      const slab = 12;

      traceIsoDiamond(ctx, ix, iy, TILE_W, TILE_H);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1;
      ctx.stroke();

      // Glowing corridor guide strip
      if (zone === 'corridor') {
        ctx.save();
        ctx.globalAlpha = 0.28 + Math.sin(time * 2.5 + tx + ty) * 0.08;
        traceIsoDiamond(ctx, ix, iy + TILE_H * 0.25, TILE_W * 0.5, TILE_H * 0.5);
        ctx.fillStyle = accent;
        ctx.fill();
        ctx.restore();
      }

      // Subtle architectural trim on wing borders
      if (zone !== 'corridor') {
        const wing = getWingById(zone);
        if (
          tx === wing.bounds.x1 ||
          tx === wing.bounds.x2 ||
          ty === wing.bounds.y1 ||
          ty === wing.bounds.y2
        ) {
          ctx.save();
          ctx.globalAlpha = 0.12;
          traceIsoDiamond(ctx, ix, iy, TILE_W, TILE_H);
          ctx.strokeStyle = accent;
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.restore();
        }
      }

      if (southVoid) {
        ctx.beginPath();
        ctx.moveTo(ix - TILE_W * 0.5, iy + TILE_H * 0.5);
        ctx.lineTo(ix, iy + TILE_H);
        ctx.lineTo(ix, iy + TILE_H + slab);
        ctx.lineTo(ix - TILE_W * 0.5, iy + TILE_H * 0.5 + slab);
        ctx.closePath();
        ctx.fillStyle = '#0d1322';
        ctx.fill();
      }
      if (eastVoid) {
        ctx.beginPath();
        ctx.moveTo(ix + TILE_W * 0.5, iy + TILE_H * 0.5);
        ctx.lineTo(ix, iy + TILE_H);
        ctx.lineTo(ix, iy + TILE_H + slab);
        ctx.lineTo(ix + TILE_W * 0.5, iy + TILE_H * 0.5 + slab);
        ctx.closePath();
        ctx.fillStyle = '#141d33';
        ctx.fill();
      }

      // Draw tall back walls on North (ty - 1 is void) and West (tx - 1 is void) edges
      const northVoid = getTileZone(tx, ty - 1) === null;
      const westVoid = getTileZone(tx - 1, ty) === null;
      const wingRef = zone === 'corridor' ? WINGS[0] : getWingById(zone);

      if (northVoid) {
        // North-East edge runs from (ix, iy) to (ix + TILE_W/2, iy + TILE_H/2)
        ctx.beginPath();
        ctx.moveTo(ix, iy);
        ctx.lineTo(ix + TILE_W * 0.5, iy + TILE_H * 0.5);
        ctx.lineTo(ix + TILE_W * 0.5, iy + TILE_H * 0.5 - wallHeight);
        ctx.lineTo(ix, iy - wallHeight);
        ctx.closePath();
        ctx.fillStyle = highContrast ? '#24304a' : wingRef.wallRight;
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
        ctx.stroke();

        // Neon architectural trim along wall top
        ctx.beginPath();
        ctx.moveTo(ix, iy - wallHeight + 5);
        ctx.lineTo(ix + TILE_W * 0.5, iy + TILE_H * 0.5 - wallHeight + 5);
        ctx.strokeStyle = accent;
        ctx.globalAlpha = 0.65;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.lineWidth = 1;
      }

      if (westVoid) {
        // North-West edge runs from (ix, iy) to (ix - TILE_W/2, iy + TILE_H/2)
        ctx.beginPath();
        ctx.moveTo(ix, iy);
        ctx.lineTo(ix - TILE_W * 0.5, iy + TILE_H * 0.5);
        ctx.lineTo(ix - TILE_W * 0.5, iy + TILE_H * 0.5 - wallHeight);
        ctx.lineTo(ix, iy - wallHeight);
        ctx.closePath();
        ctx.fillStyle = highContrast ? '#182135' : wingRef.wallLeft;
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.07)';
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(ix, iy - wallHeight + 5);
        ctx.lineTo(ix - TILE_W * 0.5, iy + TILE_H * 0.5 - wallHeight + 5);
        ctx.strokeStyle = accent;
        ctx.globalAlpha = 0.45;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.lineWidth = 1;
      }
    }
  }

  // 3. Floor wing title medallions
  for (const w of WINGS) {
    const cx = (w.bounds.x1 + w.bounds.x2 + 1) * 0.5;
    const cy = w.bounds.y2 - 0.6;
    const { ix, iy } = isoWorldOrigin(cx, cy);
    ctx.save();
    ctx.font = '700 11px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = w.accent;
    ctx.globalAlpha = 0.55;
    ctx.fillText(w.shortName.toUpperCase(), ix, iy + 18);
    ctx.restore();
  }

  // 4. Click-to-walk target pulse ring
  if (state.player.targetX !== null && state.player.targetY !== null) {
    const { ix, iy } = isoWorldOrigin(state.player.targetX, state.player.targetY);
    const pulse = (time * 2.2) % 1;
    ctx.save();
    ctx.strokeStyle = `rgba(56, 189, 248, ${1 - pulse})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(ix, iy + TILE_H * 0.5, 10 + pulse * 18, 5 + pulse * 9, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 5. Guided tour golden floor breadcrumb line to guidedExhibit
  if (state.guidedExhibit) {
    const pIso = isoWorldOrigin(state.player.x, state.player.y);
    const gIso = isoWorldOrigin(state.guidedExhibit.x, state.guidedExhibit.y);
    ctx.save();
    ctx.setLineDash([7, 7]);
    ctx.lineDashOffset = -time * 36;
    ctx.strokeStyle = 'rgba(245, 185, 66, 0.72)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(pIso.ix, pIso.iy + TILE_H * 0.5);
    ctx.lineTo(gIso.ix, gIso.iy + TILE_H * 0.5);
    ctx.stroke();
    ctx.restore();
  }

  // 6. Build depth-sorted drawables (exhibits, props, player, bot)
  const drawables: DrawableEntity[] = [];

  for (const prop of PROPS) {
    drawables.push({
      depth: prop.x + prop.y,
      draw: (c) => drawProp(c, prop, time),
    });
  }

  for (const ex of EXHIBITS) {
    const restored = state.restoredIds.has(ex.id);
    const highlighted =
      state.nearbyExhibit?.id === ex.id || state.hoveredExhibit?.id === ex.id;
    const isGuided = state.guidedExhibit?.id === ex.id;
    drawables.push({
      depth: ex.x + ex.y,
      draw: (c) => drawExhibit(c, ex, restored, highlighted, isGuided, time),
    });
  }

  drawables.push({
    depth: state.player.x + state.player.y + 0.05,
    draw: (c) => drawPlayer(c, state.player, time),
  });

  drawables.push({
    depth: state.bot.x + state.bot.y + 0.06,
    draw: (c) => drawGuideBot(c, state.bot, time),
  });

  drawables.sort((a, b) => a.depth - b.depth);
  for (const item of drawables) {
    item.draw(ctx);
  }

  // 7. World celebration sparks
  for (const sp of state.sparks) {
    const { ix, iy } = isoWorldOrigin(sp.wx, sp.wy);
    const alpha = Math.max(0, sp.life / sp.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = sp.color;
    ctx.beginPath();
    ctx.arc(ix, iy + TILE_H * 0.5 - sp.z, 3.2 * alpha + 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();

  // 8. Screen-space floating tooltips for hovered / nearby exhibit
  const activeLabelEx = state.hoveredExhibit ?? state.nearbyExhibit;
  if (activeLabelEx) {
    const restored = state.restoredIds.has(activeLabelEx.id);
    const pos = worldToScreen(activeLabelEx.x, activeLabelEx.y, camera, viewW, viewH, 86);
    drawFloatingBadge(
      ctx,
      pos.sx,
      pos.sy,
      `${activeLabelEx.emoji} ${activeLabelEx.title}`,
      restored ? `${activeLabelEx.year} · Restaurée ✓` : `⚡ SOUVENIR EFFACÉ — Cliquez pour casser les blocs`,
      restored ? activeLabelEx.accent : '#f43f5e'
    );
  }

  // 9. Screen-space Minimap (bottom-right)
  drawMinimap(ctx, viewW, viewH, state);
}

function drawProp(ctx: CanvasRenderingContext2D, prop: PropDef, time: number) {
  const { ix, iy } = isoWorldOrigin(prop.x, prop.y);
  const cy = iy + TILE_H * 0.5;

  if (prop.kind === 'holoCenter') {
    // Glowing circular floor plinth
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(ix, cy, 46, 23, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(245, 185, 66, 0.14)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(245, 185, 66, 0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();

    drawIsoBox(ctx, ix, cy, 46, 23, 18, '#3b4a73', '#1c243d', '#2b3659', 'rgba(255,255,255,0.16)');

    // Rotating 2006 -> 2046 hologram rings
    const bob = Math.sin(time * 2.1) * 5;
    const hY = cy - 46 + bob;
    const grad = ctx.createRadialGradient(ix, hY, 4, ix, hY, 32);
    grad.addColorStop(0, 'rgba(245, 185, 66, 0.85)');
    grad.addColorStop(0.5, 'rgba(56, 189, 248, 0.35)');
    grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(ix, hY, 32, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#f5b942';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(ix, hY, 22, 9, Math.sin(time) * 0.3, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#38bdf8';
    ctx.beginPath();
    ctx.ellipse(ix, hY, 16, 7, -Math.cos(time * 1.3) * 0.45, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#fff8e1';
    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('2006 ⇄ 2046', ix, hY - 22);
    ctx.restore();
    return;
  }

  if (prop.kind === 'plant') {
    // Pot
    drawIsoBox(ctx, ix, cy, 24, 12, 16, '#8b5a3c', '#5e3b25', '#734930');
    // Foliage spheres
    const sway = Math.sin(time * 1.8 + prop.x) * 1.5;
    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.arc(ix - 6 + sway, cy - 26, 11, 0, Math.PI * 2);
    ctx.arc(ix + 7 + sway, cy - 24, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(ix + sway, cy - 33, 12, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  if (prop.kind === 'bench') {
    drawIsoBox(ctx, ix, cy, 38, 17, 11, '#946b47', '#543a24', '#704f32', 'rgba(0,0,0,0.25)');
    return;
  }

  if (prop.kind === 'pillar') {
    drawIsoBox(ctx, ix, cy, 26, 13, 62, '#3b5d8c', '#1c3152', '#284570', 'rgba(56,189,248,0.25)');
  }
}

function drawExhibit(
  ctx: CanvasRenderingContext2D,
  ex: Exhibit,
  restored: boolean,
  highlighted: boolean,
  isGuided: boolean,
  time: number
) {
  const { ix, iy } = isoWorldOrigin(ex.x, ex.y);
  const cy = iy + TILE_H * 0.5;

  // Floor spotlight halo
  ctx.save();
  const haloColor = restored ? ex.accent : '#f43f5e';
  const pulse = 0.5 + 0.5 * Math.sin(time * (restored ? 2.4 : 5.5) + ex.x);
  ctx.beginPath();
  ctx.ellipse(
    ix,
    cy + 2,
    highlighted ? 42 : 34,
    highlighted ? 21 : 17,
    0,
    0,
    Math.PI * 2
  );
  ctx.fillStyle = haloColor;
  ctx.globalAlpha = highlighted ? 0.34 : 0.14 + pulse * 0.08;
  ctx.fill();

  if (highlighted || isGuided) {
    ctx.globalAlpha = 0.85;
    ctx.strokeStyle = isGuided ? '#f5b942' : haloColor;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();

  // Pedestal base
  const pedTop = restored ? '#384668' : '#3a2234';
  const pedLeft = restored ? '#1c243a' : '#241220';
  const pedRight = restored ? '#2a3554' : '#321a2d';
  drawIsoBox(
    ctx,
    ix,
    cy,
    40,
    20,
    24,
    pedTop,
    pedLeft,
    pedRight,
    restored ? 'rgba(255,255,255,0.22)' : 'rgba(244,63,94,0.45)'
  );

  // Pedestal accent ring
  ctx.save();
  ctx.strokeStyle = haloColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(ix - 20, cy - 23);
  ctx.lineTo(ix, cy - 13);
  ctx.lineTo(ix + 20, cy - 23);
  ctx.stroke();
  ctx.restore();

  const bob = Math.sin(time * 2.8 + ex.x * 1.7) * 5;
  const artY = cy - 48 + bob;

  if (restored) {
    // Glass vitrine shimmer behind artifact
    ctx.save();
    ctx.fillStyle = 'rgba(186, 230, 253, 0.11)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.rect(ix - 17, cy - 68, 34, 44);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Glowing procedural artifact
    drawArtifact(ctx, ex, ix, artY, time);
  } else {
    // CORRUPTED MEMORY — glitching DOM bricks & warning beacon!
    ctx.save();
    const jitterX = Math.sin(time * 27 + ex.x) > 0.78 ? (Math.random() - 0.5) * 6 : 0;
    // Floating red/violet corrupted data blocks
    for (let i = 0; i < 4; i++) {
      const a = time * 2.4 + (i * Math.PI) / 2;
      const bx = ix + Math.cos(a) * 16 + jitterX;
      const by = artY + Math.sin(a * 1.4) * 9;
      ctx.fillStyle = i % 2 === 0 ? '#f43f5e' : '#a855f7';
      ctx.fillRect(bx - 6, by - 4, 12, 8);
      ctx.strokeStyle = '#ffe4e6';
      ctx.lineWidth = 1;
      ctx.strokeRect(bx - 6, by - 4, 12, 8);
    }

    // Center glitch core
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 2;
    ctx.fillRect(ix - 14 + jitterX, artY - 12, 28, 22);
    ctx.strokeRect(ix - 14 + jitterX, artY - 12, 28, 22);

    ctx.fillStyle = '#fda4af';
    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('404', ix + jitterX, artY + 3);

    // Floating exclamation tag above
    const bounce = Math.abs(Math.sin(time * 4)) * 6;
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(ix, cy - 78 - bounce, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 12px "Space Grotesk", sans-serif';
    ctx.fillText('⚡', ix, cy - 74 - bounce);
    ctx.restore();
  }
}

function drawArtifact(
  ctx: CanvasRenderingContext2D,
  ex: Exhibit,
  x: number,
  y: number,
  time: number
) {
  ctx.save();
  // Soft glow
  const g = ctx.createRadialGradient(x, y, 2, x, y, 22);
  g.addColorStop(0, ex.accent);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = 0.45;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Emoji + crisp orbital halo
  ctx.strokeStyle = ex.accent;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(x, y + 6, 15, 5, Math.sin(time * 1.5) * 0.25, 0, Math.PI * 2);
  ctx.stroke();

  ctx.font = '22px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(ex.emoji, x, y - 2);
  ctx.restore();
}

function drawPlayer(ctx: CanvasRenderingContext2D, player: PlayerState, time: number) {
  const { ix, iy } = isoWorldOrigin(player.x, player.y);
  const cy = iy + TILE_H * 0.5;
  const moving = Math.hypot(player.vx, player.vy) > 0.05;
  const bob = moving ? Math.abs(Math.sin(player.walkPhase * 10)) * 4 : Math.sin(time * 2.5) * 1.2;

  ctx.save();
  // Shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
  ctx.beginPath();
  ctx.ellipse(ix, cy + 2, 13, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs
  const legSwing = moving ? Math.sin(player.walkPhase * 10) * 4 : 0;
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(ix - 4, cy - 12 - bob);
  ctx.lineTo(ix - 4 + legSwing, cy - 1);
  ctx.moveTo(ix + 4, cy - 12 - bob);
  ctx.lineTo(ix + 4 - legSwing, cy - 1);
  ctx.stroke();

  // Coat / Torso (Time traveler jacket)
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.roundRect(ix - 9, cy - 29 - bob, 18, 19, 6);
  ctx.fill();
  ctx.strokeStyle = '#e0f2fe';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Gold scarf
  ctx.fillStyle = '#f5b942';
  ctx.fillRect(ix - 8, cy - 29 - bob, 16, 4);

  // Head
  ctx.fillStyle = '#fde68a';
  ctx.beginPath();
  ctx.arc(ix, cy - 37 - bob, 8.5, 0, Math.PI * 2);
  ctx.fill();

  // Hair / Visor cap
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(ix, cy - 39.5 - bob, 8.5, Math.PI, Math.PI * 2);
  ctx.fill();

  // Eyes facing subtle direction
  const lookX = Math.max(-2.5, Math.min(2.5, player.facingX * 2.5));
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(ix - 2.5 + lookX, cy - 36.5 - bob, 1.3, 0, Math.PI * 2);
  ctx.arc(ix + 2.5 + lookX, cy - 36.5 - bob, 1.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawGuideBot(ctx: CanvasRenderingContext2D, bot: BotState, time: number) {
  const { ix, iy } = isoWorldOrigin(bot.x, bot.y);
  const cy = iy + TILE_H * 0.5;
  const hover = Math.sin(time * 3.8) * 5;

  ctx.save();
  // Soft cyan ground glow
  ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
  ctx.beginPath();
  ctx.ellipse(ix, cy + 2, 10, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Bot sphere body
  const by = cy - 28 + hover;
  ctx.fillStyle = '#f8fafc';
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(ix, by, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Visor
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.roundRect(ix - 6.5, by - 3.5, 13, 6.5, 3);
  ctx.fill();

  // Blinking happy cyan eyes
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(ix - 4, by - 1.5, 2.5, 2.5);
  ctx.fillRect(ix + 1.5, by - 1.5, 2.5, 2.5);

  // Antenna
  ctx.strokeStyle = '#f5b942';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(ix, by - 9.5);
  ctx.lineTo(ix, by - 15);
  ctx.stroke();
  ctx.fillStyle = '#f5b942';
  ctx.beginPath();
  ctx.arc(ix, by - 16, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFloatingBadge(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  title: string,
  sub: string,
  accent: string
) {
  ctx.save();
  ctx.font = '700 13px "Space Grotesk", sans-serif';
  const tw = ctx.measureText(title).width;
  ctx.font = '600 11px "Space Grotesk", sans-serif';
  const sw = ctx.measureText(sub).width;
  const w = Math.max(tw, sw) + 28;
  const h = 44;
  const bx = Math.max(12, Math.min(ctx.canvas.width - w - 12, x - w * 0.5));
  const by = Math.max(78, y - h);

  ctx.fillStyle = 'rgba(10, 15, 30, 0.92)';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(bx, by, w, h, 10);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 13px "Space Grotesk", sans-serif';
  ctx.fillText(title, bx + w * 0.5, by + 18);

  ctx.fillStyle = accent;
  ctx.font = '600 11px "Space Grotesk", sans-serif';
  ctx.fillText(sub, bx + w * 0.5, by + 35);
  ctx.restore();
}

function drawMinimap(
  ctx: CanvasRenderingContext2D,
  viewW: number,
  viewH: number,
  state: MuseumRenderState
) {
  const scale = 6.2;
  const pad = 12;
  const mapW = MAP_WIDTH * scale + pad * 2;
  const mapH = MAP_HEIGHT * scale + pad * 2;
  const ox = viewW - mapW - 18;
  const oy = viewH - mapH - 18;

  if (viewW < 640) return;

  ctx.save();
  ctx.fillStyle = 'rgba(10, 15, 28, 0.82)';
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(ox, oy, mapW, mapH, 12);
  ctx.fill();
  ctx.stroke();

  // Corridors
  ctx.fillStyle = 'rgba(148, 163, 184, 0.3)';
  for (const c of CORRIDORS) {
    ctx.fillRect(
      ox + pad + c.x1 * scale,
      oy + pad + c.y1 * scale,
      (c.x2 - c.x1 + 1) * scale,
      (c.y2 - c.y1 + 1) * scale
    );
  }

  // Wings
  for (const w of WINGS) {
    ctx.fillStyle = w.accent;
    ctx.globalAlpha = 0.24;
    ctx.fillRect(
      ox + pad + w.bounds.x1 * scale,
      oy + pad + w.bounds.y1 * scale,
      (w.bounds.x2 - w.bounds.x1 + 1) * scale,
      (w.bounds.y2 - w.bounds.y1 + 1) * scale
    );
    ctx.globalAlpha = 0.7;
    ctx.strokeStyle = w.accent;
    ctx.strokeRect(
      ox + pad + w.bounds.x1 * scale,
      oy + pad + w.bounds.y1 * scale,
      (w.bounds.x2 - w.bounds.x1 + 1) * scale,
      (w.bounds.y2 - w.bounds.y1 + 1) * scale
    );
  }
  ctx.globalAlpha = 1;

  // Exhibits dots
  for (const ex of EXHIBITS) {
    const restored = state.restoredIds.has(ex.id);
    const exX = ox + pad + ex.x * scale;
    const exY = oy + pad + ex.y * scale;
    ctx.fillStyle = restored ? '#34d399' : '#f43f5e';
    ctx.beginPath();
    ctx.arc(exX, exY, restored ? 3.2 : 3.8 + Math.sin(state.time * 6) * 0.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Player dot
  const px = ox + pad + state.player.x * scale;
  const py = oy + pad + state.player.y * scale;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(px, py, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.restore();
}

export function getWingAt(wx: number, wy: number): WingId {
  const zone = getTileZone(Math.floor(wx), Math.floor(wy));
  if (zone && zone !== 'corridor') return zone;
  // Nearest wing fallback while inside a corridor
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
