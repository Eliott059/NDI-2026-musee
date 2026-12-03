export type WingId = 'hall' | 'insolites' | 'collectifs' | 'futur' | 'ephemere';

export type DisplayKind = 'wall-ne' | 'wall-nw' | 'pedestal';

export type ExhibitionType = 'permanente' | 'insolite' | 'ephemere';

export type EphemeralSeasonId = 'lowtech' | 'labo';

export type ArtifactKind =
  | 'reparabilite'
  | 'communs'
  | 'droplet'
  | 'cube'
  | 'coffee'
  | 'coral'
  | 'forest'
  | 'ship'
  | 'sun'
  | 'train'
  | 'battery'
  | 'dna'
  | 'prosthetic'
  | 'book'
  | 'fridge'
  | 'braille'
  | 'bike'
  | 'ink'
  | 'algae'
  | 'glass';

export interface WingDef {
  id: WingId;
  name: string;
  era: string;
  shortName: string;
  exhibitionLabel: string;
  accent: string;
  floorPrimary: string;
  floorSecondary: string;
  carpetColor: string;
  carpetTrim: string;
  wallUpperLeft: string;
  wallUpperRight: string;
  wallLowerLeft: string;
  wallLowerRight: string;
  wallTrim: string;
  bounds: { x1: number; y1: number; x2: number; y2: number };
  spawn: { x: number; y: number };
}

export interface Exhibit {
  id: string;
  inventoryNo: string;
  wing: WingId;
  exhibitionType: ExhibitionType;
  /** Present only for exhibits belonging to the switchable Ephemeral Pavilion */
  ephemeralSeason?: EphemeralSeasonId;
  display: DisplayKind;
  x: number;
  y: number;
  viewX: number;
  viewY: number;
  year: string;
  category: string;
  materials: string;
  title: string;
  subtitle: string;
  story: string;
  origin: string;
  impact: string;
  quote: string;
  /** Realistic museum guide commentary read by Linus Torvalds during guided tours */
  guideNote: string;
  accent: string;
  artifactKind: ArtifactKind;
  initiallyRestored: boolean;
  difficulty: 1 | 2 | 3;
  /** Obstacles / problems solved by the exhibit (armored red bricks) */
  obstacles: string[];
  /** Materials & scientific components defining the exhibit (cyan bricks) */
  materialWords: string[];
  /** Defining properties, numbers, origin & impact words (gold/emerald bricks) */
  propertyWords: string[];
  /** Core breakthrough keyword for the explosive Eureka brick */
  eurekaWord: string;
}

export interface GuidedTourDef {
  id: string;
  name: string;
  duration: string;
  description: string;
  exhibitIds: string[];
  requiredSeason?: EphemeralSeasonId;
}

export interface EphemeralSeasonDef {
  id: EphemeralSeasonId;
  title: string;
  dates: string;
  subtitle: string;
}

export interface PropDef {
  kind: 'plant' | 'bench' | 'pillar' | 'desk' | 'ropePost' | 'signBoard';
  x: number;
  y: number;
  label?: string;
}

export const MAP_WIDTH = 26;
export const MAP_HEIGHT = 26;

export const EPHEMERAL_SEASONS: EphemeralSeasonDef[] = [
  {
    id: 'lowtech',
    title: 'Objets Réparés & Ingéniosité Low-Tech',
    dates: 'Expo temporaire · Cycle Automne-Hiver 2046',
    subtitle: 'Prototypes sobres, réparables à la main et libres de droits (2027–2035).',
  },
  {
    id: 'labo',
    title: 'Hasards Heureux de Laboratoire',
    dates: 'Expo temporaire · Cycle Printemps-Été 2046',
    subtitle: 'Trois découvertes scientifiques nées d’erreurs de manipulation (2027–2035).',
  },
];

export const WINGS: WingDef[] = [
  {
    id: 'hall',
    name: "Hall d'Accueil — An Zéro 2026",
    era: '2026 · Exposition Permanente',
    shortName: 'Hall 2026',
    exhibitionLabel: 'EXPOSITION PERMANENTE',
    accent: '#e8b04b',
    floorPrimary: '#a97b50',
    floorSecondary: '#986c44',
    carpetColor: '#8d2432',
    carpetTrim: '#e8b04b',
    wallUpperLeft: '#dcd0b8',
    wallUpperRight: '#eee3cc',
    wallLowerLeft: '#5c3b28',
    wallLowerRight: '#704932',
    wallTrim: '#d8a648',
    bounds: { x1: 9, y1: 9, x2: 16, y2: 16 },
    spawn: { x: 12.8, y: 14.8 },
  },
  {
    id: 'insolites',
    name: 'Galerie des Collections Insolites',
    era: '2027 – 2033 · Concours Lépine & Sérendipité',
    shortName: 'Insolites',
    exhibitionLabel: 'COLLECTION INSOLITE',
    accent: '#e07a3d',
    floorPrimary: '#b58d67',
    floorSecondary: '#a47d59',
    carpetColor: '#2c5c4b',
    carpetTrim: '#e0a94f',
    wallUpperLeft: '#cad6c2',
    wallUpperRight: '#dae5d3',
    wallLowerLeft: '#543c2c',
    wallLowerRight: '#684b37',
    wallTrim: '#c89242',
    bounds: { x1: 1, y1: 8, x2: 7, y2: 17 },
    spawn: { x: 6.2, y: 13.0 },
  },
  {
    id: 'collectifs',
    name: 'Salon Transition & Collectifs',
    era: '2028 – 2037 · Climat & Sobriété',
    shortName: 'Planète',
    exhibitionLabel: 'EXPOSITION PERMANENTE',
    accent: '#4da870',
    floorPrimary: '#c6ba9c',
    floorSecondary: '#b6a98b',
    carpetColor: '#306652',
    carpetTrim: '#dfbe6f',
    wallUpperLeft: '#d9c6b0',
    wallUpperRight: '#e8d7c3',
    wallLowerLeft: '#465743',
    wallLowerRight: '#566b52',
    wallTrim: '#c9a354',
    bounds: { x1: 18, y1: 8, x2: 24, y2: 17 },
    spawn: { x: 18.8, y: 13.0 },
  },
  {
    id: 'futur',
    name: 'Rotonde Sciences & Horizon 2046',
    era: '2038 – 2046 · Exposition Permanente',
    shortName: 'Horizon 2046',
    exhibitionLabel: 'EXPOSITION PERMANENTE',
    accent: '#59b7e8',
    floorPrimary: '#c9d2de',
    floorSecondary: '#aebac9',
    carpetColor: '#294678',
    carpetTrim: '#e8b954',
    wallUpperLeft: '#2b3b5c',
    wallUpperRight: '#374c75',
    wallLowerLeft: '#1d2740',
    wallLowerRight: '#263454',
    wallTrim: '#e8b954',
    bounds: { x1: 8, y1: 1, x2: 17, y2: 7 },
    spawn: { x: 12.8, y: 6.2 },
  },
  {
    id: 'ephemere',
    name: 'Pavillon des Expositions Éphémères',
    era: 'Exposition Temporaire · Rotation Live',
    shortName: 'Expo Éphémère',
    exhibitionLabel: 'EXPOSITION ÉPHÉMÈRE',
    accent: '#c084fc',
    floorPrimary: '#b8a8be',
    floorSecondary: '#a796ad',
    carpetColor: '#5b2e6e',
    carpetTrim: '#e8b04b',
    wallUpperLeft: '#3a2b4a',
    wallUpperRight: '#4a385e',
    wallLowerLeft: '#261b33',
    wallLowerRight: '#322442',
    wallTrim: '#d8a648',
    bounds: { x1: 9, y1: 19, x2: 16, y2: 24 },
    spawn: { x: 12.8, y: 20.2 },
  },
];

