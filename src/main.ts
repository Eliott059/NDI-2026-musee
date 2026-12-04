import './style.css';
import {
  ALL_EXHIBITS,
  EPHEMERAL_SEASONS,
  EphemeralSeasonId,
  Exhibit,
  ExhibitionType,
  GUIDED_TOURS,
  GuidedTourDef,
  WingId,
  getActiveExhibits,
  getWingById,
  isWalkable,
} from './data/museumData';
import { sound } from './audio/sound';
import { Camera, isoWorldOrigin, screenToWorld, worldToScreen } from './engine/isoMath';
import {
  BotState,
  NpcVisitor,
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

const STORAGE_KEY = 'chrono_musee_2046_restored_v2';
const COOKIE_NAME = 'chrono_musee_progress';
const COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

interface SavedProgress {
  restored: string[];
  season: EphemeralSeasonId;
  highContrast: boolean;
}

function readProgressCookie(): SavedProgress | null {
  try {
    const parts = document.cookie ? document.cookie.split('; ') : [];
    for (const part of parts) {
      const eq = part.indexOf('=');
      if (eq === -1) continue;
      const k = part.slice(0, eq);
      if (k === COOKIE_NAME) {
        const raw = decodeURIComponent(part.slice(eq + 1));
        const parsed = JSON.parse(raw) as Partial<SavedProgress>;
        return {
          restored: Array.isArray(parsed.restored) ? parsed.restored : [],
          season: parsed.season === 'sensoriel' ? 'sensoriel' : 'moteur',
          highContrast: Boolean(parsed.highContrast),
        };
      }
    }
  } catch {
    // Fallback to localStorage below
  }
  return null;
}

function writeProgressCookie(data: SavedProgress) {
  try {
    const encoded = encodeURIComponent(JSON.stringify(data));
    document.cookie = `${COOKIE_NAME}=${encoded}; max-age=${COOKIE_MAX_AGE}; path=/; SameSite=Lax`;
  } catch {
    // Ignore cookie errors in restricted contexts
  }
}

function clearProgressCookie() {
  try {
    document.cookie = `${COOKIE_NAME}=; max-age=0; path=/; SameSite=Lax`;
  } catch {
    // Ignore
  }
}

// ── DOM References ────────────────────────────────────────────────────────────
const canvas = document.getElementById('museum-canvas') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;

const memoryCountEl = document.getElementById('memory-count')!;
const memoryFillEl = document.getElementById('memory-fill') as HTMLElement;
const roomDotEl = document.getElementById('room-dot') as HTMLElement;
const roomEraEl = document.getElementById('room-era')!;
const roomNameEl = document.getElementById('room-name')!;
const btnCycleEphemere = document.getElementById('btn-cycle-ephemere') as HTMLButtonElement;

const guideTitleEl = document.getElementById('guide-title')!;
const guideStepBadge = document.getElementById('guide-step-badge')!;
const guideTextEl = document.getElementById('guide-text')!;
const guidePrevBtn = document.getElementById('guide-prev') as HTMLButtonElement;
const guideNextBtn = document.getElementById('guide-next') as HTMLButtonElement;
const guideSpeakBtn = document.getElementById('guide-speak') as HTMLButtonElement;
const guideAvatarCanvas = document.getElementById('guide-avatar-canvas') as HTMLCanvasElement;

// Draw Linus Torvalds 16-bit portrait into RPG dialog box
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
const exhibitInv = document.getElementById('exhibit-inv')!;
const exhibitTag = document.getElementById('exhibit-tag')!;
const exhibitYear = document.getElementById('exhibit-year')!;
const exhibitTitle = document.getElementById('exhibit-title')!;
const exhibitSubtitle = document.getElementById('exhibit-subtitle')!;
const exhibitMaterials = document.getElementById('exhibit-materials')!;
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

// Tours & Ephemeral Exhibitions modal
const toursModal = document.getElementById('tours-modal')!;
const toursClose = document.getElementById('tours-close')!;
const toursListEl = document.getElementById('tours-list')!;
const seasonsListEl = document.getElementById('seasons-list')!;

// Catalog modal
const catalogModal = document.getElementById('catalog-modal')!;
const catalogClose = document.getElementById('catalog-close')!;
const catalogGrid = document.getElementById('catalog-grid')!;
const btnResetProgress = document.getElementById('btn-reset-progress')!;
const filterTabs = Array.from(document.querySelectorAll<HTMLButtonElement>('.filter-tab'));

// DOM Destroyer mode
const domDestroyCanvas = document.getElementById('dom-destroy-canvas') as HTMLCanvasElement;
const domDestroyHud = document.getElementById('dom-destroy-hud')!;
const domPctEl = document.getElementById('dom-pct')!;
const domScoreEl = document.getElementById('dom-score')!;
const domLastHitEl = document.getElementById('dom-last-hit')!;
const btnRepairSite = document.getElementById('btn-repair-site')!;

const wingButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('.wing-pill'));

