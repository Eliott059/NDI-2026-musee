import { Exhibit } from '../data/museumData';

/**
 * Hand-crafted 16-bit pixel-art sprites & miniature museum paintings
 * rendered on offscreen pixel canvases and blitted crisp (imageSmoothingEnabled = false).
 */

type PixelGrid = string[];

const PALETTE: Record<string, string> = {
  '.': '',
  k: '#16131c', // dark ink outline
  w: '#f7f3e6', // warm cream white
  s: '#cbd5e1', // light silver
  g: '#e8b04b', // museum gold
  G: '#b87d24', // dark gold
  r: '#c83e4d', // velvet red
  R: '#8a2230', // dark velvet red
  b: '#3b6ea5', // retro cobalt blue
  B: '#1e3557', // deep navy
  c: '#63c5ea', // bright retro cyan
  e: '#4ba363', // emerald green
  E: '#2a6642', // forest green
  l: '#9ad663', // bright lime leaf
  o: '#e07a3d', // warm terracotta orange
  y: '#f5d76e', // sunny yellow
  p: '#9b6bc7', // retro violet
  P: '#5a3880', // deep purple
  m: '#d9468f', // glitch magenta
  n: '#8c5a3c', // warm wood brown
  N: '#593622', // dark wood
  f: '#f2c9a0', // skin tone
  h: '#423026', // hair brown
  t: '#3caea3', // teal
  d: '#6b7280', // stone gray
  D: '#3f4754', // dark stone
};

const PAINTING_CACHE = new Map<string, HTMLCanvasElement>();

function buildPixelCanvas(grid: PixelGrid, pixelSize = 2): HTMLCanvasElement {
  const h = grid.length;
  const w = grid[0].length;
  const c = document.createElement('canvas');
  c.width = w * pixelSize;
  c.height = h * pixelSize;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  for (let y = 0; y < h; y++) {
    const row = grid[y];
    for (let x = 0; x < w; x++) {
      const col = PALETTE[row[x]];
      if (!col) continue;
      ctx.fillStyle = col;
      ctx.fillRect(x * pixelSize, y * pixelSize, pixelSize, pixelSize);
    }
  }
  return c;
}

