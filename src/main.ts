import './style.css';
import {
  EXHIBITS,
  Exhibit,
  WingId,
  getWingById,
  isWalkable,
} from './data/museumData';
import { sound } from './audio/sound';
import { Camera, isoWorldOrigin, screenToWorld, worldToScreen } from './engine/isoMath';
import {
  BotState,
  PlayerState,
  Spark,
  getWingAt,
  renderMuseum,
} from './engine/museumRenderer';
import {
  getArtifactSprite,
  getGlitchSprite,
  getLinusPortrait,
  getPaintingSprite,
} from './engine/pixelArt';
import { BrickBreakerGame } from './games/brickBreaker';
import { DomDestroyerMode } from './games/domDestroyer';

const STORAGE_KEY = 'chrono_musee_2046_restored_v1';

// ── DOM References ────────────────────────────────────────────────────────────
const canvas = document.getElementById('museum-canvas') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;

const memoryCountEl = document.getElementById('memory-count')!;
const memoryFillEl = document.getElementById('memory-fill') as HTMLElement;
const roomDotEl = document.getElementById('room-dot') as HTMLElement;
const roomEraEl = document.getElementById('room-era')!;
const roomNameEl = document.getElementById('room-name')!;
const guideTextEl = document.getElementById('guide-text')!;
const guideNextBtn = document.getElementById('guide-next') as HTMLButtonElement;
const guideAvatarCanvas = document.getElementById('guide-avatar-canvas') as HTMLCanvasElement;

// Draw Linus Torvalds 16-bit portrait into the RPG dialog box
{
  const gctx = guideAvatarCanvas.getContext('2d');
  if (gctx) {
    gctx.imageSmoothingEnabled = false;
    gctx.drawImage(getLinusPortrait(), 0, 0, guideAvatarCanvas.width, guideAvatarCanvas.height);
  }
}

const interactPrompt = document.getElementById('interact-prompt')!;
const interactBtn = document.getElementById('interact-btn') as HTMLButtonElement;
const interactLabel = document.getElementById('interact-label')!;

const btnTour = document.getElementById('btn-tour') as HTMLButtonElement;
const btnCatalog = document.getElementById('btn-catalog') as HTMLButtonElement;
const btnA11y = document.getElementById('btn-a11y') as HTMLButtonElement;
const btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
const btnDestroySite = document.getElementById('btn-destroy-site') as HTMLButtonElement;

// Intro modal
const introModal = document.getElementById('intro-modal')!;
const btnStartMuseum = document.getElementById('btn-start-museum')!;
const btnStartTour = document.getElementById('btn-start-tour')!;

// Exhibit modal
const exhibitModal = document.getElementById('exhibit-modal')!;
const exhibitClose = document.getElementById('exhibit-close')!;
const exhibitArtCanvas = document.getElementById('exhibit-art-canvas') as HTMLCanvasElement;
const exhibitTag = document.getElementById('exhibit-tag')!;
const exhibitYear = document.getElementById('exhibit-year')!;
const exhibitTitle = document.getElementById('exhibit-title')!;
const exhibitSubtitle = document.getElementById('exhibit-subtitle')!;
const exhibitStory = document.getElementById('exhibit-story')!;
const exhibitOrigin = document.getElementById('exhibit-origin')!;
const exhibitImpact = document.getElementById('exhibit-impact')!;
const exhibitQuote = document.getElementById('exhibit-quote')!;
const btnSpeak = document.getElementById('btn-speak')!;
const btnReplayBreaker = document.getElementById('btn-replay-breaker')!;
const btnNextExhibit = document.getElementById('btn-next-exhibit')!;

// Breaker modal
const breakerModal = document.getElementById('breaker-modal')!;
const breakerCanvas = document.getElementById('breaker-canvas') as HTMLCanvasElement;
const breakerTitle = document.getElementById('breaker-title')!;
const breakerClose = document.getElementById('breaker-close')!;
const brkScore = document.getElementById('brk-score')!;
const brkCombo = document.getElementById('brk-combo')!;
const brkLives = document.getElementById('brk-lives')!;
const breakerOverlay = document.getElementById('breaker-overlay')!;
const brkOvTitle = document.getElementById('brk-ov-title')!;
const brkOvText = document.getElementById('brk-ov-text')!;
const brkOvPrimary = document.getElementById('brk-ov-primary')!;
const brkOvRetry = document.getElementById('brk-ov-retry')!;