// ── State ─────────────────────────────────────────────────────────────────────
const savedCookie = readProgressCookie();
let activeSeason: EphemeralSeasonId = savedCookie?.season ?? 'moteur';
let activeExhibits: Exhibit[] = getActiveExhibits(activeSeason);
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

// Realistic ambient museum visitors strolling quietly between galleries
const npcs: NpcVisitor[] = [
  {
    x: 10.6,
    y: 11.2,
    variant: 0,
    waypoints: [
      { x: 10.4, y: 10.5 },
      { x: 11.4, y: 13.8 },
      { x: 14.3, y: 13.6 },
      { x: 14.2, y: 11.4 },
    ],
    wpIndex: 1,
    pauseTimer: 2.2,
    facingX: 1,
  },
  {
    x: 5.2,
    y: 10.2,
    variant: 1,
    waypoints: [
      { x: 3.7, y: 9.5 },
      { x: 2.4, y: 13.0 },
      { x: 5.4, y: 14.2 },
    ],
    wpIndex: 0,
    pauseTimer: 1.8,
    facingX: -1,
  },
  {
    x: 11.4,
    y: 3.1,
    variant: 0,
    waypoints: [
      { x: 10.8, y: 2.5 },
      { x: 14.3, y: 2.5 },
      { x: 12.6, y: 5.8 },
    ],
    wpIndex: 1,
    pauseTimer: 2.6,
    facingX: 1,
  },
  {
    x: 9.8,
    y: 21.3,
    variant: 1,
    waypoints: [
      { x: 7.4, y: 20.8 },
      { x: 11.4, y: 24.4 },
      { x: 17.5, y: 24.4 },
      { x: 15.6, y: 20.8 },
    ],
    wpIndex: 1,
    pauseTimer: 1.9,
    facingX: 1,
  },
];

const startIso = isoWorldOrigin(player.x, player.y);
const camera: Camera = {
  x: startIso.ix,
  y: startIso.iy,
  zoom: 1.05,
};

const keys = new Set<string>();
const sparks: Spark[] = [];

let nearbyExhibit: Exhibit | null = null;
let hoveredExhibit: Exhibit | null = null;
let pendingClickExhibit: Exhibit | null = null;
let guidedExhibit: Exhibit | null = null;
let activeTour: GuidedTourDef | null = null;
let activeTourIndex = 0;
let activeExhibit: Exhibit | null = null;
let activeCatalogFilter: 'all' | ExhibitionType = 'all';
let currentWing: WingId = 'hall';
let highContrast = savedCookie?.highContrast ?? false;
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
    ALL_EXHIBITS.filter((e) => e.initiallyRestored).map((e) => e.id)
  );
  if (savedCookie) {
    savedCookie.restored.forEach((id) => base.add(id));
    return base;
  }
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

function saveProgress() {
  const payload: SavedProgress = {
    restored: Array.from(restoredIds),
    season: activeSeason,
    highContrast,
  };
  writeProgressCookie(payload);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload.restored));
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
    !toursModal.classList.contains('hidden') ||
    domDestroyer.isActive()
  );
}

// ── UI Updates ────────────────────────────────────────────────────────────────
function updateMemoryHud() {
  const count = activeExhibits.filter((e) => restoredIds.has(e.id)).length;
  const total = activeExhibits.length;
  memoryCountEl.textContent = `${count} / ${total}`;
  memoryFillEl.style.width = `${Math.round((count / Math.max(1, total)) * 100)}%`;
}