/** 16x12 miniature 16-bit museum paintings for wall exhibits */
const PAINTINGS: Record<Exhibit['artifactKind'], PixelGrid> = {
  moon: [
    'BBBBBBBBBBBBBBBB',
    'BB.y..BBByyyBBBB',
    'BBBBBBBBByyBBBBB',
    'B.y.BBBBBByyBBBB',
    'BBBBBBBBBBByyBBB',
    'BBBBBBBBByyyBBBB',
    'BBBBB.y.BBBBBBBB',
    'BBkkBBBBBBBBkkBB',
    'BkcckBBBBBBkcckB',
    'BkkkkBkkkkBkkkkB',
    'NNNNNNNNNNNNNNNN',
    'nnnnnnnnnnnnnnnn',
  ],
  globe: [
    'BBBBBBBBBBBBBBBB',
    'BBBBBBccccBBBBBB',
    'BBBBccellcccBBBB',
    'BBBceeeellcccBBB',
    'BBBceeeccceccBBB',
    'BBBcccceeeeccBBB',
    'BBBBccceeeccBBBB',
    'BBBBBBccccBBBBBB',
    'BBBBBBBBBBBBBBBB',
    'BBgBBBBggBBBBgBB',
    'BBggggggggggggBB',
    'BBBBBBBBBBBBBBBB',
  ],
  droplet: [
    'cccccccccccccccc',
    'ccccccBccBcccccc',
    'cccccBccccBccccc',
    'ccccBccwwccBcccc',
    'ccccBcwccccBcccc',
    'cccBccccccccBccc',
    'cccBccccccccBccc',
    'ccccBccccccBcccc',
    'cccccBBBBBBccccc',
    'oooyyyyyyyyyyooo',
    'oooooooooooooooo',
    'NNNNNNNNNNNNNNNN',
  ],
  cube: [
    'BBBBBBBBBBBBBBBB',
    'BBBBBddddddBBBBB',
    'BBBBdssssssDBBBB',
    'BBBBdslellsDBBBB',
    'BBBBdsddddsDBBBB',
    'BBBBdsdelsdDBBBB',
    'BBBBdsdddsdDBBBB',
    'BBBBDDDDDDDDBBBB',
    'BBBeeeeeeeeeeBBB',
    'BBEEEEEEEEEEEEBB',
    'NNNNNNNNNNNNNNNN',
    'NNNNNNNNNNNNNNNN',
  ],
  leaf: [
    'wwwwwwwwwwwwwwww',
    'wwwwwwEEEEwwwwww',
    'wwwwwEEllEEwwwww',
    'wwwwEEllllEEwwww',
    'wwwwEElEElEEwwww',
    'wwwwwEEElEEwwwww',
    'wwwwccCEEEwwwwww',
    'wwwc..cEEwwggwww',
    'wwwwccwwEwwggwww',
    'wwwwwwwEEwwwwwww',
    'wwwwwNNNNNNwwwww',
    'wwwwwwNNNNwwwwww',
  ],
  forest: [
    'cccccccccccccccc',
    'cccyyccccccccccc',
    'cccyycccccccEccc',
    'cccEEccccccEEEcc',
    'ccEEEEccEceEEEEc',
    'ceEEEEceEEeEEEEc',
    'cEEEEEEEEEeEEEEc',
    'ccNEEENcNEENEEcN',
    'eeNeeeNeNeeNeNee',
    'eeeeeeeeeeeeeeee',
    'EEEEEEEEEEEEEEEE',
    'NNNNNNNNNNNNNNNN',
  ],
  sun: [
    'cccccccByccccccc',
    'ccyccccyyccccycc',
    'cccyccyyyyccyccc',
    'cccccyyyyyyccccc',
    'ccyyyyyyyyyyyycc',
    'cccccyyyyyyccccc',
    'cccggggggggggccc',
    'ccgoooooooooogcc',
    'bbbbbbbbbbbbbbbb',
    'bbccbbbbccbbbbcb',
    'BBBBBBBBBBBBBBBB',
    'BBBBBBBBBBBBBBBB',
  ],
  train: [
    'cccccccccccccccc',
    'ccwwwwccccwwwwcc',
    'cccccccccccccccc',
    'BBBBBBBBBBBBBBBB',
    'BttttttttttttttB',
    'BtccctccctcccttB',
    'BtccctccctcccttB',
    'BggggggggggggggB',
    'BttttttttttttttB',
    'BkkBkkBBBBkkBkkB',
    'dddddddddddddddd',
    'EEEEEEEEEEEEEEEE',
  ],
  dna: [
    'BBBBBBBBBBBBBBBB',
    'BBBccBBBBBBppBBB',
    'BBBBccBBBBppBBBB',
    'BBBBBccggppBBBBB',
    'BBBBBBppppBBBBBB',
    'BBBBBppggccBBBBB',
    'BBBBppBBBBccBBBB',
    'BBBppBBBBBBccBBB',
    'BBBBppBBBBccBBBB',
    'BBBBBppggccBBBBB',
    'BBBBBBccccBBBBBB',
    'BBBBBBBBBBBBBBBB',
  ],
  book: [
    'BBBBBBBBBBBBBBBB',
    'BBByBBBBBBBBByBB',
    'BBBBBByyyyBBBBBB',
    'BBBBByyyyyyBBBBB',
    'BBwwwwkBBkwwwwBB',
    'BBwbbwkBBkwbbwBB',
    'BBwwwwkBBkwwwwBB',
    'BBwggwkBBkwggwBB',
    'BBwwwwkBBkwwwwBB',
    'BBnnnnkkkkknnnBB',
    'BBBNNNNNNNNNNBBB',
    'BBBBBBBBBBBBBBBB',
  ],
};