// Catalog modal
const catalogModal = document.getElementById('catalog-modal')!;
const catalogClose = document.getElementById('catalog-close')!;
const catalogGrid = document.getElementById('catalog-grid')!;

// DOM Destroyer mode
const domDestroyCanvas = document.getElementById('dom-destroy-canvas') as HTMLCanvasElement;
const domDestroyHud = document.getElementById('dom-destroy-hud')!;
const domPctEl = document.getElementById('dom-pct')!;
const domScoreEl = document.getElementById('dom-score')!;
const domLastHitEl = document.getElementById('dom-last-hit')!;
const btnRepairSite = document.getElementById('btn-repair-site')!;

// Wing switcher buttons
const wingButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('.wing-pill'));

// ── State ─────────────────────────────────────────────────────────────────────
const restoredIds = loadRestoredIds();
const hallSpawn = getWingById('hall').spawn;

const player: PlayerState = {
  x: hallSpawn.x,
  y: hallSpawn.y,
  vx: 0,
  vy: 0,
  facingX: 0,
  facingY: 1,
  walkPhase: 0,
  targetX: null,
  targetY: null,
};

const bot: BotState = {
  x: hallSpawn.x - 1.0,
  y: hallSpawn.y - 0.8,
};

const startIso = isoWorldOrigin(player.x, player.y);
const camera: Camera = {
  x: startIso.ix,
  y: startIso.iy,
  zoom: 1.08,
};

const keys = new Set<string>();
const sparks: Spark[] = [];

let nearbyExhibit: Exhibit | null = null;
let hoveredExhibit: Exhibit | null = null;
let pendingClickExhibit: Exhibit | null = null;
let guidedExhibit: Exhibit | null = null;
let activeExhibit: Exhibit | null = null;
let currentWing: WingId = 'hall';
let highContrast = false;
let stepSoundCooldown = 0;

let activeBreaker: BrickBreakerGame | null = null;

const domDestroyer = new DomDestroyerMode(domDestroyCanvas, {
  onStats: (pct, score, msg) => {
    domPctEl.textContent = `${pct}%`;
    domScoreEl.textContent = String(score);
    domLastHitEl.textContent = msg;
  },
});

function loadRestoredIds(): Set<string> {
  const base = new Set<string>(
    EXHIBITS.filter((e) => e.initiallyRestored).map((e) => e.id)
  );
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as string[];
      parsed.forEach((id) => base.add(id));
    }
  } catch {
    // Ignore storage errors
  }
  return base;
}

function saveRestoredIds() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(restoredIds)));
  } catch {
    // Ignore storage errors
  }
}

function anyModalOpen(): boolean {
  return (
    !introModal.classList.contains('hidden') ||
    !exhibitModal.classList.contains('hidden') ||
    !breakerModal.classList.contains('hidden') ||
    !catalogModal.classList.contains('hidden') ||
    domDestroyer.isActive()
  );
}

// ── UI Updates ────────────────────────────────────────────────────────────────
function updateMemoryHud() {
  const count = restoredIds.size;
  const total = EXHIBITS.length;
  memoryCountEl.textContent = `${count} / ${total}`;
  memoryFillEl.style.width = `${Math.round((count / total) * 100)}%`;
}

function updateWingHud(wingId: WingId) {
  if (currentWing === wingId) return;
  currentWing = wingId;
  const wing = getWingById(wingId);
  roomDotEl.style.background = wing.accent;
  roomDotEl.style.boxShadow = `0 0 10px ${wing.accent}`;
  roomEraEl.textContent = wing.era;
  roomNameEl.textContent = wing.name;
  wingButtons.forEach((b) => {
    b.classList.toggle('active', b.dataset.wing === wingId);
  });
}

function spawnWorldSparks(wx: number, wy: number, color: string, count = 26) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 0.8 + Math.random() * 2.2;
    sparks.push({
      wx,
      wy,
      z: 22 + Math.random() * 28,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      vz: 28 + Math.random() * 52,
      life: 0.7 + Math.random() * 0.7,
      maxLife: 1.4,
      color,
    });
  }
}

