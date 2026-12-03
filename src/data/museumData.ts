export type WingId = 'hall' | 'lepine' | 'collectifs' | 'futur';

export interface WingDef {
  id: WingId;
  name: string;
  era: string;
  shortName: string;
  accent: string;
  floorPrimary: string;
  floorSecondary: string;
  wallLeft: string;
  wallRight: string;
  wallTop: string;
  bounds: { x1: number; y1: number; x2: number; y2: number };
  spawn: { x: number; y: number };
}

export interface Exhibit {
  id: string;
  wing: WingId;
  x: number;
  y: number;
  year: string;
  category: string;
  emoji: string;
  title: string;
  subtitle: string;
  story: string;
  origin: string;
  impact: string;
  quote: string;
  accent: string;
  /** Artefact procedural shape type rendered floating above the pedestal */
  artifactKind:
    | 'moon'
    | 'globe'
    | 'droplet'
    | 'cube'
    | 'leaf'
    | 'forest'
    | 'sun'
    | 'train'
    | 'dna'
    | 'book';
  initiallyRestored: boolean;
  /** Difficulty 1..3 for the Casse-Souvenir brick breaker */
  difficulty: 1 | 2 | 3;
  /** Thematic corrupted web tokens displayed on bricks */
  corruptedTags: string[];
}

export interface PropDef {
  kind: 'plant' | 'bench' | 'pillar' | 'holoCenter';
  x: number;
  y: number;
  color?: string;
}

export const MAP_WIDTH = 26;
export const MAP_HEIGHT = 20;

export const WINGS: WingDef[] = [
  {
    id: 'hall',
    name: 'Hall de la 20e Édition',
    era: '2006 – 2026',
    shortName: 'Hall 2006',
    accent: '#f5b942',
    floorPrimary: '#242b42',
    floorSecondary: '#1e2438',
    wallLeft: '#181e30',
    wallRight: '#2a3350',
    wallTop: '#3a466b',
    bounds: { x1: 9, y1: 9, x2: 16, y2: 17 },
    spawn: { x: 12.5, y: 15.2 },
  },
  {
    id: 'lepine',
    name: 'Galerie Lépine & Hasards Heureux',
    era: 'Inventions & Sérendipité',
    shortName: 'Lépine',
    accent: '#fb923c',
    floorPrimary: '#2e2420',
    floorSecondary: '#261d1a',
    wallLeft: '#241915',
    wallRight: '#3d2a22',
    wallTop: '#573c30',
    bounds: { x1: 1, y1: 9, x2: 7, y2: 17 },
    spawn: { x: 6.2, y: 13.0 },
  },
  {
    id: 'collectifs',
    name: 'Aile Collectifs & Planète',
    era: '2026 – 2036',
    shortName: 'Planète',
    accent: '#34d399',
    floorPrimary: '#1a2e2a',
    floorSecondary: '#152522',
    wallLeft: '#132420',
    wallRight: '#213f39',
    wallTop: '#2e5950',
    bounds: { x1: 18, y1: 9, x2: 24, y2: 17 },
    spawn: { x: 18.8, y: 13.0 },
  },
  {
    id: 'futur',
    name: 'Sanctuaire du Futur',
    era: '2036 – 2046',
    shortName: 'Futur 2046',
    accent: '#38bdf8',
    floorPrimary: '#17253a',
    floorSecondary: '#121d2f',
    wallLeft: '#101b2d',
    wallRight: '#1c3252',
    wallTop: '#2c4c7a',
    bounds: { x1: 8, y1: 1, x2: 17, y2: 7 },
    spawn: { x: 12.5, y: 6.2 },
  },
];

/** Corridor rectangles connecting the central hall to the 3 other wings */
export const CORRIDORS: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  wingColor: string;
}[] = [
  // Hall <-> Lépine (west)
  { x1: 7, y1: 12, x2: 9, y2: 14, wingColor: '#fb923c' },
  // Hall <-> Collectifs (east)
  { x1: 16, y1: 12, x2: 18, y2: 14, wingColor: '#34d399' },
  // Hall <-> Futur (north)
  { x1: 11, y1: 7, x2: 14, y2: 9, wingColor: '#38bdf8' },
];