export const CORRIDORS: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  carpetColor: string;
}[] = [
  // Hall <-> Insolites (west)
  { x1: 7, y1: 12, x2: 9, y2: 14, carpetColor: '#8d2432' },
  // Hall <-> Collectifs (east)
  { x1: 16, y1: 12, x2: 18, y2: 14, carpetColor: '#8d2432' },
  // Hall <-> Futur (north)
  { x1: 11, y1: 7, x2: 14, y2: 9, carpetColor: '#294678' },
  // Hall <-> Pavillon Éphémère (south)
  { x1: 11, y1: 16, x2: 14, y2: 19, carpetColor: '#5b2e6e' },
];

export const ALL_EXHIBITS: Exhibit[] = [
  // ── HALL D'ACCUEIL (2026 · Permanentes d'ouverture) ─────────────────────────
  {
    id: 'droit-reparer-2026',
    inventoryNo: 'INV-2026-H01',
    wing: 'hall',
    exhibitionType: 'permanente',
    display: 'wall-ne',
    x: 10.0,
    y: 9.0,
    viewX: 10.2,
    viewY: 10.3,
    year: '2026',
    category: 'Exposition Permanente · Tableau',
    materials: 'Charte européenne encadrée, plans de démontage ouvert',
    title: 'Acte Européen du Droit à Réparer',
    subtitle: 'La fin programmée des appareils collés et jetables',
    story:
      "Entré en vigueur en 2026, le socle européen du droit à la réparation a imposé des batteries amovibles, des pièces détachées accessibles 10 ans et des schémas ouverts. Ce tournant réglementaire a relancé tout un tissu local d'ateliers de réparation et réduit de 40 % les déchets électroniques en dix ans.",
    origin: 'Collectifs citoyens européens, Répar’Cafés & législateurs',
    impact:
      'En 2046, la durée de vie moyenne d’un ordinateur ou d’un téléphone dépasse 11 ans grâce aux modules standardisés.',
    quote: '« Si vous ne pouvez pas l’ouvrir, il ne vous appartient pas vraiment. »',
    guideNote:
      "Commençons en 2026, point de départ de notre chronologie. Le droit à réparer a posé les bases matérielles de toute la sobriété numérique des vingt années suivantes.",
    accent: '#e8b04b',
    artifactKind: 'reparabilite',
    initiallyRestored: true,
    difficulty: 1,
    obstacles: ['JETABLE', 'COLLÉ', 'OBSOLÈTE', 'DÉCHETS'],
    materialWords: ['BATTERIE', 'VIS TORX', 'MODULAIRE', 'SCHÉMAS', 'PIÈCES 10A', 'OUTILS'],
    propertyWords: ['2026', 'EUROPE', 'RÉPARABLE', '11 ANS', '-40% E-WASTE', 'ATELIERS', 'DROIT', 'OUVERT', 'DURABLE', 'SOBRIÉTÉ'],
    eurekaWord: 'RÉPARER',
  },
  {
    id: 'communs-ia-2026',
    inventoryNo: 'INV-2026-H02',
    wing: 'hall',
    exhibitionType: 'permanente',
    display: 'pedestal',
    x: 12.8,
    y: 12.5,
    viewX: 12.8,
    viewY: 13.9,
    year: '2026',
    category: 'Exposition Permanente · Vitrine Centrale',
    materials: 'Serveur frugal open-hardware, archive sur disque optique longue durée',
    title: 'Infrastructure Publique des Communs Numériques',
    subtitle: 'Quand les bibliothèques, universités et logiciels libres font bloc',
    story:
      "En 2026, alors que les infrastructures privées se concentraient, une coalition d'universités, de villes et de développeurs a lancé un réseau public de communs numériques : encyclopédies vérifiées, cartes libres, dépôts logiciels miroirs et jeux de données climatiques garantis hors-ligne.",
    origin: 'Coalition internationale des bibliothèques, chercheurs et mainteneurs open-source',
    impact:
      'Constitue en 2046 la colonne vertébrale éducative et scientifique mondiale, auditable par n’importe quel citoyen.',
    quote: '« La connaissance publique mérite la même pérennité que les ponts et les bibliothèques. »',
    guideNote:
      "Cette vitrine centrale résume l'esprit du logiciel libre : des outils fiables, auditables et partagés. Sans ces fondations de 2026, rien de ce que vous allez voir n'aurait tenu.",
    accent: '#7c6cf0',
    artifactKind: 'communs',
    initiallyRestored: true,
    difficulty: 1,
    obstacles: ['MONOPOLE', 'PAYWALL', 'OPAQUE', 'CLOUD CLOS'],
    materialWords: ['SERVEUR', 'OPTIQUE', 'MIROIRS', 'OPEN-HW', 'HORS-LIGNE', 'CODE LIBRE'],
    propertyWords: ['2026', 'COMMUNS', 'SAVOIR', 'AUDIT', 'PUBLIC', 'CARTES', 'WIKI', 'CLIMAT', 'PARTAGE', 'FIABLE'],
    eurekaWord: 'COMMUNS',
  },

  // ── AILE OUEST : GALERIE DES COLLECTIONS INSOLITES (2027–2033) ──────────────
  {
    id: 'aerogoutte',
    inventoryNo: 'INV-2028-I01',
    wing: 'insolites',
    exhibitionType: 'insolite',
    display: 'wall-ne',
    x: 3.5,
    y: 8.0,
    viewX: 3.7,
    viewY: 9.3,
    year: '2028',
    category: 'Collection Insolite · Planche Lépine',
    materials: 'Membrane polymère hydrophile/hydrophobe, armature bambou',
    title: 'AéroGoutte — Filet Capteur de Rosée',
    subtitle: '35 litres d’eau potable par nuit sans un watt d’électricité',
    story:
      "Inspirée de la carapace du coléoptère du Namib et primée au Concours Lépine 2028, cette toile biomimétique associe micro-bosses condensatrices et rigoles drainantes. Dépliée à la tombée de la nuit, elle collecte l'humidité atmosphérique dans les zones côtières arides.",
    origin: 'Nadia Benali, ingénieure biomimétique & FabLab de Marseille',
    impact:
      'Adoptée par plus de 3 millions de foyers ruraux et d’écoles en 2046 grâce à des plans de fabrication sous licence libre.',
    quote: "« Le désert n'est pas vide d'eau ; nous avions oublié comment la cueillir avant l'aube. »",
    guideNote:
      "Observez cette planche du Concours Lépine 2028. Aucune électronique compliquée : juste une géométrie de surface copiée sur un scarabée du désert.",
    accent: '#4da8da',
    artifactKind: 'droplet',
    initiallyRestored: false,
    difficulty: 1,
    obstacles: ['SÉCHERESSE', 'ARIDE', 'PÉNURIE', 'SOIF'],
    materialWords: ['MEMBRANE', 'BAMBOU', 'HYDROPHILE', 'RIGOLES', 'TOILE', 'ROSÉE'],
    propertyWords: ['2028', 'LÉPINE', '35L / NUIT', '0 WATT', 'SCARABÉE', 'NAMIB', 'MARSEILLE', 'FABLAB', 'AUTONOMIE', 'LIBRE'],
    eurekaWord: 'BIOMIMÉTIQUE',
  },
  {
    id: 'mycopierre',
    inventoryNo: 'INV-2030-I02',
    wing: 'insolites',
    exhibitionType: 'insolite',
    display: 'pedestal',
    x: 4.0,
    y: 11.4,
    viewX: 4.0,
    viewY: 12.7,
    year: '2030',
    category: 'Collection Insolite · Spécimen sous Vitrine',
    materials: 'Bloc de béton recyclé, capsules d’argile et spores Bacillus',
    title: 'Béton Auto-Cicatriçant aux Bactéries Calcifiantes',
    subtitle: 'Des fissures d’ouvrages d’art qui se referment à la première pluie',
    story:
      "Industrialisé en 2030 après des essais sur ponts pilotes aux Pays-Bas et à Lyon, ce béton intègre des micro-capsules contenant des bactéries dormantes inoffensives et du lactate de calcium. Quand une fissure laisse entrer l'eau de pluie, les bactéries se réveillent et produisent du calcaire qui colmate la brèche en 72 heures.",
    origin: 'Laboratoires Matériaux Vivants de Delft et Lyon',
    impact:
      'Prolonge de 40 ans la durée de vie des ponts et réduit drastiquement la production mondiale de ciment neuf.',
    quote: '« Un matériau qui se répare tout seul quand il pleut vaut mieux que dix campagnes de travaux. »',
    guideNote:
      "Dans cette vitrine, un bloc fissuré volontairement en 2030 : regardez la veine blanche de calcite produite naturellement par les bactéries au contact de l'eau.",
    accent: '#e07a3d',
    artifactKind: 'cube',
    initiallyRestored: false,
    difficulty: 2,
    obstacles: ['FISSURES', 'CIMENT CO2', 'ÉROSION', 'TRAVAUX'],
    materialWords: ['BACILLUS', 'SPORES', 'CALCITE', 'ARGILE', 'LACTATE', 'BÉTON'],
    propertyWords: ['2030', 'PLUIE', '72 HEURES', 'PONTS', '+40 ANS', 'DELFT', 'LYON', 'VIVANT', 'RECYCLÉ', 'SOLIDE'],
    eurekaWord: 'CALCIFICATION',
  },
  {
    id: 'brique-cafe',
    inventoryNo: 'INV-2031-I03',
    wing: 'insolites',
    exhibitionType: 'insolite',
    display: 'pedestal',
    x: 4.0,
    y: 14.8,
    viewX: 4.0,
    viewY: 16.0,
    year: '2031',
    category: 'Collection Insolite · Échantillon sous Vitrine',
    materials: 'Marc de café pyrolysé (biochar), liant argile-chanvre',
    title: 'Panneaux Acoustiques & Briques au Marc de Café',
    subtitle: 'Du biochar de cafétéria qui renforce le bâti et absorbe le bruit',
    story:
      "Parti de travaux universitaires australiens puis déployé par des coopératives européennes en 2031, le marc de café torréfié sans oxygène (biochar) remplace une partie du sable rare dans les briques et absorbe jusqu'à 75 % des réverbérations sonores dans les cantines scolaires et bibliothèques.",
    origin: 'Chercheurs RMIT & réseau des torréfacteurs solidaires',
    impact:
      'Valorise chaque année des centaines de milliers de tonnes de marc de café tout en préservant les carrières de sable.',
    quote: '« Nos cafés du matin finissent aujourd’hui par rendre les salles de classe silencieuses. »',
    guideNote:
      "Une pièce insolite qui fait toujours sourire les visiteurs : la preuve qu'un déchet du quotidien peut devenir un matériau d'ingénierie sérieux.",
    accent: '#c48a52',
    artifactKind: 'coffee',
    initiallyRestored: false,
    difficulty: 1,
    obstacles: ['BRUIT 80DB', 'SABLE RARE', 'DÉCHETS', 'ÉCHO'],
    materialWords: ['MARC CAFÉ', 'BIOCHAR', 'ARGILE', 'CHANVRE', 'PYROLYSE', 'BRIQUE'],
    propertyWords: ['2031', 'SILENCE', '-75% BRUIT', 'ÉCOLES', 'RMIT', 'CARRIÈRES', 'RECYCLÉ', 'ACOUSTIQUE', 'COOP', 'INSOLITE'],
    eurekaWord: 'BIOCHAR',
  },
  {
    id: 'recifs-acoustiques',
    inventoryNo: 'INV-2033-I04',
    wing: 'insolites',
    exhibitionType: 'insolite',
    display: 'wall-nw',
    x: 1.0,
    y: 13.0,
    viewX: 2.3,
    viewY: 13.0,
    year: '2033',
    category: 'Collection Insolite · Spectrogramme Mural',
    materials: 'Hydrophone solaire, spectrogramme imprimé sur toile recyclée',
    title: 'Enrichissement Acoustique des Récifs Coralliens',
    subtitle: 'Diffuser le son d’un récif vivant pour guider les larves marines',
    story:
      "Les larves de poissons et de coraux s'orientent en haute mer grâce au crépitement acoustique des récifs en bonne santé. En installant des haut-parleurs sous-marins solaires diffusant ces paysages sonores sur des récifs dégradés, des biologistes ont multiplié par deux la recolonisation naturelle en quelques mois.",
    origin: 'Équipes d’écologie acoustique marine (Exeter, Indonésie, Polynésie)',
    impact:
      'Couplé aux récifs en argile imprimée, cet outil low-tech accélère la restauration des nurseries côtières en 2046.',
    quote: '« Pour faire revenir la vie dans un récif silencieux, il fallait d’abord lui rendre sa voix. »',
    guideNote:
      "Ce spectrogramme accroché au mur ouest montre la signature sonore d'un récif sain : des crevettes claqueuses qui servent de phare naturel aux poissons juvéniles.",
    accent: '#3caea3',
    artifactKind: 'coral',
    initiallyRestored: false,
    difficulty: 2,
    obstacles: ['SILENCE', 'BLANCHIMENT', 'RÉCIF MORT', 'DÉCLIN'],
    materialWords: ['HYDROPHONE', 'SOLAIRE', 'SONAR BIO', 'ARGILE', 'ONDES', 'LARVES'],
    propertyWords: ['2033', 'CORAUX', 'CREVETTES', 'NURSERIE', 'X2 VIE', 'OCÉAN', 'POLYNÉSIE', 'EXETER', 'PHARE', 'FAUNE'],
    eurekaWord: 'ACOUSTIQUE',
  },

  // ── AILE EST : SALON TRANSITION & COLLECTIFS (2028–2037) ────────────────────
  {
    id: 'micro-forets',
    inventoryNo: 'INV-2029-C01',
    wing: 'collectifs',
    exhibitionType: 'permanente',
    display: 'wall-ne',
    x: 20.5,
    y: 8.0,
    viewX: 20.7,
    viewY: 9.3,
    year: '2029',
    category: 'Exposition Permanente · Cartographie Murale',
    materials: 'Relevé thermographique satellite, carte OpenStreetMap annotée',
    title: 'Corridors de Micro-Forêts & Villes-Éponges',
    subtitle: 'Jusqu’à -5°C en îlot de chaleur grâce aux plantations citoyennes',
    story:
      "En croisant thermographie urbaine libre et méthode Miyawaki, des centaines de municipalités et collectifs d'habitants ont désimperméabilisé parkings et cours d'école entre 2026 et 2032. L'eau de pluie s'infiltre dans les nappes et la canopée dense rafraîchit les quartiers durant les canicules.",
    origin: 'Collectifs urbains, hydrologues & contributeurs OpenStreetMap',
    impact:
      'En 2046, 75 % des grandes villes européennes ont réduit leurs pics d’inondation et leurs nuits tropicales.',
    quote: '« Remplacer le bitume par un sol vivant reste la climatisation la plus fiable jamais inventée. »',
    guideNote:
      "Regardez le contraste thermique sur cette carte de 2029 : les zones rouges reculent partout où les habitants ont reconnecté les sols vivants.",
    accent: '#4da870',
    artifactKind: 'forest',
    initiallyRestored: false,
    difficulty: 1,
    obstacles: ['CANICULE', 'BITUME', 'INONDATION', 'CHALEUR'],
    materialWords: ['CANOPÉE', 'SOL VIVANT', 'ARBRES', 'NAPPES', 'HUMUS', 'RACINES'],
    propertyWords: ['2029', 'MIYAWAKI', '-5 DEGRÉS', 'CITOYENS', 'ÉPONGES', 'OSM LIBRE', 'OMBRE', 'PLUIE', 'BIODIV', 'QUARTIERS'],
    eurekaWord: 'MIYAWAKI',
  },
  {
    id: 'voiliers-cargos',
    inventoryNo: 'INV-2031-C02',
    wing: 'collectifs',
    exhibitionType: 'permanente',
    display: 'wall-ne',
    x: 23.0,
    y: 8.0,
    viewX: 23.0,
    viewY: 9.3,
    year: '2031',
    category: 'Exposition Permanente · Plan Naval',
    materials: 'Plan d’architecture navale, échantillon de voile rigide composite',
    title: 'Cargos Véliques à Ailes Rigides Automatisées',
    subtitle: 'Le retour du vent optimisé par routage météo open-source',
    story:
      "Dès la fin des années 2020, des armateurs européens ont équipé les cargos transatlantiques d'ailes rigides orientables assistées par routage météorologique prédictif. Sans bouleverser les ports existants, la propulsion vélique économise entre 40 % et 70 % de carburant sur les lignes régulières.",
    origin: 'Chantiers navals de Bretagne, ingénieurs aérodynamiciens & marins',
    impact:
      'En 2046, plus de 3 500 navires marchands combinent ailes rigides et carburants de synthèse bas-carbone.',
    quote: '« Le vent est gratuit depuis toujours ; il nous manquait juste de meilleurs logiciels météo. »',
    guideNote:
      "Un grand classique de l'ingénierie pragmatique : plutôt que d'attendre une technologie miracle, on remet des ailes modernes sur la flotte existante.",
    accent: '#3b82f6',
    artifactKind: 'ship',
    initiallyRestored: false,
    difficulty: 2,
    obstacles: ['FIOUL LOURD', 'CO2 FRET', 'POLLUTION', 'MAZOUT'],
    materialWords: ['AILES 3D', 'COMPOSITE', 'MÂTS', 'CAPTEURS', 'COQUE', 'VENT'],
    propertyWords: ['2031', 'VÉLIQUE', 'ROUTAGE', 'MÉTÉO', '-60% CO2', 'BRETAGNE', 'OCÉAN', '3500 NEFS', 'PORTS', 'MARINS'],
    eurekaWord: 'ROUTAGE VENT',
  },
  {
    id: 'dessalement-solaire',
    inventoryNo: 'INV-2034-C03',
    wing: 'collectifs',
    exhibitionType: 'permanente',
    display: 'pedestal',
    x: 21.2,
    y: 11.4,
    viewX: 21.2,
    viewY: 12.7,
    year: '2034',
    category: 'Exposition Permanente · Prototype sous Vitrine',
    materials: 'Feuille multicouche cuivre recyclé, hydrogel capillaire, vitre verre',
    title: 'Distillateur Solaire Passif Anti-Encrassement',
    subtitle: 'Produire de l’eau douce sans membrane haute pression ni saumure toxique',
    story:
      "Issu de recherches publiées au MIT et en Chine puis adapté en open-hardware en 2034, cet évaporateur solaire passif à convection thermohaline produit de l'eau potable à faible coût tout en expulsant le sel cristallisé la nuit sans jamais boucher ses filtres.",
    origin: 'Consortium ingénieurs low-tech Méditerranée – Sahel',
    impact:
      'Sécurise l’approvisionnement en eau potable des îles et villages côtiers avec une maintenance locale simple.',
    quote: '« La meilleure technologie est celle que l’on peut entretenir avec une clé de 12 et du soleil. »',
    guideNote:
      "Sous cette vitrine, un module complet assemblé en 2034. Remarquez l'absence de pompe : seule la physique de convection fait circuler le sel.",
    accent: '#e6b83a',
    artifactKind: 'sun',
    initiallyRestored: false,
    difficulty: 2,
    obstacles: ['SAUMURE', 'COLMATAGE', 'SEL', 'HAUTE PRESSION'],
    materialWords: ['CUIVRE', 'HYDROGEL', 'VITRE', 'CAPILLAIRE', 'VAPEUR', 'SOLEIL'],
    propertyWords: ['2034', 'PASSIF', '0 POMPE', 'EAU DOUCE', 'SAHEL', 'ÎLES', 'LOW-TECH', 'OPEN-HW', 'CLÉ DE 12', 'PROPRE'],
    eurekaWord: 'CONVECTION',
  },
  {
    id: 'trains-frugaux',
    inventoryNo: 'INV-2036-C04',
    wing: 'collectifs',
    exhibitionType: 'permanente',
    display: 'pedestal',
    x: 21.2,
    y: 14.8,
    viewX: 21.2,
    viewY: 16.0,
    year: '2036',
    category: 'Exposition Permanente · Maquette sous Vitrine',
    materials: 'Maquette 1:25 aluminium recyclé, module batterie échangeable',
    title: 'Navettes Rail-Léger pour Petites Lignes',
    subtitle: 'Réouvrir les voies ferrées rurales sans coûts pharaoniques',
    story:
      "Inspirés des projets Flexy et Draisy initiés en France puis généralisés en Europe en 2036, ces trains très légers sur batteries recyclables réutilisent des milliers de kilomètres de voies secondaires abandonnées, avec une usure minimale des rails et des passages à niveau simplifiés.",
    origin: 'Coopératives ferroviaires territoriales & consortiums régionaux',
    impact:
      'Reconnecte plus de 1 200 bourgs ruraux aux métropoles en 2046 tout en divisant par deux la dépendance à la voiture solo.',
    quote: '« Le réseau ferré du futur dormait déjà sous les ronces de nos campagnes. »',
    guideNote:
      "Cette maquette illustre le pragmatisme ferroviaire de 2036 : légèreté, sobriété énergétique et réutilisation de l'existant.",
    accent: '#3caea3',
    artifactKind: 'train',
    initiallyRestored: false,
    difficulty: 2,
    obstacles: ['VOIES CLOSES', 'ENCLAVEMENT', 'VOITURE SOLO', 'BÉTON'],
    materialWords: ['ALU RECYCLÉ', 'BATTERIE', 'RAILS', 'FREIN ÉLEC', 'NAVETTE', 'CAPTEURS'],
    propertyWords: ['2036', 'LÉGER', 'BOURGS', '1200 GARES', 'COOP', 'FLEXY', 'DRAISY', 'RURAL', 'SOBRE', 'SILENCIEUX'],
    eurekaWord: 'RAIL LÉGER',
  },

  // ── AILE NORD : ROTONDE SCIENCES & HORIZON 2046 (2038–2046) ─────────────────
  {
    id: 'batteries-sodium-lignine',
    inventoryNo: 'INV-2039-F01',
    wing: 'futur',
    exhibitionType: 'permanente',
    display: 'wall-ne',
    x: 10.5,
    y: 1.0,
    viewX: 10.7,
    viewY: 2.3,
    year: '2039',
    category: 'Exposition Permanente · Coupe Technique Murale',
    materials: 'Cellule prismatique en coupe, électrode en carbone dur issu de lignine',
    title: 'Batteries Stationnaires Sodium-Ion & Lignine',
    subtitle: 'Stocker l’énergie solaire sans lithium, ni cobalt, ni risque d’incendie',
    story:
      "Généralisées sur les réseaux de quartier en 2039, les batteries sodium-ion à anode de carbone dérivé de la lignine de bois (un résidu papetier) ont résolu l'équation du stockage stationnaire : matériaux abondants, non inflammables, résistantes au grand froid et recyclables en circuit court.",
    origin: 'Laboratoires électrochimie Europe – Scandinavie – Asie',
    impact:
      'Permet en 2046 de lisser l’intermittence solaire et éolienne à l’échelle de chaque quartier sans dépendance minière critique.',
    quote: '« Du sel de mer et du bois recyclé pour garder la lumière allumée toute la nuit. »',
    guideNote:
      "Nous entrons dans la décennie 2038–2046. Ces batteries sodium-lignine ont supprimé le principal goulot d'étranglement des énergies renouvelables.",
    accent: '#f59e0b',
    artifactKind: 'battery',
    initiallyRestored: false,
    difficulty: 2,
    obstacles: ['LITHIUM', 'COBALT', 'INCENDIE', 'MINES'],
    materialWords: ['SODIUM-ION', 'LIGNINE', 'CARBONE', 'SEL MARIN', 'BOIS', 'PRISMATIQUE'],
    propertyWords: ['2039', 'QUARTIER', 'SOLAIRE', 'GRAND FROID', 'RECYCLABLE', 'ABONDANT', 'RÉSEAU', 'STABLE', 'SÛR', 'ÉNERGIE'],
    eurekaWord: 'LIGNINE',
  },
  {
    id: 'bio-adn-sobre',
    inventoryNo: 'INV-2041-F02',
    wing: 'futur',
    exhibitionType: 'permanente',
    display: 'wall-ne',
    x: 14.2,
    y: 1.0,
    viewX: 14.4,
    viewY: 2.3,
    year: '2041',
    category: 'Exposition Permanente · Triptyque Scientifique',
    materials: 'Capsule de verre silice gravé 5D & fiole d’ADN synthétique encapsulé',
    title: 'Archivage Froid sur Verre Silice & ADN',
    subtitle: 'Sauvegarder la culture humaine sans datacenters climatisés',
    story:
      "Face à la consommation électrique des fermes de serveurs des années 2020, l'archivage froid des bibliothèques nationales et données scientifiques a basculé en 2041 sur disques de quartz gravés au laser et capsules d'ADN synthétique. Consommation au repos : zéro watt, durée de conservation : plusieurs millénaires.",
    origin: 'Archives Nationales, consortium BioArchive & opticiens européens',
    impact:
      'Réduit de 70 % l’énergie dédiée au stockage de données froides mondiales tout en éliminant la migration forcée de disques tous les 5 ans.',
    quote: '« L’ADN sauvegarde le code du vivant depuis 3,8 milliards d’années sans ventilateur. »',
    guideNote:
      "En tant que programmeur, cette pièce me fascine : enfin un support de backup qui ne tombe pas en panne au bout de cinq ans.",
    accent: '#b47ef0',
    artifactKind: 'dna',
    initiallyRestored: false,
    difficulty: 3,
    obstacles: ['CLIM 24/7', 'SURCHAUFFE', 'MIGRATION', 'DISQUES HS'],
    materialWords: ['VERRE 5D', 'QUARTZ', 'ADN', 'LASER', 'CAPSULE', 'SILICE'],
    propertyWords: ['2041', '0 WATT', 'MILLÉNAIRES', '-70% ÉNERGIE', 'ARCHIVES', 'FROID', 'CULTURE', 'FIOLE', 'PÉRENNE', 'SOBRE'],
    eurekaWord: 'GRAVURE 5D',
  },
  {
    id: 'protheses-open-2043',
    inventoryNo: 'INV-2043-F03',
    wing: 'futur',
    exhibitionType: 'permanente',
    display: 'pedestal',
    x: 10.6,
    y: 4.5,
    viewX: 10.6,
    viewY: 5.7,
    year: '2043',
    category: 'Exposition Permanente · Vitrine Médicale',
    materials: 'Polymère biosourcé imprimé 3D, capteurs myoélectriques open-hardware',
    title: 'Prothèses Myoélectriques Open-Source Évolutives',
    subtitle: 'Imprimables localement et ajustables à mesure que l’enfant grandit',
    story:
      "S'appuyant sur des décennies de travail associatif (e-NABLE, Bionico) et la certification médicale ouverte de 2043, ces prothèses légères captent les micro-signaux musculaires sans chirurgie. Leurs plans paramétriques permettent aux hôpitaux locaux d'imprimer une pièce de remplacement en 4 heures pour moins de 80 €.",
    origin: 'Réseau international de makers, ergothérapeutes & hôpitaux publics',
    impact:
      'Divise par vingt le coût d’appareillage pédiatrique dans le monde entier en 2046.',
    quote: '« Un fichier libre bien conçu peut redonner un geste à l’autre bout de la planète. »',
    guideNote:
      "Voilà ce que produit la rencontre entre open-source et médecine : des prothèses réparables, personnalisées et accessibles sans barrière financière.",
    accent: '#38bdf8',
    artifactKind: 'prosthetic',
    initiallyRestored: false,
    difficulty: 3,
    obstacles: ['COÛT X20', 'ATTENTE', 'CHIRURGIE', 'BREVETS'],
    materialWords: ['POLYMÈRE', 'BIOSOURCÉ', 'IMPRIMÉ 3D', 'CAPTEURS', 'MYOÉLEC', 'OPEN-HW'],
    propertyWords: ['2043', '80 EUROS', '4 HEURES', 'ÉVOLUTIF', 'ENFANTS', 'HÔPITAUX', 'MAKERS', 'E-NABLE', 'BIONICO', 'LIBRE'],
    eurekaWord: 'MYOÉLECTRIQUE',
  },
  {
    id: 'babelia-2046',
    inventoryNo: 'INV-2046-F04',
    wing: 'futur',
    exhibitionType: 'permanente',
    display: 'pedestal',
    x: 14.5,
    y: 4.5,
    viewX: 14.5,
    viewY: 5.7,
    year: '2046',
    category: "Exposition Permanente · Chef-d'œuvre Central",
    materials: 'Terminal frugal e-ink + matrice braille haptique, réseau maillé local',
    title: "Babelia — Bibliothèque Universelle Hors-Ligne",
    subtitle: 'Apprendre dans 700 langues, en braille, LSF et audio, même sans Internet',
    story:
      "Point d'orgue de notre voyage en 2046 : un système éducatif libre tournant sur un boîtier basse consommation de 5 watts. Grâce à des modèles de traduction frugaux embarqués et à la synchronisation par réseau maillé local, chaque école rurale accède aux cours, sous-titres en langue des signes et synthèses audio sans dépendre du cloud.",
    origin: "Coalition mondiale d'enseignants, linguistes & ingénieurs accessibilité",
    impact:
      "En 2046, l'accès au savoir ne dépend plus ni du débit Internet, ni de la langue maternelle, ni du handicap.",
    quote: "« Un futur réussi n'est pas celui qui éblouit, mais celui où personne ne reste devant la porte. »",
    guideNote:
      "Notre dernière pièce de la Rotonde 2046 : une technologie sobre, hors-ligne et universellement accessible. C'est pour transmettre cela que ce musée existe.",
    accent: '#59b7e8',
    artifactKind: 'book',
    initiallyRestored: false,
    difficulty: 3,
    obstacles: ['ZONE BLANCHE', 'EXCLUSION', 'BARRIÈRE', 'CLOUD CHER'],
    materialWords: ['E-INK', 'BRAILLE', '5 WATTS', 'MAILLAGE', 'BOÎTIER', 'AUDIO'],
    propertyWords: ['2046', '700 LANGUES', 'HORS-LIGNE', 'LSF 3D', 'ÉCOLES', 'INCLUSIF', 'SAVOIR', 'LIBRE', 'FRUGAL', 'POUR TOUS'],
    eurekaWord: 'MAILLAGE',
  },

  // ── PAVILLON ÉPHÉMÈRE — SAISON A : LOW-TECH & OBJETS RÉPARÉS (2027–2035) ───
  {
    id: 'eph-frigo-argile',
    inventoryNo: 'TEMP-A01-2029',
    wing: 'ephemere',
    exhibitionType: 'ephemere',
    ephemeralSeason: 'lowtech',
    display: 'wall-ne',
    x: 10.0,
    y: 19.0,
    viewX: 10.2,
    viewY: 20.3,
    year: '2029',
    category: 'Exposition Éphémère · Planche Technique',
    materials: 'Argile poreuse imprimée 3D, sable humide, zéro réfrigérant',
    title: 'Réfrigérateur Évaporatif en Argile 3D',
    subtitle: 'Conserver vaccins et récoltes sans électricité grâce à la géométrie poreuse',
    story:
      "Réinterprétation géométrique du frigo du désert (zeer pot) optimisée par simulation thermique libre : ses parois alvéolées augmentent la surface d'évaporation de 60 %, maintenant une chambre fraîche jusqu'à 14°C en dessous de la température extérieure.",
    origin: 'Ateliers céramique & écoles d’ingénieurs de Rabat et Toulouse',
    impact:
      'Réduit de moitié les pertes alimentaires post-récolte dans les régions sans chaîne du froid électrique.',
    quote: '« L’argile et l’évaporation travaillent depuis 4 000 ans ; nous leur avons juste offert un meilleur design. »',
    guideNote:
      "Bienvenue au Pavillon des Expositions Éphémères ! Ce cycle met à l'honneur des objets sobres : regardez la coupe géométrique de ce refroidisseur en terre cuite.",
    accent: '#c084fc',
    artifactKind: 'fridge',
    initiallyRestored: false,
    difficulty: 1,
    obstacles: ['CHALEUR', 'PERTES', 'GAZ FROID', 'PANNE'],
    materialWords: ['ARGILE 3D', 'POREUX', 'SABLE', 'ALVÉOLES', 'TERRE', 'EAU'],
    propertyWords: ['2029', '-14 DEGRÉS', '0 WATT', 'ZEER POT', 'VACCINS', 'RÉCOLTES', 'RABAT', 'TOULOUSE', '+60% EVAP', 'LOW-TECH'],
    eurekaWord: 'ÉVAPORATION',
  },
  {
    id: 'eph-clavier-braille',
    inventoryNo: 'TEMP-A02-2032',
    wing: 'ephemere',
    exhibitionType: 'ephemere',
    ephemeralSeason: 'lowtech',
    display: 'pedestal',
    x: 12.8,
    y: 22.0,
    viewX: 12.8,
    viewY: 23.2,
    year: '2032',
    category: 'Exposition Éphémère · Vitrine Centrale',
    materials: 'Micro-actionneurs magnétiques open-source, boîtier PLA recyclé',
    title: 'Afficheur Braille de Poche Open-Hardware',
    subtitle: 'Diviser par dix le prix des plages braille grâce aux micro-aimants',
    story:
      "Longtemps facturées plusieurs milliers d'euros à cause de leurs composants piézoélectriques propriétaires, les plages braille ont été démocratisées en 2032 par un design open-hardware à micro-bascule magnétique consommant de l'énergie uniquement au changement de ligne.",
    origin: 'Communauté d’utilisateurs déficients visuels & fablabs européens',
    impact:
      'Rend la lecture tactile numérique abordable pour les écoles et particuliers à travers le monde.',
    quote: '« L’accessibilité ne devrait jamais être un produit de luxe. »',
    guideNote:
      "Pièce maîtresse de cette exposition temporaire : un afficheur braille réparable coûtant le prix d'un clavier ordinaire.",
    accent: '#a855f7',
    artifactKind: 'braille',
    initiallyRestored: false,
    difficulty: 2,
    obstacles: ['PRIX X10', 'PROPRIÉTAIRE', 'PIÉZO CHER', 'LUXE'],
    materialWords: ['AIMANTS', 'PLA RECYCLÉ', 'BASCULE', 'OPEN-HW', 'TACTILE', 'PICOTS'],
    propertyWords: ['2032', 'BRAILLE', 'DE POCHE', 'FABLABS', 'ÉCOLES', 'INCLUSIF', 'RÉPARABLE', '0 VEILLE', 'CLAVIER', 'LIBRE'],
    eurekaWord: 'MAGNÉTIQUE',
  },
  {
    id: 'eph-lave-pedales',
    inventoryNo: 'TEMP-A03-2034',
    wing: 'ephemere',
    exhibitionType: 'ephemere',
    ephemeralSeason: 'lowtech',
    display: 'wall-ne',
    x: 15.2,
    y: 19.0,
    viewX: 15.2,
    viewY: 20.3,
    year: '2034',
    category: 'Exposition Éphémère · Schéma d’Atelier',
    materials: 'Pièces de vélo recyclées, filtre microfibres lavable en inox',
    title: 'Lave-Linge Mécanique & Filtre Microplastiques',
    subtitle: 'Cinq minutes de pédalage, 10 litres d’eau et 98 % de microfibres captées',
    story:
      "Conçu en pièces de vélo standard facilement réparables et doté d'une cartouche filtrante mécanique lavable, ce lave-linge autonome équipe les campings écologiques, refuges et logements hors-réseau tout en empêchant les microplastiques textiles d'atteindre les rivières.",
    origin: 'Coopérative étudiante Low-Tech Lab & ateliers vélo associatifs',
    impact:
      'Son filtre mécanique libre a ensuite été repris de série sur les machines domestiques électriques dès 2036.',
    quote: '« Un vieux pédalier bien pensé vaut parfois un moteur de 2 000 watts. »',
    guideNote:
      "Le plus beau dans ce prototype de 2034 ? Son filtre anti-microfibres en inox est devenu un standard industriel deux ans plus tard.",
    accent: '#d8b4fe',
    artifactKind: 'bike',
    initiallyRestored: false,
    difficulty: 2,
    obstacles: ['MICROFIBRES', '2000 WATTS', 'RIVIÈRES', 'PLASTIQUE'],
    materialWords: ['PÉDALIER', 'VÉLO', 'FILTRE INOX', 'TAMBOUR', 'MÉCANIQUE', 'CHAÎNE'],
    propertyWords: ['2034', '5 MINUTES', '10 LITRES', '98% FILTRÉ', 'REFUGES', 'STANDARD', 'LOW-TECH', 'LAVABLE', 'AUTONOME', 'DURABLE'],
    eurekaWord: 'FILTRE INOX',
  },

  // ── PAVILLON ÉPHÉMÈRE — SAISON B : HASARDS HEUREUX DE LABO (2027–2035) ─────
  {
    id: 'eph-encre-suie',
    inventoryNo: 'TEMP-B01-2027',
    wing: 'ephemere',
    exhibitionType: 'ephemere',
    ephemeralSeason: 'labo',
    display: 'wall-ne',
    x: 10.0,
    y: 19.0,
    viewX: 10.2,
    viewY: 20.3,
    year: '2027',
    category: 'Exposition Éphémère · Estampe Murale',
    materials: 'Pigment carbone issu de particules fines captées, papier chanvre',
    title: 'Encre d’Imprimerie issue de Particules Captées',
    subtitle: 'Transformer la pollution urbaine en encre noire pour livres et affiches',
    story:
      "Développée à partir de filtres d'échappement purifiés puis généralisée dans l'édition scolaire en 2027, cette encre fixe durablement le carbone noir capté dans l'air urbain dans des pigments stables, remplaçant les encres pétrochimiques classiques.",
    origin: 'Artistes-chimistes de Bangalore & imprimeurs indépendants',
    impact:
      'Plusieurs millions de manuels et d’affiches culturelles sont imprimés chaque année avec du carbone recyclé de l’air.',
    quote: '« Transformer un nuage de suie en une page de roman : la plus belle revanche de la chimie. »',
    guideNote:
      "Ce second cycle temporaire célèbre la sérendipité : cette estampe est littéralement imprimée avec des particules fines retirées de l'air urbain.",
    accent: '#f472b6',
    artifactKind: 'ink',
    initiallyRestored: false,
    difficulty: 1,
    obstacles: ['PARTICULES', 'SUIE', 'PÉTROCHIMIE', 'SMOG'],
    materialWords: ['CARBONE', 'PIGMENT', 'CHANVRE', 'FILTRES', 'ENCRE NOIR', 'LIANT'],
    propertyWords: ['2027', 'MANUELS', 'LIVRES', 'AFFICHES', 'BANGALORE', 'CHIMIE', 'AIR PUR', 'RECYCLÉ', 'ESTAMPE', 'ÉDITION'],
    eurekaWord: 'AIR-ENCRE',
  },
  {
    id: 'eph-algue-flex',
    inventoryNo: 'TEMP-B02-2030',
    wing: 'ephemere',
    exhibitionType: 'ephemere',
    ephemeralSeason: 'labo',
    display: 'pedestal',
    x: 12.8,
    y: 22.0,
    viewX: 12.8,
    viewY: 23.2,
    year: '2030',
    category: 'Exposition Éphémère · Échantillon sous Vitrine',
    materials: 'Biopolymère d’algues brunes, plastifiant glycérol végétal',
    title: 'Film d’Emballage aux Algues Soluble en Mer',
    subtitle: 'Un essai culinaire raté devenu substitut industriel au film plastique',
    story:
      "Né d'un mélange d'alginate oublié sur une plaque tiède, ce film translucide résiste au sec pendant deux ans mais se dégrade intégralement dans le compost ou l'eau de mer en moins d'une semaine sans produire de microplastiques.",
    origin: 'Jeune pousse océanique de Roscoff & chimistes des biopolymères',
    impact:
      'Remplace dès 2033 une large part des films d’emballage à usage unique dans la restauration et la logistique.',
    quote: '« Si un emballage finit par accident dans l’océan, il doit pouvoir redevenir nourriture pour les algues. »',
    guideNote:
      "Observez la transparence de ce film sous la vitrine : un accident de laboratoire qui a éliminé des milliers de tonnes de plastique jetable.",
    accent: '#34d399',
    artifactKind: 'algae',
    initiallyRestored: false,
    difficulty: 2,
    obstacles: ['FILM JETABLE', 'MICROPLAST', 'OCÉAN SALE', 'PÉTROLE'],
    materialWords: ['ALGUES', 'ALGINATE', 'GLYCÉROL', 'BIOPOLYMÈRE', 'FILM FIN', 'VÉGÉTAL'],
    propertyWords: ['2030', 'SOLUBLE', '7 JOURS', 'COMPOST', 'ROSCOFF', '2 ANS SEC', 'CUISINE', 'HASARD', 'OCÉAN', 'PROPRE'],
    eurekaWord: 'ALGINATE',
  },
  {
    id: 'eph-verre-recuit',
    inventoryNo: 'TEMP-B03-2035',
    wing: 'ephemere',
    exhibitionType: 'ephemere',
    ephemeralSeason: 'labo',
    display: 'wall-ne',
    x: 15.2,
    y: 19.0,
    viewX: 15.2,
    viewY: 20.3,
    year: '2035',
    category: 'Exposition Éphémère · Panneau Solaire Test',
    materials: 'Verre micro-structuré ultra-fin, revêtement anti-grêle',
    title: 'Verre Solaire Ultra-Fin d’un Cycle de Four Inattendu',
    subtitle: 'Une coupure thermique révèle un verre deux fois plus léger et résistant à la grêle',
    story:
      "Lors d'une interruption électrique imprévue en 2035, un four de recuit de verriers lorrains a produit une contrainte interne inédite. Résultat : un verre photovoltaïque de 1,2 mm capable d'encaisser la grêle tout en divisant par deux le poids des panneaux solaires sur toitures légères.",
    origin: 'Verriers de Lorraine & institut photovoltaïque européen',
    impact:
      'Permet d’équiper en solaire des milliers de gymnases, hangars et immeubles anciens trop fragiles auparavant.',
    quote: '« Parfois, le meilleur protocole expérimental est une panne de courant au bon moment. »',
    guideNote:
      "Dernière pépite de ce cycle temporaire : une panne de four qui a débloqué le solaire sur toutes les toitures légères d'Europe.",
    accent: '#60a5fa',
    artifactKind: 'glass',
    initiallyRestored: false,
    difficulty: 2,
    obstacles: ['GRÊLE', 'POIDS X2', 'TOIT FRAGILE', 'CASSE'],
    materialWords: ['VERRE 1.2MM', 'RECUIT', 'FOUR', 'SILICE', 'SOLAIRE', 'SOLIDE'],
    propertyWords: ['2035', '2X LÉGER', 'ANTI-GRÊLE', 'LORRAINE', 'GYMNASES', 'HANGARS', 'PANNE FOUR', 'HASARD', 'TOITURES', 'SOLAIRE'],
    eurekaWord: 'RECUIT',
  },
];