function teleportTo(wx: number, wy: number, accent = '#38bdf8') {
  player.x = wx;
  player.y = wy;
  player.targetX = null;
  player.targetY = null;
  bot.x = wx - 0.9;
  bot.y = wy - 0.7;
  spawnWorldSparks(wx, wy, accent, 18);
  sound.click();
}

function teleportNearExhibit(ex: Exhibit) {
  if (isWalkable(ex.viewX, ex.viewY)) {
    teleportTo(ex.viewX, ex.viewY, ex.accent);
    return;
  }
  const wing = getWingById(ex.wing);
  teleportTo(wing.spawn.x, wing.spawn.y, wing.accent);
}

// ── Guided Tour (Linus Torvalds) ──────────────────────────────────────────────
function advanceGuidedTour(teleportIfFar = false) {
  // Prefer next corrupted exhibit, else cycle through all exhibits
  const corrupted = EXHIBITS.filter((e) => !restoredIds.has(e.id));
  let target: Exhibit;
  if (corrupted.length > 0) {
    const idx = guidedExhibit
      ? corrupted.findIndex((e) => e.id === guidedExhibit?.id)
      : -1;
    target = corrupted[(idx + 1) % corrupted.length];
  } else {
    const idx = guidedExhibit
      ? EXHIBITS.findIndex((e) => e.id === guidedExhibit?.id)
      : -1;
    target = EXHIBITS[(idx + 1) % EXHIBITS.length];
  }

  guidedExhibit = target;
  const wing = getWingById(target.wing);
  const isRestored = restoredIds.has(target.id);

  guideTextEl.textContent = isRestored
    ? `Direction « ${target.title} » (${wing.shortName}). Toutes les œuvres sont restaurées — profitez de la visite !`
    : `Cap sur « ${target.title} » (${target.year}, ${wing.shortName}) ! Suivez le tracé doré et cassez les blocs d'oubli.`;

  if (teleportIfFar) {
    const d = Math.hypot(player.x - target.x, player.y - target.y);
    if (d > 4.5) {
      teleportNearExhibit(target);
    }
  }
  sound.click();
}

// ── Exhibit & Brick-Breaker Modals ────────────────────────────────────────────
function interactWithExhibit(ex: Exhibit) {
  activeExhibit = ex;
  if (restoredIds.has(ex.id)) {
    openExhibitModal(ex);
  } else {
    openBreakerModal(ex);
  }
}

function openExhibitModal(ex: Exhibit) {
  activeExhibit = ex;
  sound.stopSpeaking();

  const actx = exhibitArtCanvas.getContext('2d');
  if (actx) {
    actx.imageSmoothingEnabled = false;
    actx.clearRect(0, 0, exhibitArtCanvas.width, exhibitArtCanvas.height);
    const sprite =
      ex.display === 'pedestal'
        ? getArtifactSprite(ex.artifactKind)
        : getPaintingSprite(ex.artifactKind);
    if (ex.display === 'pedestal') {
      actx.drawImage(sprite, 12, 0, 72, 72);
    } else {
      actx.drawImage(sprite, 0, 0, exhibitArtCanvas.width, exhibitArtCanvas.height);
    }
  }

  exhibitTag.textContent = ex.category;
  exhibitYear.textContent = ex.year;
  exhibitTitle.textContent = ex.title;
  exhibitSubtitle.textContent = ex.subtitle;
  exhibitStory.textContent = ex.story;
  exhibitOrigin.textContent = ex.origin;
  exhibitImpact.textContent = ex.impact;
  exhibitQuote.textContent = ex.quote;

  exhibitModal.classList.remove('hidden');
  sound.click();
}

function closeExhibitModal() {
  sound.stopSpeaking();
  exhibitModal.classList.add('hidden');
}

function renderLivesPips(lives: number) {
  brkLives.innerHTML = '';
  for (let i = 0; i < 3; i++) {
    const pip = document.createElement('span');
    pip.className = i < lives ? 'life-pip' : 'life-pip lost';
    brkLives.appendChild(pip);
  }
}