export const EXHIBITS: Exhibit[] = [
  {
    id: 'nuit-info-20',
    wing: 'hall',
    x: 10.5,
    y: 10.6,
    year: '2006 – 2026',
    category: 'Aventure Humaine',
    emoji: '🌙',
    title: 'La 20e Nuit de l’Info',
    subtitle: 'Vingt ans de code, de café, d’entraide et d’utopies concrètes',
    story:
      'Née en 2006 d’une idée un peu folle — rassembler des milliers d’étudiants du coucher au lever du soleil pour résoudre des défis sociétaux — la Nuit de l’Info est devenue un laboratoire vivant. Vingt éditions plus tard, des dizaines de prototypes nés à 4h du matin ont inspiré de vrais projets open-source et solidaires.',
    origin: 'Communauté enseignante & milliers de Nuitudiants',
    impact:
      'En 2046, le modèle des « nuits civiques de co-création » existe dans 90 pays pour prototyper des solutions locales en 15 heures.',
    quote: '« Ils ne savaient pas que c’était impossible à coder en une nuit, alors ils l’ont livré avant 8h01. »',
    accent: '#f5b942',
    artifactKind: 'moon',
    initiallyRestored: true,
    difficulty: 1,
    corruptedTags: ['<nuit>', '04:00AM', 'CAFÉ++', 'GIT_PUSH', '20_ANS', 'TEAM'],
  },
  {
    id: 'communs-numeriques',
    wing: 'hall',
    x: 15.0,
    y: 10.6,
    year: '2006 – 2026',
    category: 'Communs Numériques',
    emoji: '🌐',
    title: 'Les Communs du Savoir Libre',
    subtitle: 'Quand le partage gratuit bat les murs payants',
    story:
      'Encyclopédies collaboratives, cartographies citoyennes, bibliothèques logicielles libres : entre 2006 et 2026, l’Humanité a prouvé que la coopération ouverte pouvait bâtir les infrastructures numériques les plus fiables jamais créées.',
    origin: 'Contributeurs bénévoles & communautés Open-Source',
    impact:
      'Sert de socle juridique et technique aux bibliothèques publiques planétaires de 2046, garanties sans publicité ni captation de données.',
    quote: '« Une connaissance partagée est la seule ressource qui double quand on la donne. »',
    accent: '#a78bfa',
    artifactKind: 'globe',
    initiallyRestored: true,
    difficulty: 1,
    corruptedTags: ['<wiki>', 'MIT_LIC', 'OPEN_API', 'FORK()', 'README', 'FREE'],
  },
  {
    id: 'aerogoutte',
    wing: 'lepine',
    x: 2.5,
    y: 10.5,
    year: '2028',
    category: 'Concours Lépine',
    emoji: '💧',
    title: 'AéroGoutte — Capteur de Rosée',
    subtitle: '40 litres d’eau potable par jour, zéro électricité',
    story:
      'Primée au Concours Lépine 2028, cette toile légère inspirée de la carapace du scarabée du Namib combine micro-bosses hydrophiles et rainures hydrophobes. Dépliée la nuit comme un parapluie, elle condense l’humidité ambiante même dans les zones semi-arides.',
    origin: 'Nadia Benali, bricoleuse biomimétique & fablab de Marseille',
    impact:
      'En 2046, plus de 4 millions de foyers isolés et d’écoles rurales disposent d’une autonomie hydrique passive grâce aux plans en libre accès.',
    quote: '« Le désert n’est pas vide d’eau, nous avions juste oublié comment l’écouter la nuit. »',
    accent: '#38bdf8',
    artifactKind: 'droplet',
    initiallyRestored: false,
    difficulty: 1,
    corruptedTags: ['404_H2O', '<canvas>', 'DRY_ERR', 'NULL_DROP', 'CSS_MIST', 'LÉPINE'],
  },
  {
    id: 'mycopierre',
    wing: 'lepine',
    x: 2.5,
    y: 15.5,
    year: '2031',
    category: 'Hasard Heureux',
    emoji: '🧱',
    title: 'MycoPierre — Béton Auto-Cicatriçant',
    subtitle: 'Né d’une boîte de Petri oubliée pendant un pont de mai',
    story:
      'En 2031, une doctorante oublie un échantillon de mycélium et de bactéries calcifiantes dans un mortier fissuré. À son retour, la fissure a disparu ! En encapsulant ces spores inoffensives dans le béton recyclé, les ponts et façades se réparent tout seuls dès qu’il pleut.',
    origin: 'Hasard heureux · Labo Matériaux Vivants de Lyon',
    impact:
      'Divise par trois l’empreinte carbone de la rénovation urbaine et double la durée de vie des ouvrages d’art.',
    quote: '« Les meilleures découvertes commencent rarement par "Eurêka !", mais plutôt par "Tiens, c’est bizarre…" »',
    accent: '#fb923c',
    artifactKind: 'cube',
    initiallyRestored: false,
    difficulty: 2,
    corruptedTags: ['CRACK.css', '<div>', 'Z-INDEX', 'SPORE_JS', 'PATCH_01', 'REPAIR'],
  },
  {
    id: 'phytovoix',
    wing: 'lepine',
    x: 5.5,
    y: 10.5,
    year: '2033',
    category: 'Savant Un Peu Fou',
    emoji: '🌿',
    title: 'PhytoVoix — Traducteur Végétal',
    subtitle: 'Comprendre les signaux électriques des plantes en temps réel',
    story:
      'Longtemps raillé comme un gadget de savant fou, ce minuscule clip posé sur une feuille lit les micro-potentiels d’action des cultures. Il traduit soif, stress thermique ou attaque de ravageurs 10 jours avant le moindre signe visible.',
    origin: 'Pr. Henri Delacroix & coopérative agricole de Bretagne',
    impact:
      'En 2046, l’irrigation de précision pilotée par les plantes elles-mêmes a réduit de 55 % la consommation d’eau agricole.',
    quote: '« Les plantes nous parlaient depuis 400 millions d’années ; nous avons enfin branché le micro. »',
    accent: '#4ade80',
    artifactKind: 'leaf',
    initiallyRestored: false,
    difficulty: 2,
    corruptedTags: ['SIGNAL_0', '<audio>', 'BIO_BYTE', 'LEAF.svg', 'NO_SYNC', '429_DRY'],
  },
  {
    id: 'micro-forets',
    wing: 'collectifs',
    x: 22.5,
    y: 10.5,
    year: '2029',
    category: 'Collectif Citoyen',
    emoji: '🌳',
    title: 'Corridors de Micro-Forêts Urbaines',
    subtitle: '-6°C en pleine canicule grâce aux habitants',
    story:
      'Parti d’une cartographie participative des parkings sous-utilisés, un mouvement citoyen mondial a planté des milliers de micro-forêts natives ultra-denses reliées entre elles. En 5 ans, la biodiversité urbaine a explosé et les nuits tropicales ont reculé.',
    origin: 'Collectifs de quartiers, écoles & cartographes OpenStreetMap',
    impact:
      'En 2046, 80 % des métropoles européennes possèdent une canopée continue à moins de 3 minutes à pied de chaque logement.',
    quote: '« Un arbre planté ensemble refroidit une rue ; mille forêts citoyennes changent le climat d’une ville. »',
    accent: '#34d399',
    artifactKind: 'forest',
    initiallyRestored: false,
    difficulty: 1,
    corruptedTags: ['HEAT_99', '<map>', 'BITUME', 'CANOPY', 'CO2_FIX', 'OPEN_GEO'],
  },
  {
    id: 'dessalement-solaire',
    wing: 'collectifs',
    x: 22.5,
    y: 15.5,
    year: '2034',
    category: 'Low-Tech Solidaire',
    emoji: '☀️',
    title: 'Feuille Solaire de Dessalement',
    subtitle: 'De l’eau douce avec du soleil, du cuivre recyclé et un hydrogel à 15 €',
    story:
      'Contrairement aux usines énergivores qui rejettent des saumures toxiques, cette feuille multicouche flottante distille l’eau de mer par convection naturelle tout en rejetant le sel purifié la nuit sans s’encrasser.',
    origin: 'Alliance d’ingénieurs low-tech de Tunis, Dakar et Grenoble',
    impact:
      'Fournit une eau potable résiliente aux archipels et régions côtières touchées par la sécheresse, réparable avec des outils simples.',
    quote: '« La haute technologie la plus élégante est celle que n’importe quel village peut réparer. »',
    accent: '#facc15',
    artifactKind: 'sun',
    initiallyRestored: false,
    difficulty: 2,
    corruptedTags: ['SALT_ERR', '<solar>', 'HYDRO_0', '503_SEA', 'LOW_TECH', 'CLEAN()'],
  },
  {
    id: 'trains-frugaux',
    wing: 'collectifs',
    x: 19.5,
    y: 10.5,
    year: '2036',
    category: 'Mobilité Intelligente',
    emoji: '🚆',
    title: 'Navettes Rail-Léger Frugales',
    subtitle: 'Réveiller les petites lignes oubliées sans bétonner',
    story:
      'Plutôt que de construire des infrastructures pharaoniques, une coopérative a réouvert des milliers de kilomètres de voies secondaires avec des navettes ultralégères autonomes sur batteries échangeables et freinage régénératif à 92 %.',
    origin: 'Coopérative Rail-Communs & syndicats de territoires ruraux',
    impact:
      'Désenclave les villages en 2046 et divise par deux les trajets pendulaires individuels en voiture.',
    quote: '« Le futur de la mobilité roulait déjà sur les rails que nos grands-parents nous avaient laissés. »',
    accent: '#2dd4bf',
    artifactKind: 'train',
    initiallyRestored: false,
    difficulty: 2,
    corruptedTags: ['RAIL_404', '<route>', 'VITESSE', 'KINETIC', 'COOP_26', 'TRAIN.js'],
  },
  {
    id: 'bio-adn-sobre',
    wing: 'futur',
    x: 10.2,
    y: 3.3,
    year: '2041',
    category: 'Rupture 2046',
    emoji: '🧬',
    title: 'Bio-Archives ADN & Calcul Sobre',
    subtitle: 'Toute la culture humaine dans une fiole, sans climatisation',
    story:
      'Face à l’explosion énergétique des datacenters des années 2020, des chercheurs ont perfectionné le stockage sur ADN synthétique et les puces photoniques ultra-sobres. L’archivage froid ne consomme plus rien et traverse les siècles sans obsolescence.',
    origin: 'Consortium BioCompute Ouvert (Europe – Japon – Afrique)',
    impact:
      'Réduit de 85 % la consommation électrique mondiale du stockage de données tout en sécurisant la mémoire de l’Humanité pour 10 000 ans.',
    quote: '« La nature sauvegarde son code source depuis 3,8 milliards d’années sans jamais faire surchauffer la planète. »',
    accent: '#c084fc',
    artifactKind: 'dna',
    initiallyRestored: false,
    difficulty: 3,
    corruptedTags: ['ATCG_ERR', '<memory>', 'RAM_LEAK', 'DNA_HASH', '2041_BUG', 'PHOTON'],
  },
  {
    id: 'babelia-2046',
    wing: 'futur',
    x: 15.2,
    y: 3.3,
    year: '2046',
    category: 'Chef-d’œuvre 2046',
    emoji: '✨',
    title: 'Babelia — L’École Universelle Inclusive',
    subtitle: 'Apprendre ensemble dans toutes les langues, accessible à tous',
    story:
      'Dernier souvenir rapporté de votre voyage en 2046 : une plateforme éducative libre, fonctionnant même sans Internet grâce aux réseaux maillés locaux. Elle traduit instantanément en 700 langues, en langue des signes 3D, en audio clair et en mode anti-surcharge cognitive.',
    origin: 'Collectif mondial d’enseignants, traducteurs & développeurs',
    impact:
      'En 2046, l’accès au savoir ne dépend plus ni du lieu de naissance, ni du handicap, ni de la bande passante.',
    quote: '« Un futur réussi n’est pas celui où la technologie impressionne, mais celui où personne n’est laissé devant la porte. »',
    accent: '#38bdf8',
    artifactKind: 'book',
    initiallyRestored: false,
    difficulty: 3,
    corruptedTags: ['LANG_ERR', '<aria-*>', 'OFFLINE', 'A11Y_OK', '2046_KEY', 'FUTURE'],
  },
];