/** 12x12 pixel-art sprites for center pedestal artifacts */
const ARTIFACT_SPRITES: Record<Exhibit['artifactKind'], PixelGrid> = {
  moon: [
    '....kkkk....',
    '..kkggggkk..',
    '.kggyyyykk..',
    '.kgyyykk....',
    'kgyyyk......',
    'kgyyyk......',
    'kgyyyk......',
    '.kgyyykk....',
    '.kggyyyykk..',
    '..kkggggkk..',
    '....kkkk....',
    '............',
  ],
  globe: [
    '...kkkkkk...',
    '..kccellck..',
    '.kceeeellck.',
    '.kceeccceck.',
    '.kccceeeeck.',
    '..kcceeeck..',
    '...kkkkkk...',
    '.....kk.....',
    '....kggk....',
    '...kggggk...',
    '..kkkkkkkk..',
    '............',
  ],
  droplet: [
    '.....kk.....',
    '....kcck....',
    '...kcwwck...',
    '..kcwcccbk..',
    '.kcwcccccbk.',
    '.kccccccbbk.',
    '.kcccccbbbk.',
    '..kcccbbbk..',
    '...kbbbbk...',
    '....kkkk....',
    '............',
    '............',
  ],
  cube: [
    '...kkkkkk...',
    '..kssllssk..',
    '.kssllllssk.',
    'kkkkkkkkkkkk',
    'kddddkkDDDDk',
    'kddelkkDDlDk',
    'kddddkkDDDDk',
    'kddddkkDDDDk',
    '.kdddkkDDDk.',
    '..kddkkDDk..',
    '...kkkkkk...',
    '............',
  ],
  leaf: [
    '......kkkk..',
    '....kkllllk.',
    '...klllellk.',
    '..klllellk..',
    '..kllellk...',
    '.klllelk....',
    '.kkllek.....',
    '...kek......',
    '..kNNk......',
    '..kNNk......',
    '..kkkk......',
    '............',
  ],
  forest: [
    '....kkkk....',
    '...kllllk...',
    '..klllellk..',
    '.kllleelllk.',
    '.keeeeeeelk.',
    '..kkEEEEkk..',
    '....kNNk....',
    '....kNNk....',
    '..kkNNNNkk..',
    '.keeeeeeeeek',
    '.kkkkkkkkkkk',
    '............',
  ],
  sun: [
    '.....kk.....',
    '..k.kyyk.k..',
    '...kyyyyk...',
    '..kyywwyyk..',
    '.kyywwwwyyk.',
    '..kyywwyyk..',
    '...kyyyyk...',
    '..k.kyyk.k..',
    '...kggggk...',
    '..kgoooogk..',
    '..kkkkkkkk..',
    '............',
  ],
  train: [
    '............',
    '..kkkkkkkk..',
    '.kttttttttk.',
    '.ktcctccttk.',
    '.kggggggggk.',
    '.kttttttttk.',
    '.kkkkkkkkkk.',
    '..kk....kk..',
    '.kddddddddk.',
    '............',
    '............',
    '............',
  ],
  dna: [
    '..kk....kk..',
    '..kck..kpk..',
    '...kckkpk...',
    '...kggggk...',
    '...kpkkck...',
    '..kpk..kck..',
    '...kpkkck...',
    '...kggggk...',
    '...kckkpk...',
    '..kck..kpk..',
    '..kk....kk..',
    '............',
  ],
  book: [
    '....kyyk....',
    '.....kk.....',
    '.kkkk..kkkk.',
    'kwwwwkkwwwwk',
    'kwbbwkkwbbwk',
    'kwwwwkkwwwwk',
    'kwggwkkwggwk',
    'kwwwwkkwwwwk',
    'knnnnknnnnnk',
    '.kkkkkkkkkk.',
    '............',
    '............',
  ],
};

/** 12x16 16-bit retro pixel-art museum visitor (idle / walkA / walkB) */
const PLAYER_FRAMES: PixelGrid[] = [
  // Frame 0 (stand)
  [
    '...kkkkkk...',
    '..khhhhhhk..',
    '..khhhhhhk..',
    '..kffffffk..',
    '..kfkffkfk..',
    '..kffffffk..',
    '..kggggggk..',
    '.kbbbbbbbbk.',
    '.kfbggggbfk.',
    '.kfbbbbbbbk.',
    '..kbbbbbbk..',
    '..kBBBBBBk..',
    '..kBBkkBBk..',
    '..kBBkkBBk..',
    '..kNNkkNNk..',
    '..kkkkkkkk..',
  ],
  // Frame 1 (left step)
  [
    '...kkkkkk...',
    '..khhhhhhk..',
    '..khhhhhhk..',
    '..kffffffk..',
    '..kfkffkfk..',
    '..kffffffk..',
    '..kggggggk..',
    '.kbbbbbbbbk.',
    '.kfbggggbfk.',
    '..kbbbbbbk..',
    '..kbbbbbbk..',
    '..kBBBBBBk..',
    '.kBBk..kBBk.',
    '.kNNk...kBBk',
    '.kkk....kNNk',
    '........kkk.',
  ],
  // Frame 2 (right step)
  [
    '...kkkkkk...',
    '..khhhhhhk..',
    '..khhhhhhk..',
    '..kffffffk..',
    '..kfkffkfk..',
    '..kffffffk..',
    '..kggggggk..',
    '.kbbbbbbbbk.',
    '.kfbggggbfk.',
    '..kbbbbbbk..',
    '..kbbbbbbk..',
    '..kBBBBBBk..',
    '.kBBk..kBBk.',
    'kBBk...kNNk.',
    'kNNk....kkk.',
    '.kkk........',
  ],
];