export const GUIDED_TOURS: GuidedTourDef[] = [
  {
    id: 'essentiel',
    name: 'Parcours Essentiel (2026–2046)',
    duration: '5 étapes · Tous publics',
    description: 'Les grandes étapes réalistes de 2026 à 2046, de la réparabilité jusqu’à Babelia.',
    exhibitIds: [
      'droit-reparer-2026',
      'aerogoutte',
      'micro-forets',
      'batteries-sodium-lignine',
      'babelia-2046',
    ],
  },
  {
    id: 'insolites',
    name: 'Parcours Collections Insolites',
    duration: '4 étapes · Lépine & Sérendipité',
    description: 'Zoom sur les inventions étonnantes, le biomimétisme et les matériaux inattendus.',
    exhibitIds: ['aerogoutte', 'mycopierre', 'brique-cafe', 'recifs-acoustiques'],
  },
  {
    id: 'climat',
    name: 'Parcours Climat & Transition',
    duration: '4 étapes · Planète & Énergie',
    description: 'Villes-éponges, voiliers-cargos, dessalement passif et rail léger.',
    exhibitIds: ['micro-forets', 'voiliers-cargos', 'dessalement-solaire', 'trains-frugaux'],
  },
  {
    id: 'ephemere',
    name: 'Visite de l’Exposition Éphémère',
    duration: '3 étapes · Pavillon Sud',
    description: 'Découverte guidée des œuvres temporaires actuellement accrochées au Pavillon Sud.',
    exhibitIds: ['eph-frigo-argile', 'eph-clavier-braille', 'eph-lave-pedales'],
    requiredSeason: 'lowtech',
  },
];