function openBreakerModal(ex: Exhibit) {
  activeExhibit = ex;
  closeExhibitModal();
  closeCatalogModal();
  breakerOverlay.classList.add('hidden');
  breakerTitle.textContent = `Restaurer : ${ex.title} (${ex.year})`;
  breakerModal.classList.remove('hidden');

  if (activeBreaker) {
    activeBreaker.destroy();
    activeBreaker = null;
  }

  activeBreaker = new BrickBreakerGame(breakerCanvas, ex, {
    onHudUpdate: (score, combo, lives) => {
      brkScore.textContent = String(score);
      brkCombo.textContent = `x${combo}`;
      renderLivesPips(lives);
    },
    onWin: (score) => {
      const wasNew = !restoredIds.has(ex.id);
      restoredIds.add(ex.id);
      saveRestoredIds();
      updateMemoryHud();
      spawnWorldSparks(ex.x, ex.y, ex.accent, 42);

      brkOvTitle.textContent = 'Souvenir restauré !';
      brkOvText.textContent = wasNew
        ? `Bravo ! Vous avez défragmenté « ${ex.title} » (score : ${score}) et sauvegardé ce souvenir de ${ex.year} dans le musée !`
        : `Super partie (score : ${score}) ! Le souvenir « ${ex.title} » est intact dans le musée.`;
      brkOvPrimary.textContent = "Découvrir l'œuvre >";
      brkOvRetry.classList.add('hidden');
      breakerOverlay.classList.remove('hidden');

      if (restoredIds.size === EXHIBITS.length) {
        guideTextEl.textContent =
          'Commit propre ! Les 10 réussites de 2006–2046 sont restaurées. Essayez le bouton CASSE-SITE pour démolir toute l\'interface !';
      } else {
        guideTextEl.textContent = `Patch appliqué sur « ${ex.title} » ! Plus que ${
          EXHIBITS.length - restoredIds.size
        } œuvres à restaurer.`;
      }
    },
    onGameOver: (score) => {
      brkOvTitle.textContent = 'Mémoire encore brouillée…';
      brkOvText.textContent = `Score atteint : ${score}. Les blocs d'oubli résistent encore — retentez votre chance !`;
      brkOvPrimary.textContent = 'Rejouer';
      brkOvRetry.classList.add('hidden');
      breakerOverlay.classList.remove('hidden');
    },
  });

  activeBreaker.start();
}

function closeBreakerModal() {
  if (activeBreaker) {
    activeBreaker.destroy();
    activeBreaker = null;
  }
  breakerModal.classList.add('hidden');
}

// ── Accessible Catalog Modal ──────────────────────────────────────────────────
function openCatalogModal() {
  catalogGrid.innerHTML = '';
  for (const ex of EXHIBITS) {
    const ok = restoredIds.has(ex.id);
    const wing = getWingById(ex.wing);
    const btn = document.createElement('button');
    btn.className = `catalog-item ${ok ? 'restored' : 'corrupted'}`;

    const top = document.createElement('div');
    top.className = 'cat-top';

    const thumb = document.createElement('canvas');
    thumb.className = 'cat-thumb';
    thumb.width = 40;
    thumb.height = 30;
    const tctx = thumb.getContext('2d');
    if (tctx) {
      tctx.imageSmoothingEnabled = false;
      const src = ok
        ? ex.display === 'pedestal'
          ? getArtifactSprite(ex.artifactKind)
          : getPaintingSprite(ex.artifactKind)
        : getGlitchSprite();
      tctx.drawImage(src, 0, 0, 40, 30);
    }

    const status = document.createElement('span');
    status.className = `cat-status ${ok ? 'ok' : 'err'}`;
    status.textContent = ok ? 'RESTAURÉE' : 'À CASSER';

    top.appendChild(thumb);
    top.appendChild(status);

    const title = document.createElement('div');
    title.className = 'cat-title';
    title.textContent = ex.title;

    const meta = document.createElement('div');
    meta.className = 'cat-meta';
    meta.textContent = `${ex.year} · ${wing.shortName}`;

    btn.appendChild(top);
    btn.appendChild(title);
    btn.appendChild(meta);

    btn.addEventListener('click', () => {
      closeCatalogModal();
      teleportNearExhibit(ex);
      interactWithExhibit(ex);
    });
    catalogGrid.appendChild(btn);
  }
  catalogModal.classList.remove('hidden');
  sound.click();
}

function closeCatalogModal() {
  catalogModal.classList.add('hidden');
}

// ── DOM Destroyer Mode (CASSE-SITE TOTAL) ─────────────────────────────────────
function launchDomDestroyer() {
  introModal.classList.add('hidden');
  closeExhibitModal();
  closeBreakerModal();
  closeCatalogModal();
  domDestroyHud.classList.remove('hidden');
  domDestroyer.start();
}