/** 12x16 16-bit pixel-art Linus Torvalds museum guide (glasses, warm brown hair, penguin-badge sweater) */
const LINUS_GRID: PixelGrid = [
  '...kkkkkk...',
  '..knnnnnnk..',
  '.knnnnnnnnk.',
  '..kffffffk..',
  '.kkckkkckkk.',
  '..kffffffk..',
  '...kffffk...',
  '..kDDDDDDk..',
  '.kDDDwggDDk.',
  '.kfDDwwDDfk.',
  '..kDDDDDDk..',
  '..kddddddk..',
  '..kddkkddk..',
  '..kddkkddk..',
  '..kNNkkNNk..',
  '..kkkkkkkk..',
];

/** 12x12 Close-up 16-bit portrait of Linus Torvalds for the RPG dialog box */
const LINUS_PORTRAIT_GRID: PixelGrid = [
  'BBBBBBBBBBBB',
  'BBknnnnnnkBB',
  'BknnnnnnnnkB',
  'BknffffffnkB',
  'BkkcckkcckkB',
  'BBkffffffkBB',
  'BBkfkkkkfkBB',
  'BBBkffffkBBB',
  'BBkDDDDDDkBB',
  'BkDDDwggDDkB',
  'BkDDDwwDDDkB',
  'BBBBBBBBBBBB',
];

/** 10x10 pixel-art corrupted glitch painting */
const GLITCH_GRID: PixelGrid = [
  'kmkmkkmkmk',
  'mkmkmkmkmm',
  'kkkmmkkcck',
  'kmmkkmmkck',
  'kcckmmmmkk',
  'kmkcckkmkk',
  'kmmkcckmkk',
  'kkkmmkkmmk',
  'mkmkkkmkmk',
  'kmkmkmkmkm',
];

export function getPaintingSprite(kind: Exhibit['artifactKind']): HTMLCanvasElement {
  const key = `paint_${kind}`;
  let c = PAINTING_CACHE.get(key);
  if (!c) {
    c = buildPixelCanvas(PAINTINGS[kind], 2);
    PAINTING_CACHE.set(key, c);
  }
  return c;
}

export function getArtifactSprite(kind: Exhibit['artifactKind']): HTMLCanvasElement {
  const key = `art_${kind}`;
  let c = PAINTING_CACHE.get(key);
  if (!c) {
    c = buildPixelCanvas(ARTIFACT_SPRITES[kind], 2);
    PAINTING_CACHE.set(key, c);
  }
  return c;
}

export function getPlayerSprite(frameIndex: number): HTMLCanvasElement {
  const idx = ((frameIndex % PLAYER_FRAMES.length) + PLAYER_FRAMES.length) % PLAYER_FRAMES.length;
  const key = `player_${idx}`;
  let c = PAINTING_CACHE.get(key);
  if (!c) {
    c = buildPixelCanvas(PLAYER_FRAMES[idx], 2);
    PAINTING_CACHE.set(key, c);
  }
  return c;
}

export function getLinusSprite(): HTMLCanvasElement {
  const key = 'linus_0';
  let c = PAINTING_CACHE.get(key);
  if (!c) {
    c = buildPixelCanvas(LINUS_GRID, 2);
    PAINTING_CACHE.set(key, c);
  }
  return c;
}

export function getLinusPortrait(): HTMLCanvasElement {
  const key = 'linus_portrait';
  let c = PAINTING_CACHE.get(key);
  if (!c) {
    c = buildPixelCanvas(LINUS_PORTRAIT_GRID, 3);
    PAINTING_CACHE.set(key, c);
  }
  return c;
}

export function getGlitchSprite(): HTMLCanvasElement {
  const key = 'glitch_0';
  let c = PAINTING_CACHE.get(key);
  if (!c) {
    c = buildPixelCanvas(GLITCH_GRID, 3);
    PAINTING_CACHE.set(key, c);
  }
  return c;
}