function syncRoomBanner(wingId: WingId) {
  const wing = getWingById(wingId);
  roomDotEl.style.background = wing.accent;
  roomDotEl.style.boxShadow = `0 0 8px ${wing.accent}`;
  if (wingId === 'ephemere') {
    const seasonDef = EPHEMERAL_SEASONS.find((s) => s.id === activeSeason) ?? EPHEMERAL_SEASONS[0];
    roomEraEl.textContent = seasonDef.dates;
    roomNameEl.textContent = `Pavillon Éphémère : ${seasonDef.title}`;
    btnCycleEphemere.classList.remove('hidden');
  } else {
    roomEraEl.textContent = wing.era;
    roomNameEl.textContent = wing.name;
    btnCycleEphemere.classList.add('hidden');
  }
  wingButtons.forEach((b) => {
    b.classList.toggle('active', b.dataset.wing === wingId);
  });
}

function updateWingHud(wingId: WingId) {
  if (currentWing === wingId) return;
  currentWing = wingId;
  syncRoomBanner(wingId);
}

function setEphemeralSeason(season: EphemeralSeasonId, announce = true) {
  activeSeason = season;
  activeExhibits = getActiveExhibits(activeSeason);
  updateMemoryHud();
  syncRoomBanner(currentWing);

  // Update the ephemeral guided tour's exhibits dynamically to match active season
  const ephTour = GUIDED_TOURS.find((t) => t.id === 'ephemere');
  if (ephTour) {
    ephTour.requiredSeason = season;
    ephTour.exhibitIds = activeExhibits
      .filter((e) => e.wing === 'ephemere')
      .map((e) => e.id);
    ephTour.duration = `${ephTour.exhibitIds.length} étapes · Grande Nef Sud`;
  }

  const seasonDef = EPHEMERAL_SEASONS.find((s) => s.id === season)!;
  saveProgress();
  if (announce) {
    spawnWorldSparks(12.8, 22.0, '#c084fc', 36);
    guideTitleEl.textContent = 'Linus Torvalds · Grande Nef Handicap';
    guideTextEl.textContent = `Exposition temporaire installée : « ${seasonDef.title} » (${activeExhibits.filter((e) => e.wing === 'ephemere').length} pièces exposées dans la Grande Nef Sud).`;
    sound.powerup();
  }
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

function teleportTo(wx: number, wy: number, accent = '#63c5ea') {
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
  if (isWalkable(ex.viewX, ex.viewY, activeSeason)) {
    teleportTo(ex.viewX, ex.viewY, ex.accent);
    return;
  }
  const wing = getWingById(ex.wing);
  teleportTo(wing.spawn.x, wing.spawn.y, wing.accent);
}

// ── Realistic Curated Guided Tours (Linus Torvalds) ───────────────────────────
function startGuidedTour(tour: GuidedTourDef) {
  if (tour.requiredSeason && tour.requiredSeason !== activeSeason) {
    setEphemeralSeason(tour.requiredSeason, false);
  }
  activeTour = tour;
  activeTourIndex = 0;
  closeToursModal();
  goToTourStep(0, true);
}

function goToTourStep(index: number, teleport = true) {
  if (!activeTour) {
    // Fallback quick step when no named tour is active
    const corrupted = activeExhibits.filter((e) => !restoredIds.has(e.id));
    const list = corrupted.length > 0 ? corrupted : activeExhibits;
    const curIdx = guidedExhibit ? list.findIndex((e) => e.id === guidedExhibit?.id) : -1;
    const target = list[(curIdx + 1) % list.length];
    guidedExhibit = target;
    guideTitleEl.textContent = `Linus Torvalds · ${getWingById(target.wing).shortName}`;
    guideStepBadge.classList.add('hidden');
    guidePrevBtn.classList.add('hidden');
    guideTextEl.textContent = `${target.title} (${target.year}) — ${target.guideNote}`;
    if (teleport) teleportNearExhibit(target);
    return;
  }

  const total = activeTour.exhibitIds.length;
  activeTourIndex = ((index % total) + total) % total;
  const targetId = activeTour.exhibitIds[activeTourIndex];
  const target = activeExhibits.find((e) => e.id === targetId);
  if (!target) return;

  guidedExhibit = target;
  guideTitleEl.textContent = `Linus Torvalds · ${activeTour.name}`;
  guideStepBadge.textContent = `Étape ${activeTourIndex + 1}/${total}`;
  guideStepBadge.classList.remove('hidden');
  guidePrevBtn.classList.remove('hidden');

  const statusSuffix = restoredIds.has(target.id)
    ? ' (Archive restaurée — appuyez sur E pour lire le cartel)'
    : ' (Archive corrompue — appuyez sur E pour lancer le Casse-Souvenir)';
  guideTextEl.textContent = `${target.guideNote}${statusSuffix}`;

  if (teleport) {
    teleportNearExhibit(target);
  }
}

function openToursModal() {
  sound.click();
  toursListEl.innerHTML = '';
  for (const tour of GUIDED_TOURS) {
    const btn = document.createElement('button');
    btn.className = `tour-option ${activeTour?.id === tour.id ? 'active' : ''}`;
    btn.innerHTML = `
      <div class="tour-name">${tour.name}</div>
      <div class="tour-meta">${tour.duration}</div>
      <div class="tour-desc">${tour.description}</div>
    `;
    btn.addEventListener('click', () => startGuidedTour(tour));
    toursListEl.appendChild(btn);
  }

  seasonsListEl.innerHTML = '';
  for (const s of EPHEMERAL_SEASONS) {
    const btn = document.createElement('button');
    const isCurrent = s.id === activeSeason;
    btn.className = `season-option ${isCurrent ? 'active' : ''}`;
    btn.innerHTML = `
      <div class="tour-name">${s.title}</div>
      <div class="tour-meta">${isCurrent ? 'ACTUELLEMENT EXPOSÉE · ' : ''}${s.dates}</div>
      <div class="tour-desc">${s.subtitle}</div>
    `;
    btn.addEventListener('click', () => {
      setEphemeralSeason(s.id, true);
      closeToursModal();
      const ephWing = getWingById('ephemere');
      teleportTo(ephWing.spawn.x, ephWing.spawn.y, ephWing.accent);
      updateWingHud('ephemere');
    });
    seasonsListEl.appendChild(btn);
  }

  toursModal.classList.remove('hidden');
}

function closeToursModal() {
  toursModal.classList.add('hidden');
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

  exhibitInv.textContent = ex.inventoryNo;
  exhibitTag.textContent = ex.category;
  exhibitYear.textContent = ex.year;
  exhibitTitle.textContent = ex.title;
  exhibitSubtitle.textContent = ex.subtitle;
  exhibitMaterials.textContent = ex.materials;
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
  closeToursModal();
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
      saveProgress();
      updateMemoryHud();
      spawnWorldSparks(ex.x, ex.y, ex.accent, 42);

      brkOvTitle.textContent = 'Archive restaurée !';
      brkOvText.textContent = wasNew
        ? `Bravo ! Vous avez défragmenté « ${ex.title} » (${ex.inventoryNo}, score : ${score}) et restauré cette pièce de ${ex.year}.`
        : `Super partie (score : ${score}) ! La pièce « ${ex.title} » est intacte dans le musée.`;
      brkOvPrimary.textContent = "Consulter le cartel >";
      brkOvRetry.classList.add('hidden');
      breakerOverlay.classList.remove('hidden');

      const restoredActive = activeExhibits.filter((e) => restoredIds.has(e.id)).length;
      if (restoredActive === activeExhibits.length) {
        guideTextEl.textContent =
          "Commit propre ! Toutes les archives exposées (2026–2046) sont restaurées. Changez l'exposition éphémère ou testez le mode CASSE-SITE !";
      } else {
        guideTextEl.textContent = `Archive ${ex.inventoryNo} restaurée ! ${ex.guideNote}`;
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

// ── Filterable Accessible Catalog Modal ───────────────────────────────────────
function renderCatalogGrid() {
  catalogGrid.innerHTML = '';
  const list =
    activeCatalogFilter === 'all'
      ? activeExhibits
      : activeExhibits.filter((e) => e.exhibitionType === activeCatalogFilter);

  const typeLabels: Record<ExhibitionType, string> = {
    permanente: 'PERMANENTE',
    insolite: 'INSOLITE',
    ephemere: 'ÉPHÉMÈRE',
  };

  for (const ex of list) {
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

    const badges = document.createElement('div');
    badges.className = 'cat-badge-row';

    const inv = document.createElement('span');
    inv.className = 'cat-type-badge';
    inv.textContent = ex.inventoryNo;

    const typ = document.createElement('span');
    typ.className = `cat-type-badge ${ex.exhibitionType}`;
    typ.textContent = typeLabels[ex.exhibitionType];

    badges.appendChild(inv);
    badges.appendChild(typ);

    btn.appendChild(top);
    btn.appendChild(title);
    btn.appendChild(meta);
    btn.appendChild(badges);

    btn.addEventListener('click', () => {
      closeCatalogModal();
      teleportNearExhibit(ex);
      interactWithExhibit(ex);
    });
    catalogGrid.appendChild(btn);
  }
}

function openCatalogModal() {
  renderCatalogGrid();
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
  closeToursModal();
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
  openToursModal();
});

btnTour.addEventListener('click', openToursModal);
toursClose.addEventListener('click', closeToursModal);

guidePrevBtn.addEventListener('click', () => {
  if (activeTour) goToTourStep(activeTourIndex - 1, true);
});
guideNextBtn.addEventListener('click', () => {
  goToTourStep(activeTour ? activeTourIndex + 1 : 0, true);
});
guideSpeakBtn.addEventListener('click', () => {
  sound.speak(guideTextEl.textContent || '');
});

btnCycleEphemere.addEventListener('click', () => {
  const next: EphemeralSeasonId = activeSeason === 'moteur' ? 'sensoriel' : 'moteur';
  setEphemeralSeason(next, true);
});

btnCatalog.addEventListener('click', openCatalogModal);
catalogClose.addEventListener('click', closeCatalogModal);

filterTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    activeCatalogFilter = (tab.dataset.filter as 'all' | ExhibitionType) || 'all';
    filterTabs.forEach((t) => t.classList.toggle('active', t === tab));
    renderCatalogGrid();
    sound.click();
  });
});