function repairSiteFromDestroyer() {
  domDestroyer.stopAndRepair();
  domDestroyHud.classList.add('hidden');
}

// ── Event Listeners ───────────────────────────────────────────────────────────
btnStartMuseum.addEventListener('click', () => {
  introModal.classList.add('hidden');
  sound.click();
  canvas.focus();
});

btnStartTour.addEventListener('click', () => {
  introModal.classList.add('hidden');
  advanceGuidedTour(false);
  canvas.focus();
});

btnTour.addEventListener('click', () => advanceGuidedTour(true));
guideNextBtn.addEventListener('click', () => advanceGuidedTour(true));
btnCatalog.addEventListener('click', openCatalogModal);

btnA11y.addEventListener('click', () => {
  highContrast = !highContrast;
  document.body.classList.toggle('high-contrast', highContrast);
  btnA11y.setAttribute('aria-pressed', String(highContrast));
  sound.click();
});

btnMute.addEventListener('click', () => {
  sound.muted = !sound.muted;
  btnMute.textContent = sound.muted ? 'SON: OFF' : 'SON: ON';
  btnMute.setAttribute('aria-pressed', String(sound.muted));
});

btnDestroySite.addEventListener('click', launchDomDestroyer);
btnRepairSite.addEventListener('click', repairSiteFromDestroyer);

wingButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const id = btn.dataset.wing as WingId;
    const w = getWingById(id);
    teleportTo(w.spawn.x, w.spawn.y, w.accent);
    updateWingHud(id);
  });
});

interactBtn.addEventListener('click', () => {
  if (nearbyExhibit) interactWithExhibit(nearbyExhibit);
});

exhibitClose.addEventListener('click', closeExhibitModal);
btnSpeak.addEventListener('click', () => {
  if (!activeExhibit) return;
  const text = `${activeExhibit.title}, ${activeExhibit.year}. ${activeExhibit.subtitle}. ${activeExhibit.story} Impact en 2046 : ${activeExhibit.impact}`;
  sound.speak(text);
});
btnReplayBreaker.addEventListener('click', () => {
  if (activeExhibit) openBreakerModal(activeExhibit);
});
btnNextExhibit.addEventListener('click', () => {
  closeExhibitModal();
  advanceGuidedTour(true);
});

breakerClose.addEventListener('click', closeBreakerModal);
brkOvPrimary.addEventListener('click', () => {
  if (!activeExhibit) return;
  if (restoredIds.has(activeExhibit.id) && brkOvPrimary.textContent?.includes('Découvrir')) {
    closeBreakerModal();
    openExhibitModal(activeExhibit);
  } else if (activeBreaker) {
    breakerOverlay.classList.add('hidden');
    activeBreaker.restart();
  }
});
brkOvRetry.addEventListener('click', () => {
  if (activeBreaker) {
    breakerOverlay.classList.add('hidden');
    activeBreaker.restart();
  }
});

catalogClose.addEventListener('click', closeCatalogModal);

// Keyboard navigation
window.addEventListener('keydown', (e) => {
  // Ctrl+Z repairs the site in Casse-Site Total mode!
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && domDestroyer.isActive()) {
    e.preventDefault();
    repairSiteFromDestroyer();
    return;
  }

  if (e.key === 'Escape') {
    if (domDestroyer.isActive()) {
      repairSiteFromDestroyer();
      return;
    }
    if (!breakerModal.classList.contains('hidden')) {
      closeBreakerModal();
      return;
    }
    if (!exhibitModal.classList.contains('hidden')) {
      closeExhibitModal();
      return;
    }
    if (!catalogModal.classList.contains('hidden')) {
      closeCatalogModal();
      return;
    }
    if (!introModal.classList.contains('hidden')) {
      introModal.classList.add('hidden');
      return;
    }
  }

  if (anyModalOpen()) return;

  const k = e.key.toLowerCase();
  keys.add(k);

  if ((k === 'e' || k === ' ' || k === 'enter') && nearbyExhibit) {
    e.preventDefault();
    interactWithExhibit(nearbyExhibit);
  }
});

window.addEventListener('keyup', (e) => {
  keys.delete(e.key.toLowerCase());
});