export const PROPS: PropDef[] = [
  // Hall reception & museum info signage
  { kind: 'desk', x: 15.2, y: 15.0 },
  { kind: 'signBoard', x: 10.2, y: 15.2, label: 'VISITES' },
  { kind: 'plant', x: 9.5, y: 9.6 },
  { kind: 'plant', x: 16.2, y: 9.6 },
  { kind: 'plant', x: 9.5, y: 15.6 },
  { kind: 'bench', x: 14.5, y: 10.6 },
  // Velvet ropes around Hall central vitrine
  { kind: 'ropePost', x: 11.9, y: 11.7 },
  { kind: 'ropePost', x: 13.7, y: 11.7 },
  { kind: 'ropePost', x: 11.9, y: 13.3 },
  { kind: 'ropePost', x: 13.7, y: 13.3 },
  // Insolites wing decor
  { kind: 'plant', x: 1.5, y: 8.6 },
  { kind: 'plant', x: 1.5, y: 16.6 },
  { kind: 'bench', x: 6.0, y: 15.8 },
  // Collectifs wing decor
  { kind: 'plant', x: 24.0, y: 8.6 },
  { kind: 'plant', x: 24.0, y: 16.6 },
  { kind: 'bench', x: 19.2, y: 15.8 },
  // Futur Rotonde columns & velvet ropes around Babelia
  { kind: 'pillar', x: 8.7, y: 1.8 },
  { kind: 'pillar', x: 16.8, y: 1.8 },
  { kind: 'plant', x: 8.7, y: 6.4 },
  { kind: 'plant', x: 16.8, y: 6.4 },
  { kind: 'ropePost', x: 13.6, y: 3.7 },
  { kind: 'ropePost', x: 15.4, y: 3.7 },
  { kind: 'ropePost', x: 13.6, y: 5.3 },
  { kind: 'ropePost', x: 15.4, y: 5.3 },
  // Ephemeral pavilion decor & velvet ropes around central vitrine
  { kind: 'plant', x: 9.5, y: 23.4 },
  { kind: 'plant', x: 16.0, y: 23.4 },
  { kind: 'signBoard', x: 9.8, y: 21.8, label: 'TEMP' },
  { kind: 'ropePost', x: 11.9, y: 21.2 },
  { kind: 'ropePost', x: 13.7, y: 21.2 },
  { kind: 'ropePost', x: 11.9, y: 22.8 },
  { kind: 'ropePost', x: 13.7, y: 22.8 },
];

/** Returns all exhibits currently on display in the museum for the active ephemeral season */
export function getActiveExhibits(season: EphemeralSeasonId): Exhibit[] {
  return ALL_EXHIBITS.filter(
    (e) => !e.ephemeralSeason || e.ephemeralSeason === season
  );
}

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

export function isWalkable(wx: number, wy: number, season: EphemeralSeasonId = 'lowtech'): boolean {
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
  for (const ex of getActiveExhibits(season)) {
    if (ex.display !== 'pedestal') continue;
    const dx = wx - ex.x;
    const dy = wy - ex.y;
    if (dx * dx + dy * dy < 0.78 * 0.78) {
      return false;
    }
  }
  for (const p of PROPS) {
    if (p.kind === 'ropePost') continue;
    const rad = p.kind === 'desk' ? 0.72 : p.kind === 'bench' ? 0.52 : 0.44;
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