btnResetProgress.addEventListener('click', () => {
  restoredIds.clear();
  ALL_EXHIBITS.filter((e) => e.initiallyRestored).forEach((e) => restoredIds.add(e.id));
  clearProgressCookie();
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
  saveProgress();
  updateMemoryHud();
  renderCatalogGrid();
  sound.repair();
});

btnA11y.addEventListener('click', () => {
  highContrast = !highContrast;
  document.body.classList.toggle('high-contrast', highContrast);
  btnA11y.setAttribute('aria-pressed', String(highContrast));
  saveProgress();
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
  const text = `${activeExhibit.title}, ${activeExhibit.year}. ${activeExhibit.subtitle}. ${activeExhibit.story} Impact vérifié en 2046 : ${activeExhibit.impact}`;
  sound.speak(text);
});
btnReplayBreaker.addEventListener('click', () => {
  if (activeExhibit) openBreakerModal(activeExhibit);
});
btnNextExhibit.addEventListener('click', () => {
  closeExhibitModal();
  goToTourStep(activeTour ? activeTourIndex + 1 : 0, true);
});

breakerClose.addEventListener('click', closeBreakerModal);
brkOvPrimary.addEventListener('click', () => {
  if (!activeExhibit) return;
  if (restoredIds.has(activeExhibit.id) && brkOvPrimary.textContent?.includes('cartel')) {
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

// Keyboard navigation
window.addEventListener('keydown', (e) => {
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
    if (!toursModal.classList.contains('hidden')) {
      closeToursModal();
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

// Canvas mouse click (walk to floor OR click a wall painting / pedestal exhibit)
function findExhibitAtScreen(sx: number, sy: number): Exhibit | null {
  let best: Exhibit | null = null;
  let bestDist = 58;
  for (const ex of activeExhibits) {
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
  if (isWalkable(wx, wy, activeSeason)) {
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
    camera.zoom = Math.max(0.68, Math.min(1.55, camera.zoom * factor));
  },
  { passive: false }
);

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Sync initial state from cookie (ephemeral tour list, high contrast, HUD)
if (highContrast) {
  document.body.classList.add('high-contrast');
  btnA11y.setAttribute('aria-pressed', 'true');
}
const initEphTour = GUIDED_TOURS.find((t) => t.id === 'ephemere');
if (initEphTour) {
  initEphTour.requiredSeason = activeSeason;
  initEphTour.exhibitIds = activeExhibits.filter((e) => e.wing === 'ephemere').map((e) => e.id);
}
updateMemoryHud();
syncRoomBanner('hall');

// ── Main Museum 60fps Game Loop ───────────────────────────────────────────────
let lastFrame = performance.now();
let elapsed = 0;

function updateNpcs(dt: number) {
  for (const npc of npcs) {
    if (npc.pauseTimer > 0) {
      npc.pauseTimer -= dt;
      continue;
    }
    const wp = npc.waypoints[npc.wpIndex];
    const dx = wp.x - npc.x;
    const dy = wp.y - npc.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 0.15) {
      npc.wpIndex = (npc.wpIndex + 1) % npc.waypoints.length;
      npc.pauseTimer = 2.0 + Math.random() * 2.2;
    } else {
      const sp = 1.15;
      const vx = (dx / dist) * sp;
      const vy = (dy / dist) * sp;
      npc.x += vx * dt;
      npc.y += vy * dt;
      npc.facingX = vx - vy;
    }
  }
}

function tick(now: number) {
  const dt = Math.min(0.04, (now - lastFrame) / 1000);
  lastFrame = now;
  elapsed += dt;

  if (!anyModalOpen()) {
    updateMovement(dt);
  }
  updateNpcs(dt);

  const pIso = isoWorldOrigin(player.x, player.y);
  const lerp = 1 - Math.exp(-7 * dt);
  camera.x += (pIso.ix - camera.x) * lerp;
  camera.y += (pIso.iy - camera.y) * lerp;

  let botGoalX = player.x - 0.95 + Math.cos(elapsed * 1.4) * 0.2;
  let botGoalY = player.y - 0.85 + Math.sin(elapsed * 1.4) * 0.2;
  if (guidedExhibit) {
    const dx = guidedExhibit.viewX - player.x;
    const dy = guidedExhibit.viewY - player.y;
    const d = Math.hypot(dx, dy);
    if (d > 1.8) {
      botGoalX = player.x + (dx / d) * 1.35;
      botGoalY = player.y + (dy / d) * 1.35;
    }
  }
  const botLerp = 1 - Math.exp(-4.5 * dt);
  bot.x += (botGoalX - bot.x) * botLerp;
  bot.y += (botGoalY - bot.y) * botLerp;

  for (let i = sparks.length - 1; i >= 0; i--) {
    const sp = sparks[i];
    sp.wx += sp.vx * dt;
    sp.wy += sp.vy * dt;
    sp.z += sp.vz * dt;
    sp.vz -= 95 * dt;
    sp.life -= dt;
    if (sp.life <= 0) sparks.splice(i, 1);
  }

  let closest: Exhibit | null = null;
  let bestD = 1.65;
  for (const ex of activeExhibits) {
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
      ? `Lire le cartel : ${nearbyExhibit.title}`
      : `[404] Casser les blocs : ${nearbyExhibit.title}`;
  } else {
    interactPrompt.classList.add('hidden');
  }

  updateWingHud(getWingAt(player.x, player.y));

  renderMuseum(ctx, canvas.width, canvas.height, {
    player,
    bot,
    npcs,
    activeExhibits,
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

    if (isWalkable(nx, ny, activeSeason)) {
      player.x = nx;
      player.y = ny;
      moved = true;
    } else if (isWalkable(nx, player.y, activeSeason)) {
      player.x = nx;
      moved = true;
    } else if (isWalkable(player.x, ny, activeSeason)) {
      player.y = ny;
      moved = true;
    } else if (player.targetX !== null) {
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