// Canvas mouse click (walk to floor OR click a wall painting / pedestal exhibit!)
function findExhibitAtScreen(sx: number, sy: number): Exhibit | null {
  let best: Exhibit | null = null;
  let bestDist = 58;
  for (const ex of EXHIBITS) {
    const zOff = ex.display === 'pedestal' ? 40 : 48;
    const xOff = ex.display === 'wall-ne' ? 0.35 : ex.display === 'wall-nw' ? -0.35 : 0;
    const pos = worldToScreen(ex.x + xOff, ex.y, camera, canvas.width, canvas.height, zOff);
    const d = Math.hypot(sx - pos.sx, sy - pos.sy);
    if (d < bestDist) {
      bestDist = d;
      best = ex;
    }
  }
  return best;
}

canvas.addEventListener('mousemove', (e) => {
  if (anyModalOpen()) return;
  const rect = canvas.getBoundingClientRect();
  hoveredExhibit = findExhibitAtScreen(e.clientX - rect.left, e.clientY - rect.top);
});

canvas.addEventListener('mousedown', (e) => {
  if (anyModalOpen()) return;
  const rect = canvas.getBoundingClientRect();
  const sx = e.clientX - rect.left;
  const sy = e.clientY - rect.top;

  const clickedEx = findExhibitAtScreen(sx, sy);
  if (clickedEx) {
    const dist = Math.hypot(player.x - clickedEx.viewX, player.y - clickedEx.viewY);
    if (dist < 1.9) {
      interactWithExhibit(clickedEx);
    } else {
      pendingClickExhibit = clickedEx;
      player.targetX = clickedEx.viewX;
      player.targetY = clickedEx.viewY;
      sound.click();
    }
    return;
  }

  const { wx, wy } = screenToWorld(sx, sy, camera, canvas.width, canvas.height);
  pendingClickExhibit = null;
  if (isWalkable(wx, wy)) {
    player.targetX = wx;
    player.targetY = wy;
  }
});

canvas.addEventListener(
  'wheel',
  (e) => {
    if (anyModalOpen()) return;
    e.preventDefault();
    const factor = e.deltaY > 0 ? 0.92 : 1.08;
    camera.zoom = Math.max(0.7, Math.min(1.55, camera.zoom * factor));
  },
  { passive: false }
);

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Initial HUD sync
updateMemoryHud();
const initWing = getWingById('hall');
roomDotEl.style.background = initWing.accent;
roomEraEl.textContent = initWing.era;
roomNameEl.textContent = initWing.name;

// ── Main Museum 60fps Game Loop ───────────────────────────────────────────────
let lastFrame = performance.now();
let elapsed = 0;

function tick(now: number) {
  const dt = Math.min(0.04, (now - lastFrame) / 1000);
  lastFrame = now;
  elapsed += dt;

  if (!anyModalOpen()) {
    updateMovement(dt);
  }

  // Smooth camera follow
  const pIso = isoWorldOrigin(player.x, player.y);
  const lerp = 1 - Math.exp(-7 * dt);
  camera.x += (pIso.ix - camera.x) * lerp;
  camera.y += (pIso.iy - camera.y) * lerp;

  // Update guide bot smoothly orbiting player or beckoning toward guidedExhibit
  let botGoalX = player.x - 0.95 + Math.cos(elapsed * 1.4) * 0.25;
  let botGoalY = player.y - 0.85 + Math.sin(elapsed * 1.4) * 0.25;
  if (guidedExhibit) {
    const dx = guidedExhibit.x - player.x;
    const dy = guidedExhibit.y - player.y;
    const d = Math.hypot(dx, dy);
    if (d > 1.8) {
      botGoalX = player.x + (dx / d) * 1.35;
      botGoalY = player.y + (dy / d) * 1.35;
    }
  }
  const botLerp = 1 - Math.exp(-4.5 * dt);
  bot.x += (botGoalX - bot.x) * botLerp;
  bot.y += (botGoalY - bot.y) * botLerp;

  // Update celebration sparks
  for (let i = sparks.length - 1; i >= 0; i--) {
    const sp = sparks[i];
    sp.wx += sp.vx * dt;
    sp.wy += sp.vy * dt;
    sp.z += sp.vz * dt;
    sp.vz -= 95 * dt;
    sp.life -= dt;
    if (sp.life <= 0) sparks.splice(i, 1);
  }

  // Detect nearest exhibit (measuring from its standing view point so wall paintings feel natural!)
  let closest: Exhibit | null = null;
  let bestD = 1.65;
  for (const ex of EXHIBITS) {
    const d = Math.hypot(player.x - ex.viewX, player.y - ex.viewY);
    if (d < bestD) {
      bestD = d;
      closest = ex;
    }
  }
  nearbyExhibit = closest;

  if (nearbyExhibit && !anyModalOpen()) {
    interactPrompt.classList.remove('hidden');
    const isRestored = restoredIds.has(nearbyExhibit.id);
    interactLabel.textContent = isRestored
      ? `Découvrir : ${nearbyExhibit.title}`
      : `[404] Casser les blocs : ${nearbyExhibit.title}`;
  } else {
    interactPrompt.classList.add('hidden');
  }

  updateWingHud(getWingAt(player.x, player.y));

  renderMuseum(ctx, canvas.width, canvas.height, {
    player,
    bot,
    camera,
    restoredIds,
    nearbyExhibit,
    hoveredExhibit,
    guidedExhibit,
    highContrast,
    time: elapsed,
    sparks,
  });

  requestAnimationFrame(tick);
}