export const PROPS: PropDef[] = [
  // Central hologram monument in the Hall
  { kind: 'holoCenter', x: 12.8, y: 12.8 },
  // Hall corner plants & benches
  { kind: 'plant', x: 9.5, y: 9.6 },
  { kind: 'plant', x: 16.0, y: 9.6 },
  { kind: 'plant', x: 9.5, y: 16.5 },
  { kind: 'plant', x: 16.0, y: 16.5 },
  { kind: 'bench', x: 11.2, y: 15.8 },
  { kind: 'bench', x: 14.4, y: 15.8 },
  // Lépine decor
  { kind: 'plant', x: 1.5, y: 9.6 },
  { kind: 'plant', x: 1.5, y: 16.5 },
  { kind: 'bench', x: 5.5, y: 15.8 },
  // Collectifs decor
  { kind: 'plant', x: 23.5, y: 9.6 },
  { kind: 'plant', x: 23.5, y: 16.5 },
  { kind: 'bench', x: 19.8, y: 15.8 },
  // Futur sanctuaire pillars & plants
  { kind: 'pillar', x: 8.6, y: 1.8 },
  { kind: 'pillar', x: 16.8, y: 1.8 },
  { kind: 'plant', x: 8.6, y: 6.4 },
  { kind: 'plant', x: 16.8, y: 6.4 },
];

