import { ArtifactKind } from '../data/museumData';

/**
 * Hand-crafted 16-bit pixel-art sprites, miniature museum paintings,
 * Linus Torvalds curator sprite/portrait, and museum visitor NPCs.
 */

type PixelGrid = string[];

const PALETTE: Record<string, string> = {
  '.': '',
  k: '#16131c',
  w: '#f7f3e6',
  s: '#cbd5e1',
  g: '#e8b04b',
  G: '#b87d24',
  r: '#c83e4d',
  R: '#8a2230',
  b: '#3b6ea5',
  B: '#1e3557',
  c: '#63c5ea',
  e: '#4ba363',
  E: '#2a6642',
  l: '#9ad663',
  o: '#e07a3d',
  y: '#f5d76e',
  p: '#9b6bc7',
  P: '#5a3880',
  m: '#d9468f',
  n: '#8c5a3c',
  N: '#593622',
  f: '#f2c9a0',
  h: '#423026',
  t: '#3caea3',
  d: '#6b7280',
  D: '#3f4754',
};

const SPRITE_CACHE = new Map<string, HTMLCanvasElement>();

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
const PAINTINGS: Record<ArtifactKind, PixelGrid> = {
  reparabilite: [
    'BBBBBBBBBBBBBBBB',
    'BBggggggggggggBB',
    'BBgwwwwwwwwwwgBB',
    'BBgwsswggwbbwgBB',
    'BBgwswwggwbwwgBB',
    'BBgwsswwwwbbwgBB',
    'BBgwwwwsswwwwgBB',
    'BBgwggwsswggwgBB',
    'BBgwwwwsswwwwgBB',
    'BBggggggggggggBB',
    'BBBBBBBBBBBBBBBB',
    'BBBBBBBBBBBBBBBB',
  ],
  communs: [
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
  coffee: [
    'wwwwwwwwwwwwwwww',
    'wwNNNNNNNNNNNNww',
    'wwNnnnnnnnnnnNww',
    'wwNnNNnnnnNNnNww',
    'wwNnnnnnnnnnnNww',
    'wwNNNNNNNNNNNNww',
    'wwggnnnnnnnnggww',
    'wwNnnnnnnnnnnNww',
    'wwNnNNnnnnNNnNww',
    'wwNNNNNNNNNNNNww',
    'wwwwwwwwwwwwwwww',
    'dddddddddddddddd',
  ],
  coral: [
    'BBBBBBBBBBBBBBBB',
    'BBBBBccBBccBBBBB',
    'BBBccBBccBBccBBB',
    'BBcBBccBBccBBcBB',
    'BBBBcBBccBBcBBBB',
    'BBooBBBBBBBBmmBB',
    'BBoooBByyBBmmmBB',
    'BBoBoBByyBBmBmBB',
    'BBoooBByyBBmmmBB',
    'BBBooBBByBBmmBBB',
    'yyyyyyyyyyyyyyyy',
    'oooooooooooooooo',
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
  ship: [
    'cccccccccccccccc',
    'cccccccwwccccccc',
    'ccccccwwwwcccccc',
    'cccccwwwwwcccccc',
    'ccccwwwwwwcccccc',
    'cccwwwwwwwcccccc',
    'cccccckkkkcccccc',
    'BBrrrrrrrrrrrrBB',
    'BBBrrrrrrrrrrBBB',
    'bbbbbbbbbbbbbbbb',
    'bbccbbccbbccbbcc',
    'BBBBBBBBBBBBBBBB',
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
  battery: [
    'BBBBBBBBBBBBBBBB',
    'BBBBBBggggBBBBBB',
    'BBBkkkkkkkkkkBBB',
    'BBBkddddddddkBBB',
    'BBBkdeeeeeedkBBB',
    'BBBkdeyyyyedkBBB',
    'BBBkdeeeeeedkBBB',
    'BBBkdeeeeeedkBBB',
    'BBBkddddddddkBBB',
    'BBBkkkkkkkkkkBBB',
    'BBBBBBBBBBBBBBBB',
    'BBBBBBBBBBBBBBBB',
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
  prosthetic: [
    'BBBBBBBBBBBBBBBB',
    'BBBBBccBccBBBBBB',
    'BBBBcwwcwwcBBBBB',
    'BBBBcwwcwwcBBBBB',
    'BBBBBcccccBBBBBB',
    'BBBBBgwwwgBBBBBB',
    'BBBBBgggggBBBBBB',
    'BBBBBBsssBBBBBBB',
    'BBBBBBsssBBBBBBB',
    'BBBBBdddddBBBBBB',
    'BBBBBBBBBBBBBBBB',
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
  fridge: [
    'yyyyyyyyyyyyyyyy',
    'yyyyyoooooooyyyy',
    'yyyyooNNNNNooyyy',
    'yyyyoNccccNooyyy',
    'yyyyoNcwccNooyyy',
    'yyyyoNccccNooyyy',
    'yyyyoNccccNooyyy',
    'yyyyooNNNNNooyyy',
    'yyyyyoooooooyyyy',
    'nnnnnnnnnnnnnnnn',
    'NNNNNNNNNNNNNNNN',
    'NNNNNNNNNNNNNNNN',
  ],
  braille: [
    'BBBBBBBBBBBBBBBB',
    'BBddddddddddddBB',
    'BBdwwdwwdwwdwdBB',
    'BBdggdggdwwdgdBB',
    'BBdwwdggdggdwdBB',
    'BBdggdwwdwwdgdBB',
    'BBddddddddddddBB',
    'BBdssssssssssdBB',
    'BBddddddddddddBB',
    'BBBBBBBBBBBBBBBB',
    'BBBBBBBBBBBBBBBB',
    'BBBBBBBBBBBBBBBB',
  ],
  bike: [
    'wwwwwwwwwwwwwwww',
    'wwwwwwccccwwwwww',
    'wwwwwcwwwwcwwwww',
    'wwwwwcwbbwcwwwww',
    'wwwwwcwwwwcwwwww',
    'wwwwwwccccwwwwww',
    'wwkkkkwwwwkkkkww',
    'wkddddkggkddddkw',
    'wkddddkggkddddkw',
    'wwkkkkwwwwkkkkww',
    'dddddddddddddddd',
    'dddddddddddddddd',
  ],
  ink: [
    'wwwwwwwwwwwwwwww',
    'wwkkkkkkkkkkkkww',
    'wwkwwwwwwwwwwkww',
    'wwkwkkwkkkwwkkww',
    'wwkwkkwwkkwwkkww',
    'wwkwwwwkkkkwwkww',
    'wwkwkkkkkwwwwkww',
    'wwkwwwwwwwwwwkww',
    'wwkwkkwkkwkkwkww',
    'wwkkkkkkkkkkkkww',
    'wwwwwwwwwwwwwwww',
    'dddddddddddddddd',
  ],
  algae: [
    'bbbbbbbbbbbbbbbb',
    'bbbcceeeeccbbbbb',
    'bbcceellleecbbbb',
    'bbcelwwlllecbbbb',
    'bbcelwllllecbbbb',
    'bbceelllllecbbbb',
    'bbbcceeeeccbbbbb',
    'bbbbbbbbbbbbbbbb',
    'bbccbbccbbccbbcc',
    'BBBBBBBBBBBBBBBB',
    'BBBBBBBBBBBBBBBB',
    'BBBBBBBBBBBBBBBB',
  ],
  glass: [
    'BBBBBBBBBBBBBBBB',
    'BBccccccccccccBB',
    'BBcwwccbbccbbcBB',
    'BBcwccbbccbbccBB',
    'BBccbbccbbccwcBB',
    'BBcbbccbbccwwcBB',
    'BBccbbccbbccwcBB',
    'BBcbbccbbccbbcBB',
    'BBccccccccccccBB',
    'BBggggggggggggBB',
    'BBBBBBBBBBBBBBBB',
    'BBBBBBBBBBBBBBBB',
  ],
};

/** 12x12 pixel-art sprites for center pedestal vitrines */
const ARTIFACT_SPRITES: Record<ArtifactKind, PixelGrid> = {
  reparabilite: [
    '...kkkkkk...',
    '..kggggggk..',
    '.kgssssssgk.',
    '.kgsggggsgk.',
    '..kssssssk..',
    '....kssk....',
    '....kssk....',
    '....kssk....',
    '...kggggk...',
    '...kkkkkk...',
    '............',
    '............',
  ],
  communs: [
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
  coffee: [
    '............',
    '..kkkkkkkk..',
    '.kNNNNNNNNk.',
    'kNnnnnnnnnNk',
    'kNnNNnnNNnNk',
    'kNnnnnnnnnNk',
    'kNNNNNNNNNNk',
    'kNggnnnnnnNk',
    'kNnnnnnnnnNk',
    '.kNNNNNNNNk.',
    '..kkkkkkkk..',
    '............',
  ],
  coral: [
    '..kk....kk..',
    '.kmmk..kook.',
    '.kmmk..kook.',
    '..kmmkkook..',
    '..kmmkkook..',
    '...kmmmmk...',
    '...kmmmmk...',
    '..kkyyyykk..',
    '.kyyyyyyyyk.',
    '.kkkkkkkkkk.',
    '............',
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
  ship: [
    '.....kk.....',
    '....kwwk....',
    '...kwwwk....',
    '..kwwwwk....',
    '.kwwwwwk....',
    '.....kk.....',
    '.kkkkkkkkkk.',
    'krrrrrrrrrrk',
    '.krrrrrrrrk.',
    '..kkkkkkkk..',
    '............',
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
  battery: [
    '....kkkk....',
    '...kggggk...',
    '..kkkkkkkk..',
    '..kddddddk..',
    '..kdeeeedk..',
    '..kdeyyedk..',
    '..kdeeeedk..',
    '..kdeeeedk..',
    '..kddddddk..',
    '..kkkkkkkk..',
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
  prosthetic: [
    '...kk..kk...',
    '..kcckkcck..',
    '..kwwkkwwk..',
    '..kcccccck..',
    '...kggggk...',
    '...kssssk...',
    '...kssssk...',
    '..kddddddk..',
    '..kddddddk..',
    '..kkkkkkkk..',
    '............',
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
  fridge: [
    '...kkkkkk...',
    '..kooooook..',
    '.koNNNNNNok.',
    '.koNccccNok.',
    '.koNcwccNok.',
    '.koNccccNok.',
    '.koNNNNNNok.',
    '..kooooook..',
    '..kNNNNNNk..',
    '..kkkkkkkk..',
    '............',
    '............',
  ],
  braille: [
    '............',
    '.kkkkkkkkkk.',
    'kddddddddddk',
    'kdggdwwdggdk',
    'kdwwdggdwwdk',
    'kdggdwwdggdk',
    'kddddddddddk',
    'kdssssssssdk',
    '.kkkkkkkkkk.',
    '............',
    '............',
    '............',
  ],
  bike: [
    '....kkkk....',
    '...kcccck...',
    '..kcwwwwck..',
    '..kcwbbwck..',
    '...kcccck...',
    '.kkk....kkk.',
    'kdddkggkdddk',
    'kdddkggkdddk',
    '.kkk....kkk.',
    '............',
    '............',
    '............',
  ],
  ink: [
    '....kkkk....',
    '...kggggk...',
    '..kkkkkkkk..',
    '.kddddddddk.',
    '.kdBBBBBBdk.',
    '.kdBwwwwBdk.',
    '.kdBBBBBBdk.',
    '.kddddddddk.',
    '..kkkkkkkk..',
    '............',
    '............',
    '............',
  ],
  algae: [
    '...kkkkkk...',
    '..keeeeeeK..',
    '.kelwwlllek.',
    '.kelwllllek.',
    '.kellllleek.',
    '.keeeeeeeek.',
    '..keeeeeeK..',
    '...kkkkkk...',
    '............',
    '............',
    '............',
    '............',
  ],
  glass: [
    '..kkkkkkkk..',
    '.kcccccccck.',
    '.kcwwccbbck.',
    '.kcwccbbcck.',
    '.kccbbccwck.',
    '.kccbbccwwk.',
    '.kcccccccck.',
    '.kggggggggk.',
    '..kkkkkkkk..',
    '............',
    '............',
    '............',
  ],
};

/** 12x16 16-bit retro pixel-art museum visitor (idle / walkA / walkB) */
const PLAYER_FRAMES: PixelGrid[] = [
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

/** 12x16 16-bit pixel-art Linus Torvalds museum guide */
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

/** 12x12 Close-up 16-bit portrait of Linus Torvalds */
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

/** 12x16 16-bit ambient museum visitor NPCs (2 distinct coat styles) */
const NPC_GRIDS: PixelGrid[] = [
  [
    '...kkkkkk...',
    '..krrrrrrk..',
    '..krrrrrrk..',
    '..kffffffk..',
    '..kfkffkfk..',
    '..kffffffk..',
    '..kwwwwwwk..',
    '.keeeeeeeeek',
    '.kfeeeeeefk.',
    '..keeeeeek..',
    '..kEEEEEEk..',
    '..kDDDDDDk..',
    '..kDDkkDDk..',
    '..kDDkkDDk..',
    '..kNNkkNNk..',
    '..kkkkkkkk..',
  ],
  [
    '...kkkkkk...',
    '..kggggggk..',
    '..kggggggk..',
    '..kffffffk..',
    '..kfkffkfk..',
    '..kffffffk..',
    '..krrrrrrk..',
    '.kppppppppk.',
    '.kfppppppfk.',
    '..kppppppk..',
    '..kPPPPPPk..',
    '..kBBBBBBk..',
    '..kBBkkBBk..',
    '..kBBkkBBk..',
    '..kNNkkNNk..',
    '..kkkkkkkk..',
  ],
];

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

export function getPaintingSprite(kind: ArtifactKind): HTMLCanvasElement {
  const key = `paint_${kind}`;
  let c = SPRITE_CACHE.get(key);
  if (!c) {
    c = buildPixelCanvas(PAINTINGS[kind], 2);
    SPRITE_CACHE.set(key, c);
  }
  return c;
}

export function getArtifactSprite(kind: ArtifactKind): HTMLCanvasElement {
  const key = `art_${kind}`;
  let c = SPRITE_CACHE.get(key);
  if (!c) {
    c = buildPixelCanvas(ARTIFACT_SPRITES[kind], 2);
    SPRITE_CACHE.set(key, c);
  }
  return c;
}

export function getPlayerSprite(frameIndex: number): HTMLCanvasElement {
  const idx = ((frameIndex % PLAYER_FRAMES.length) + PLAYER_FRAMES.length) % PLAYER_FRAMES.length;
  const key = `player_${idx}`;
  let c = SPRITE_CACHE.get(key);
  if (!c) {
    c = buildPixelCanvas(PLAYER_FRAMES[idx], 2);
    SPRITE_CACHE.set(key, c);
  }
  return c;
}

export function getLinusSprite(): HTMLCanvasElement {
  const key = 'linus_0';
  let c = SPRITE_CACHE.get(key);
  if (!c) {
    c = buildPixelCanvas(LINUS_GRID, 2);
    SPRITE_CACHE.set(key, c);
  }
  return c;
}

export function getLinusPortrait(): HTMLCanvasElement {
  const key = 'linus_portrait';
  let c = SPRITE_CACHE.get(key);
  if (!c) {
    c = buildPixelCanvas(LINUS_PORTRAIT_GRID, 3);
    SPRITE_CACHE.set(key, c);
  }
  return c;
}

export function getNpcSprite(variant: number): HTMLCanvasElement {
  const idx = variant % NPC_GRIDS.length;
  const key = `npc_${idx}`;
  let c = SPRITE_CACHE.get(key);
  if (!c) {
    c = buildPixelCanvas(NPC_GRIDS[idx], 2);
    SPRITE_CACHE.set(key, c);
  }
  return c;
}

export function getGlitchSprite(): HTMLCanvasElement {
  const key = 'glitch_0';
  let c = SPRITE_CACHE.get(key);
  if (!c) {
    c = buildPixelCanvas(GLITCH_GRID, 3);
    SPRITE_CACHE.set(key, c);
  }
  return c;
}