function updateMovement(dt: number) {
  // Screen-aligned isometric inputs:
  // Screen Up = (-1, -1), Screen Down = (+1, +1), Screen Right = (+1, -1), Screen Left = (-1, +1)
  let screenX = 0;
  let screenY = 0;
  if (keys.has('arrowup') || keys.has('z') || keys.has('w')) screenY -= 1;
  if (keys.has('arrowdown') || keys.has('s')) screenY += 1;
  if (keys.has('arrowleft') || keys.has('q') || keys.has('a')) screenX -= 1;
  if (keys.has('arrowright') || keys.has('d')) screenX += 1;

  let moveX = 0;
  let moveY = 0;
  const speed = 5.4;

  if (screenX !== 0 || screenY !== 0) {
    // Cancel click-to-walk on manual keyboard movement
    player.targetX = null;
    player.targetY = null;
    pendingClickExhibit = null;

    moveX = screenX + screenY;
    moveY = screenY - screenX;
    const len = Math.hypot(moveX, moveY) || 1;
    moveX = (moveX / len) * speed;
    moveY = (moveY / len) * speed;
  } else if (player.targetX !== null && player.targetY !== null) {
    const dx = player.targetX - player.x;
    const dy = player.targetY - player.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 0.22) {
      player.targetX = null;
      player.targetY = null;
      if (pendingClickExhibit) {
        const target = pendingClickExhibit;
        pendingClickExhibit = null;
        if (Math.hypot(player.x - target.viewX, player.y - target.viewY) < 1.9) {
          interactWithExhibit(target);
        }
      }
    } else {
      moveX = (dx / dist) * speed;
      moveY = (dy / dist) * speed;
    }
  }

  player.vx = moveX;
  player.vy = moveY;

  if (Math.hypot(moveX, moveY) > 0.1) {
    const nx = player.x + moveX * dt;
    const ny = player.y + moveY * dt;
    let moved = false;

    if (isWalkable(nx, ny)) {
      player.x = nx;
      player.y = ny;
      moved = true;
    } else if (isWalkable(nx, player.y)) {
      player.x = nx;
      moved = true;
    } else if (isWalkable(player.x, ny)) {
      player.y = ny;
      moved = true;
    } else if (player.targetX !== null) {
      // Blocked along straight click path -> stop gracefully
      player.targetX = null;
      player.targetY = null;
      if (
        pendingClickExhibit &&
        Math.hypot(player.x - pendingClickExhibit.viewX, player.y - pendingClickExhibit.viewY) < 1.95
      ) {
        const t = pendingClickExhibit;
        pendingClickExhibit = null;
        interactWithExhibit(t);
      }
    }

    if (moved) {
      player.walkPhase += dt;
      // Convert world velocity to screen horizontal facing for eye direction
      player.facingX = moveX - moveY;
      player.facingY = moveX + moveY;
      stepSoundCooldown -= dt;
      if (stepSoundCooldown <= 0) {
        sound.step();
        stepSoundCooldown = 0.28;
      }
    }
  }
}

requestAnimationFrame(tick);