/** Returns which wing owns tile (tx, ty), or 'corridor', or null (wall/void) */
export function getTileZone(tx: number, ty: number): WingId | 'corridor' | null {
  for (const w of WINGS) {
    if (tx >= w.bounds.x1 && tx <= w.bounds.x2 && ty >= w.bounds.y1 && ty <= w.bounds.y2) {
      return w.id;
    }
  }
  for (const c of CORRIDORS) {
    if (tx >= c.x1 && tx <= c.x2 && ty >= c.y1 && ty <= c.y2) {
      return 'corridor';
    }
  }
  return null;
}

/** Smooth continuous walkability test (player bounding radius padding included) */
export function isWalkable(wx: number, wy: number): boolean {
  const margin = 0.28;
  const pts: [number, number][] = [
    [wx - margin, wy - margin],
    [wx + margin, wy - margin],
    [wx - margin, wy + margin],
    [wx + margin, wy + margin],
  ];
  for (const [px, py] of pts) {
    if (getTileZone(Math.floor(px), Math.floor(py)) === null) {
      return false;
    }
  }
  // Collide gently with exhibit pedestals and central monument
  for (const ex of EXHIBITS) {
    const dx = wx - ex.x;
    const dy = wy - ex.y;
    if (dx * dx + dy * dy < 0.72 * 0.72) {
      return false;
    }
  }
  for (const p of PROPS) {
    const rad = p.kind === 'holoCenter' ? 0.9 : p.kind === 'bench' ? 0.55 : 0.45;
    const dx = wx - p.x;
    const dy = wy - p.y;
    if (dx * dx + dy * dy < rad * rad) {
      return false;
    }
  }
  return true;
}

export function getWingById(id: WingId): WingDef {
  return WINGS.find((w) => w.id === id) ?? WINGS[0];
}
