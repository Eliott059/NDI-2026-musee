export type WingId = 'hall' | 'insolites' | 'collectifs' | 'futur' | 'ephemere';

export type DisplayKind = 'wall-ne' | 'wall-nw' | 'pedestal';

export type ExhibitionType = 'permanente' | 'insolite' | 'ephemere';

export type EphemeralSeasonId = 'moteur' | 'sensoriel';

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
  | 'geothermal'
  | 'book'
  // Handicap Ephemeral Cycle 1 (Rachis, Neurologie, Mobilité & Maladies Chroniques)
  | 'spine'
  | 'tremor'
  | 'bionicHand'
  | 'epilepsy'
  | 'exo'
  | 'pancreas'
  | 'wheelchair'
  | 'hydrogel'
  // Handicap Ephemeral Cycle 2 (Autonomie, Habitat, Psychique, Robotique & Cognition)
  | 'speechBci'
  | 'kitchen'
  | 'pilotTetra'
  | 'vagus'
  | 'assistBot'
  | 'cognitive';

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
  guideNote: string;
  accent: string;
  artifactKind: ArtifactKind;
  initiallyRestored: boolean;
  difficulty: 1 | 2 | 3;
  obstacles: string[];
  materialWords: string[];
  propertyWords: string[];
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
export const MAP_HEIGHT = 28;

export const EPHEMERAL_SEASONS: EphemeralSeasonDef[] = [
  {
    id: 'moteur',
    title: 'Handicap : Rachis, Neurologie & Maladies Chroniques',
    dates: 'Expo Éphémère · Volet 1 (8 pièces · 2027–2037)',
    subtitle:
      'Pont cerveau-rachis, orthèse anti-tremblements Parkinson, prothèse ostéointégrée, timbre prédictif épilepsie, exosquelette textile, pancréas bio-artificiel, fauteuil tout-terrain et hydrogel médullaire.',
  },
  {
    id: 'sensoriel',
    title: 'Handicap : Habitat, Psychique, Tétraplégie & Robotique',
    dates: 'Expo Éphémère · Volet 2 (6 pièces · 2030–2044)',
    subtitle:
      'Décodeur vocal SLA, cuisine motorisée adaptative, pilotage tétraplégique, neuro-modulateur PTSD, robot compagnon d’assistance et standard cognitif FALC+.',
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
    name: 'Grande Nef Éphémère — Avancées Handicap',
    era: 'Exposition Temporaire · 2027 – 2044',
    shortName: 'Expo Handicap',
    exhibitionLabel: 'EXPOSITION ÉPHÉMÈRE',
    accent: '#c084fc',
    floorPrimary: '#c2b3c8',
    floorSecondary: '#b1a0b8',
    carpetColor: '#5b2e6e',
    carpetTrim: '#e8b04b',
    wallUpperLeft: '#3a2b4a',
    wallUpperRight: '#4a385e',
    wallLowerLeft: '#261b33',
    wallLowerRight: '#322442',
    wallTrim: '#d8a648',
    bounds: { x1: 5, y1: 19, x2: 20, y2: 26 },
    spawn: { x: 12.8, y: 20.4 },
  },
];

export const CORRIDORS: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  carpetColor: string;
}[] = [
  { x1: 7, y1: 12, x2: 9, y2: 14, carpetColor: '#8d2432' },
  { x1: 16, y1: 12, x2: 18, y2: 14, carpetColor: '#8d2432' },
  { x1: 11, y1: 7, x2: 14, y2: 9, carpetColor: '#294678' },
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
    id: 'geothermie-fermee-2043',
    inventoryNo: 'INV-2043-F03',
    wing: 'futur',
    exhibitionType: 'permanente',
    display: 'pedestal',
    x: 10.6,
    y: 4.5,
    viewX: 10.6,
    viewY: 5.7,
    year: '2043',
    category: 'Exposition Permanente · Coupe Énergétique',
    materials: 'Échangeur fermé acier inoxydable, fluide caloporteur neutre',
    title: 'Géothermie Urbaine en Boucle Fermée Profonde',
    subtitle: 'Chauffer et rafraîchir un quartier entier 24h/24 sans fracturation',
    story:
      "Généralisée sur les réseaux de chaleur urbains en 2043, la géothermie profonde en boucle fermée (type radiateur souterrain étanche) capte la chaleur de la roche sans jamais pomper ni fracturer les nappes. Elle fournit chaleur l'hiver et fraîcheur l'été en silence, avec une emprise au sol minuscule.",
    origin: 'Géophysiciens européens & régies publiques de chauffage urbain',
    impact:
      'Remplace les chaudières gaz de centaines d’hôpitaux, logements et campus universitaires en 2046.',
    quote: '« Sous nos pieds brûle un chauffage central gratuit qui ne dépend ni du vent ni des nuages. »',
    guideNote:
      "Cette maquette en coupe montre le circuit fermé étanche : zéro sismicité induite, zéro émission, disponible 365 jours par an.",
    accent: '#fb923c',
    artifactKind: 'geothermal',
    initiallyRestored: false,
    difficulty: 3,
    obstacles: ['GAZ FOSSILE', 'INTERMITTENT', 'FRACTURATION', 'PIC HIVER'],
    materialWords: ['BOUCLE CLOSE', 'ROCHE CHAUDE', 'INOX', 'CALOPORTEUR', 'FORAGE', 'ÉCHANGEUR'],
    propertyWords: ['2043', '24H / 24', 'SILENCIEUX', 'QUARTIERS', 'HÔPITAUX', '0 CO2', 'ÉTÉ/HIVER', 'COMPACT', 'LOCAL', 'STABLE'],
    eurekaWord: 'BOUCLE FERMÉE',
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
      "Notre dernière pièce de la Rotonde 2046 : une technologie sobre, hors-ligne et universellement accessible.",
    accent: '#59b7e8',
    artifactKind: 'book',
    initiallyRestored: false,
    difficulty: 3,
    obstacles: ['ZONE BLANCHE', 'EXCLUSION', 'BARRIÈRE', 'CLOUD CHER'],
    materialWords: ['E-INK', 'BRAILLE', '5 WATTS', 'MAILLAGE', 'BOÎTIER', 'AUDIO'],
    propertyWords: ['2046', '700 LANGUES', 'HORS-LIGNE', 'LSF 3D', 'ÉCOLES', 'INCLUSIF', 'SAVOIR', 'LIBRE', 'FRUGAL', 'POUR TOUS'],
    eurekaWord: 'MAILLAGE',
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // GRANDE NEF ÉPHÉMÈRE — VOLET 1 : RACHIS, NEUROLOGIE, MOBILITÉ & CHRONIQUE
  // (8 pièces radicalement variées : 4 aux murs + 4 vitrines)
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'handi-pont-rachis',
    inventoryNo: 'HANDI-A01-2027',
    wing: 'ephemere',
    exhibitionType: 'ephemere',
    ephemeralSeason: 'moteur',
    display: 'wall-ne',
    x: 7.0,
    y: 19.0,
    viewX: 7.2,
    viewY: 20.3,
    year: '2027',
    category: 'Expo Éphémère · Rachis & Paraplégie (Mur)',
    materials: 'Implant cortical miniature, stimulateur épidural sans fil, schéma clinique',
    title: 'Pont Digital Cerveau–Rachis Sans Fil',
    subtitle: 'Reconnecter par la pensée le cortex moteur à la moelle épinière lésée',
    story:
      "Directement issu des percées cliniques suisses (EPFL / CHUV) et déployé dans les centres de rééducation dès 2027, ce pont numérique sans fil capte l'intention naturelle de marcher au niveau du cortex et la transmet instantanément à un stimulateur placé sur le rachis lombaire, contournant la lésion médullaire.",
    origin: 'Neurochirurgiens & chercheurs en neuroprothèses (EPFL, CEA-Clinatec)',
    impact:
      'Permet à des personnes paraplégiques de retrouver une marche fluide, la montée de pentes et une récupération nerveuse partielle durable.',
    quote: '« Penser un pas, et voir la jambe répondre naturellement : la médecine a appris à jeter un pont au-dessus de la lésion. »',
    guideNote:
      "Bienvenue dans la Grande Nef Handicap ! Commençons par ce pont cerveau-rachis de 2027 : un véritable tournant pour les lésions de la moelle épinière.",
    accent: '#c084fc',
    artifactKind: 'spine',
    initiallyRestored: false,
    difficulty: 2,
    obstacles: ['LÉSION RACHIS', 'PARALYSIE', 'RUPTURE NERF', 'IMMOBILITÉ'],
    materialWords: ['CORTEX', 'MOELLE', 'ÉPIDURAL', 'SANS FIL', 'ÉLECTRODES', 'DÉCODEUR'],
    propertyWords: ['2027', 'EPFL', 'CHUV', 'MARCHE', 'CLINATEC', 'PONT DIGITAL', 'TEMPS RÉEL', 'RÉÉDUCATION', 'AUTONOMIE', 'ESPOIR'],
    eurekaWord: 'PONT RACHIS',
  },
  {
    id: 'handi-anti-tremblement',
    inventoryNo: 'HANDI-A02-2028',
    wing: 'ephemere',
    exhibitionType: 'ephemere',
    ephemeralSeason: 'moteur',
    display: 'wall-ne',
    x: 10.2,
    y: 19.0,
    viewX: 10.4,
    viewY: 20.3,
    year: '2028',
    category: 'Expo Éphémère · Parkinson & Tremblements (Mur)',
    materials: 'Bracelet à micro-gyroscopes silencieux, électrodes de contre-phase au poignet',
    title: 'Orthèse Gyroscopique Anti-Tremblements',
    subtitle: 'Annuler 85 % des tremblements de la main sans médicament lourd',
    story:
      "Pour les millions de personnes atteintes de tremblement essentiel ou de maladie de Parkinson, porter une tasse ou signer un papier est un défi quotidien. Cette orthèse légère de 2028 combine micro-volants d'inertie et impulsions nerveuses en opposition de phase pour stabiliser le poignet sans brider les mouvements volontaires.",
    origin: 'Biomécaniciens de Londres & Toulouse, associations France Parkinson',
    impact:
      'Redonne immédiatement l’autonomie pour manger, écrire, coudre ou peindre sans chirurgie cérébrale.',
    quote: '« Boire mon café à une seule main sans renverser une goutte a été la plus belle victoire de mon année. »',
    guideNote:
      "Une innovation biomécanique brillante : le bracelet distingue un tremblement involontaire d'un geste volontaire et ne filtre que le tremblement.",
    accent: '#38bdf8',
    artifactKind: 'tremor',
    initiallyRestored: false,
    difficulty: 1,
    obstacles: ['TREMBLEMENT', 'PARKINSON', 'TASSE RENVERSÉE', 'GÊNE'],
    materialWords: ['GYROSCOPES', 'CONTRE-PHASE', 'POIGNET', 'CAPTEURS', 'SILENCIEUX', 'BRACELET'],
    propertyWords: ['2028', '-85% TREMOR', 'ÉCRIRE', 'MANGER', '0 CHIRURGIE', 'VOLONTAIRE', 'LÉGER', 'STABLE', 'AUTONOMIE', 'DIGNITÉ'],
    eurekaWord: 'CONTRE-PHASE',
  },
  {
    id: 'handi-neuromain',
    inventoryNo: 'HANDI-A03-2029',
    wing: 'ephemere',
    exhibitionType: 'ephemere',
    ephemeralSeason: 'moteur',
    display: 'pedestal',
    x: 8.2,
    y: 22.8,
    viewX: 8.2,
    viewY: 24.1,
    year: '2029',
    category: 'Expo Éphémère · Prothèse Ostéointégrée (Vitrine)',
    materials: 'Ancrage titane ostéointégré, main fibre carbone à capteurs thermiques et pression',
    title: 'Prothèse Ostéointégrée Tactile « NeuroMain »',
    subtitle: 'Ancrée directement à l’os avec retour de pression et de chaleur',
    story:
      "Plutôt qu'une emboîture en plastique qui blesse et transpire, cette prothèse de 2029 se fixe sur un implant en titane fusionné à l'os (ostéointégration) et relie les capteurs des doigts aux nerfs périphériques. L'utilisateur ressent la fragilité d'un verre et la chaleur d'une poignée de main.",
    origin: 'Consortium bionique Suède – Italie – France & patients testeurs',
    impact:
      'Supprime les irritations d’emboîture, divise par trois la fatigue cognitive et soulage les douleurs du membre fantôme.',
    quote: '« Le jour où j’ai senti la chaleur de la main de ma fille à travers ma prothèse, tout a changé. »',
    guideNote:
      "Sous cette vitrine, la fusion entre orthopédie et neurosciences : ancrage osseux direct et retour de température dans les doigts.",
    accent: '#63c5ea',
    artifactKind: 'bionicHand',
    initiallyRestored: false,
    difficulty: 2,
    obstacles: ['EMBOÎTURE', 'MEMBRE FANTÔME', 'PERTE TOUCHER', 'FATIGUE'],
    materialWords: ['TITANE OS', 'CARBONE', 'NERFS', 'THERMIQUE', 'PRESSION', 'BIONIQUE'],
    propertyWords: ['2029', 'TACTILE', 'OSTÉO', 'PRÉCISION', 'DOIGTS', 'CHALEUR', 'CONFORT', 'FLUIDE', 'SENSATION', 'AUTONOMIE'],
    eurekaWord: 'OSTÉO-TACTILE',
  },
  {
    id: 'handi-patch-epilepsie',
    inventoryNo: 'HANDI-A04-2030',
    wing: 'ephemere',
    exhibitionType: 'ephemere',
    ephemeralSeason: 'moteur',
    display: 'wall-ne',
    x: 15.2,
    y: 19.0,
    viewX: 15.4,
    viewY: 20.3,
    year: '2030',
    category: 'Expo Éphémère · Handicap Invisible (Mur)',
    materials: 'Timbre rétro-auriculaire souple, puce EEG embarquée, micro-stimulateur',
    title: 'Timbre Prédictif Anti-Crises d’Épilepsie',
    subtitle: 'Détecter une crise 90 secondes avant et l’avorter en douceur',
    story:
      "Un tiers des épilepsies résistaient aux traitements classiques, imposant une peur permanente de la chute en public. Ce timbre discret collé derrière l'oreille analyse les micro-ondes cérébrales en local, détecte l'orage électrique 90 secondes avant son déclenchement et délivre une micro-impulsion stabilisatrice qui stoppe la crise.",
    origin: 'Neurologues CHU de Grenoble, Melbourne & ingénieurs micro-électronique',
    impact:
      'Réduit de 70 % les crises imprévues et redonne accès au sport, aux voyages et à la sérénité au travail.',
    quote: '« Ne plus vivre dans l’angoisse de la prochaine seconde, c’est retrouver sa liberté entière. »',
    guideNote:
      "Les handicaps invisibles représentent 80 % des situations de handicap : ce minuscule timbre derrière l'oreille change radicalement la vie des patients épileptiques.",
    accent: '#f472b6',
    artifactKind: 'epilepsy',
    initiallyRestored: false,
    difficulty: 2,
    obstacles: ['CRISE SOUDAINE', 'CHUTES', 'PHARMACO-RÉSIST', 'ANGOISSE'],
    materialWords: ['TIMBRE EEG', 'PUCE LOCALE', 'IMPULSION', 'OREILLE', 'SILICONE', 'BOUCLE CLOSE'],
    propertyWords: ['2030', '90 SECONDES', 'PRÉDICTIF', '-70% CRISES', 'INVISIBLE', 'DISCRET', 'GRENOBLE', 'SÉRÉNITÉ', 'TRAVAIL', 'SÛR'],
    eurekaWord: 'PRÉDICTION 90S',
  },
  {
    id: 'handi-exosquelette',
    inventoryNo: 'HANDI-A05-2031',
    wing: 'ephemere',
    exhibitionType: 'ephemere',
    ephemeralSeason: 'moteur',
    display: 'pedestal',
    x: 11.4,
    y: 22.8,
    viewX: 11.4,
    viewY: 24.1,
    year: '2031',
    category: 'Expo Éphémère · Myopathie & SEP (Vitrine)',
    materials: 'Textile technique respirant, câbles tendineux motorisés, batterie 1,4 kg',
    title: 'Exosquelette Souple en Textiles Motorisés',
    subtitle: 'Trois kilos sous un vêtement ordinaire pour assister marche et escaliers',
    story:
      "Finies les armatures rigides de 25 kg réservées aux hôpitaux : l'exosquelette souple de 2031 s'enfile comme un pantalon de sport. Des tendons synthétiques motorisés accompagnent la flexion des hanches et des genoux pour les personnes atteintes de myopathies, sclérose en plaques ou paraplégie incomplète.",
    origin: 'Laboratoires de robotique douce (Harvard Wyss, INSERM, Wandercraft)',
    impact:
      'Permet un usage quotidien à domicile et au travail, préservant la densité osseuse et la santé cardiovasculaire.',
    quote: '« L’exosquelette réussi est celui qu’on oublie qu’on porte en montant chez ses amis. »',
    guideNote:
      "Sous cette cloche : tout le mécanisme pèse moins de 3 kg. La robotique douce a rendu l'assistance motrice discrète et portée au quotidien.",
    accent: '#4da870',
    artifactKind: 'exo',
    initiallyRestored: false,
    difficulty: 2,
    obstacles: ['ARMURE 25KG', 'ESCALIERS', 'MYOPATHIE', 'CHUTES'],
    materialWords: ['TEXTILE', 'TENDONS', 'CÂBLES', 'CAPTEURS IMU', 'BATTERIE 1KG', 'SOUPLE'],
    propertyWords: ['2031', '3 KILOS', 'DOMICILE', 'MARCHE', 'INSERM', 'DISCRET', 'SANTÉ OS', 'ROBOTIQUE', 'QUOTIDIEN', 'LIBERTÉ'],
    eurekaWord: 'TEXTILE MOTEUR',
  },
  {
    id: 'handi-pancreas-bio',
    inventoryNo: 'HANDI-A06-2033',
    wing: 'ephemere',
    exhibitionType: 'ephemere',
    ephemeralSeason: 'moteur',
    display: 'wall-nw',
    x: 5.0,
    y: 22.8,
    viewX: 6.3,
    viewY: 22.8,
    year: '2033',
    category: 'Expo Éphémère · Maladie Chronique (Mur)',
    materials: 'Capsule nanoporeuse biocompatible, îlots bêta dérivés de cellules souches',
    title: 'Capsule Pancréatique Bio-Artificielle',
    subtitle: 'Réguler la glycémie naturellement sans injections ni immunosuppresseurs',
    story:
      "Pour le diabète de type 1 sévère (un handicap métabolique de chaque instant), cette capsule sous-cutanée validée en 2033 héberge des cellules productrices d'insuline derrière une membrane nanoporeuse : le glucose et l'insuline passent librement, mais les anticorps ne peuvent pas attaquer l'implant.",
    origin: 'Équipes bio-ingénierie de Strasbourg, Boston & associations patients',
    impact:
      'Met fin aux hypoglycémies nocturnes dangereuses et libère des millions de patients de la charge mentale glycémique 24h/24.',
    quote: '« Dormir une nuit complète sans alarme de glycémie, c’est redécouvrir le silence. »',
    guideNote:
      "Sur le mur ouest, une avancée majeure contre les maladies chroniques invalidantes : une barrière physique remplace les médicaments immunosuppresseurs lourds.",
    accent: '#e8b04b',
    artifactKind: 'pancreas',
    initiallyRestored: false,
    difficulty: 2,
    obstacles: ['PIQÛRES', 'HYPOGLYCÉMIE', 'REJET IMMUN', 'CHARGE 24H'],
    materialWords: ['NANOPORES', 'CELLULES BÊTA', 'CAPSULE', 'INSULINE', 'MEMBRANE', 'BIOCOMPAT'],
    propertyWords: ['2033', 'DIABÈTE T1', '0 REJET', 'STRASBOURG', 'NUITS CALMES', 'SOUS-CUTANÉ', 'AUTONOME', 'SANTÉ', 'CHRONIQUE', 'LIBRE'],
    eurekaWord: 'NANOPORES',
  },
  {
    id: 'handi-fauteuil-tout-terrain',
    inventoryNo: 'HANDI-A07-2034',
    wing: 'ephemere',
    exhibitionType: 'ephemere',
    ephemeralSeason: 'moteur',
    display: 'pedestal',
    x: 14.6,
    y: 22.8,
    viewX: 14.6,
    viewY: 24.1,
    year: '2034',
    category: 'Expo Éphémère · Mobilité & Nature (Vitrine)',
    materials: 'Châssis aluminium recyclé, stabilisation gyroscopique, roues omni-terrain',
    title: 'Fauteuil Omnidirectionnel Escaliers & Nature',
    subtitle: 'Gravir des marches, rouler sur le sable et converser à hauteur des yeux',
    story:
      "Conçu avec des usagers en 2034, ce fauteuil compact bascule en équilibre gyroscopique pour placer la personne à hauteur du regard, gravit les escaliers sur chenilles escamotables et adapte la pression de ses roues pour accéder aux plages, forêts et sentiers de montagne.",
    origin: 'Ingénieurs mobilité inclusive (Zurich, Nantes) & associations d’usagers',
    impact:
      'Ouvre à la fois les centres historiques non aménagés et les parcs naturels sans accompagnant obligatoire.',
    quote: '« Pouvoir rouler sur le sable jusqu’au bord de la mer par soi-même, ça n’a pas de prix. »',
    guideNote:
      "Mobilité en ville ET en pleine nature : le fauteuil passe les portes étroites, monte les marches et traverse le sable sans s'enliser.",
    accent: '#f59e0b',
    artifactKind: 'wheelchair',
    initiallyRestored: false,
    difficulty: 2,
    obstacles: ['MARCHES', 'SABLE MOU', 'SENTIERS', 'ISOLEMENT'],
    materialWords: ['GYROSCOPE', 'CHENILLES', 'ROUES OMNI', 'ALUMINIUM', 'BATTERIE', 'SUSPENSION'],
    propertyWords: ['2034', 'ESCALIERS', 'PLAGE', 'HAUTEUR YEUX', 'FORÊT', 'COMPACT', 'AUTONOME', 'NATURE', 'VILLE', 'ACCÈS'],
    eurekaWord: 'OMNI-TERRAIN',
  },
  {
    id: 'handi-hydrogel-rachis',
    inventoryNo: 'HANDI-A08-2037',
    wing: 'ephemere',
    exhibitionType: 'ephemere',
    ephemeralSeason: 'moteur',
    display: 'pedestal',
    x: 17.8,
    y: 22.8,
    viewX: 17.8,
    viewY: 24.1,
    year: '2037',
    category: 'Expo Éphémère · Régénération Rachis (Vitrine)',
    materials: 'Flacon d’hydrogel peptidique bio-guidé, modèle cellulaire de rachis',
    title: 'Hydrogel Bio-Guidé de Régénération du Rachis',
    subtitle: 'Un échafaudage injectable qui aide les axones à franchir une lésion médullaire',
    story:
      "Après un traumatisme de la moelle épinière, une cicatrice gliale empêche les nerfs de repousser. L'hydrogel peptidique validé en clinique en 2037 crée un réseau microscopique de nanotubes biodégradables qui guide la repousse des axones et rétablit la vascularisation en synergie avec la stimulation électrique.",
    origin: 'Équipes médecine régénérative (Northwestern, EPFL, Hôpitaux de Paris)',
    impact:
      'Change le pronostic des traumatismes aigus du rachis en permettant une récupération motrice et sensitive inédite.',
    quote: '« On n’oblige pas le nerf à guérir ; on lui déroule enfin la passerelle dont il avait besoin. »',
    guideNote:
      "L'une des plus grandes victoires biomédicales des années 2030 : associer chimie des peptides et rééducation pour réparer physiquement le rachis.",
    accent: '#a855f7',
    artifactKind: 'hydrogel',
    initiallyRestored: false,
    difficulty: 3,
    obstacles: ['CICATRICE', 'TRAUMATISME', 'AXONES COUPÉS', 'INFLAMMATION'],
    materialWords: ['HYDROGEL', 'PEPTIDES', 'NANOTUBES', 'AXONES', 'MOELLE', 'BIODÉGRADABLE'],
    propertyWords: ['2037', 'RACHIS', 'REPOUSSE', 'CLINIQUE', 'INJECTABLE', 'PASSERELLE', 'SENSIBILITÉ', 'SYNERGIE', 'NERFS', 'SOIN'],
    eurekaWord: 'RÉGÉNÉRATION',
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // GRANDE NEF ÉPHÉMÈRE — VOLET 2 : HABITAT, TÉTRAPLÉGIE, PSYCHIQUE & ROBOTIQUE
  // (6 pièces totalement différentes : parole, domicile, loisirs, psy, robot, cognition)
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'handi-bci-parole',
    inventoryNo: 'HANDI-B01-2030',
    wing: 'ephemere',
    exhibitionType: 'ephemere',
    ephemeralSeason: 'sensoriel',
    display: 'wall-ne',
    x: 7.5,
    y: 19.0,
    viewX: 7.7,
    viewY: 20.3,
    year: '2030',
    category: 'Expo Éphémère · SLA & Aphasie (Mur)',
    materials: 'Bandeau capteurs EEG/EMG non invasifs, synthétiseur vocal hors-ligne',
    title: 'Décodeur Vocal Non-Invasif pour SLA & Aphasie',
    subtitle: 'Restituer sa propre voix en temps réel sans chirurgie lourde',
    story:
      "Pour les personnes atteintes de SLA (maladie de Charcot) ou d'aphasie après un AVC, ce bandeau léger combine micro-signaux neuromusculaires et décodage cortical local. Calibré sur d'anciens enregistrements familiaux, il restitue le timbre et l'intonation propres à la personne en moins de 80 millisecondes.",
    origin: 'Équipes neuro-linguistique, hôpitaux universitaires & associations SLA',
    impact:
      'Redonne une conversation fluide et intime à domicile sans nécessiter d’opération intracrânienne.',
    quote: '« Entendre à nouveau sa propre voix, avec son humour et ses intonations, c’est retrouver toute sa place. »',
    guideNote:
      "Ce volet explore l'autonomie globale : parole, logement, pilotage, santé psychique et assistance robotique. Voici d'abord le décodeur vocal non invasif pour la SLA.",
    accent: '#c084fc',
    artifactKind: 'speechBci',
    initiallyRestored: false,
    difficulty: 2,
    obstacles: ['APHASIE', 'SLA / AVC', 'SILENCE FORCÉ', 'CHIRURGIE'],
    materialWords: ['BANDEAU', 'EEG / EMG', 'NON INVASIF', 'SYNTHÈSE', 'HORS-LIGNE', 'CAPTEURS'],
    propertyWords: ['2030', '80 MS', 'TIMBRE RÉEL', 'PAROLE', 'DOMICILE', 'FLUIDE', 'INTONATION', 'LIEN', 'AUTONOMIE', 'VOIX'],
    eurekaWord: 'VOIX LIBRE',
  },
  {
    id: 'handi-cuisine-adaptative',
    inventoryNo: 'HANDI-B02-2032',
    wing: 'ephemere',
    exhibitionType: 'ephemere',
    ephemeralSeason: 'sensoriel',
    display: 'pedestal',
    x: 9.0,
    y: 22.8,
    viewX: 9.0,
    viewY: 24.1,
    year: '2032',
    category: 'Expo Éphémère · Habitat Universel (Vitrine)',
    materials: 'Maquette de cuisine motorisée, vérins silencieux open-source, badge NFC',
    title: 'Cuisine & Habitat Motorisés à Hauteur Adaptative',
    subtitle: 'Des plans de travail et placards qui s’ajustent à chaque habitant',
    story:
      "Longtemps hors de prix et d'aspect hospitalier, l'habitat adaptatif en kit open-source de 2032 s'intègre dans n'importe quel appartement standard : au passage d'un badge discret, évier, plaques à induction sécurisées et placards hauts descendent silencieusement à la bonne hauteur, aussi utile en fauteuil que pour les enfants ou les aînés.",
    origin: 'Architectes du design universel, ergothérapeutes & bailleurs sociaux',
    impact:
      'Permet à des centaines de milliers de personnes handicapées et âgées de cuisiner et vivre chez elles en toute indépendance.',
    quote: '« Ce n’est pas à la personne de s’adapter à un placard trop haut, c’est au meuble de venir à elle. »',
    guideNote:
      "Le design universel dans toute sa splendeur : cette cuisine motorisée s'adapte à tous les membres d'un foyer sans ressembler à une chambre d'hôpital.",
    accent: '#e07a3d',
    artifactKind: 'kitchen',
    initiallyRestored: false,
    difficulty: 1,
    obstacles: ['PLACARDS HAUTS', 'BRÛLURES', 'HÔPITAL LOOK', 'COÛT TRAVAUX'],
    materialWords: ['VÉRINS DOUX', 'INDUCTION SÛRE', 'BADGE NFC', 'KIT OPEN', 'BOIS', 'CAPTEURS'],
    propertyWords: ['2032', 'DESIGN UNIV', 'CUISINER', 'CHEZ SOI', 'FAUTEUIL', 'AÎNÉS', 'SILENCIEUX', 'MODULAIRE', 'DIGNITÉ', 'AUTONOMIE'],
    eurekaWord: 'DESIGN UNIVERSEL',
  },
  {
    id: 'handi-pilotage-tetra',
    inventoryNo: 'HANDI-B03-2036',
    wing: 'ephemere',
    exhibitionType: 'ephemere',
    ephemeralSeason: 'sensoriel',
    display: 'pedestal',
    x: 12.8,
    y: 22.8,
    viewX: 12.8,
    viewY: 24.1,
    year: '2036',
    category: 'Expo Éphémère · Tétraplégie & Loisirs (Vitrine)',
    materials: 'Module sip-and-puff haute précision, capteur menton & interface universelle CAN',
    title: 'Commande Universelle Souffle & Micro-Gestes',
    subtitle: 'Piloter voiture électrique, voilier ou jeu vidéo malgré une tétraplégie',
    story:
      "Une norme d'interface unique adoptée en 2036 permet de brancher son propre module personnalisé (souffle modulé, micro-mouvement de l'épaule ou du menton) aussi bien sur une voiture électrique adaptée que sur un voilier, un ordinateur ou une console de jeu — sans devoir tout réapprendre ni tout racheter.",
    origin: 'Pilotes handisport, ingénieurs automobile & communautés gamers',
    impact:
      'Ouvre l’accès à la conduite autonome assistée, aux loisirs nautiques, à l’esport et aux métiers créatifs numériques.',
    quote: '« Une seule prise standard, et soudain je peux conduire ma voiture, barrer un voilier et coder. »',
    guideNote:
      "Comme USB pour l'informatique, cette norme ouverte de 2036 a enfin unifié les commandes pour les personnes tétraplégiques : un seul boîtier pour tout piloter.",
    accent: '#63c5ea',
    artifactKind: 'pilotTetra',
    initiallyRestored: false,
    difficulty: 2,
    obstacles: ['INCOMPATIBLE', 'COÛT ADAPT', 'LOISIRS CLOS', 'TÉTRAPLÉGIE'],
    materialWords: ['SOUFFLE FIN', 'CAPTEUR MENTON', 'BUS CAN', 'NORME LIBRE', 'JOYSTICK MINI', 'USB-H'],
    propertyWords: ['2036', 'VOITURE', 'VOILIER', 'HANDISPORT', 'ESPORT', 'UNIVERSEL', 'PLUG & PLAY', 'MÉTIERS', 'LIBERTÉ', 'PILOTER'],
    eurekaWord: 'INTERFACE UNIQUE',
  },
  {
    id: 'handi-nerf-vague',
    inventoryNo: 'HANDI-B04-2039',
    wing: 'ephemere',
    exhibitionType: 'ephemere',
    ephemeralSeason: 'sensoriel',
    display: 'wall-ne',
    x: 14.8,
    y: 19.0,
    viewX: 15.0,
    viewY: 20.3,
    year: '2039',
    category: 'Expo Éphémère · Handicap Psychique (Mur)',
    materials: 'Écouteur de neuro-modulation auriculaire douce, capteur variabilité cardiaque',
    title: 'Neuro-Modulateur Vagal pour PTSD & Crises Psychiques',
    subtitle: 'Apaiser les crises de stress post-traumatique et dépressions résistantes',
    story:
      "Longtemps parent pauvre de l'innovation médicale, le handicap psychique sévère (PTSD, phobies invalidantes, dépressions résistantes) bénéficie depuis 2039 de la stimulation douce non invasive du nerf vague au niveau du pavillon de l'oreille, déclenchée en boucle fermée dès que le rythme cardiaque signale une montée de panique.",
    origin: 'Psychiatres hospitaliers, neuroscientifiques & pairs-aidants',
    impact:
      'Réduit les hospitalisations d’urgence et offre une alternative douce sans effets secondaires médicamenteux lourds.',
    quote: '« Sentir la vague de panique redescendre en deux minutes sans m’assommer de cachets m’a rendu ma vie. »',
    guideNote:
      "Le handicap psychique mérite la même ingénierie de pointe que le handicap moteur : ici, le nerf vague devient un frein physiologique contre la panique.",
    accent: '#4da870',
    artifactKind: 'vagus',
    initiallyRestored: false,
    difficulty: 2,
    obstacles: ['PTSD', 'PANIQUE', 'EFFETS LOURDS', 'TABOU PSY'],
    materialWords: ['NERF VAGUE', 'OREILLE', 'HRV CŒUR', 'BOUCLE CLOSE', 'NON INVASIF', 'MICRO-IMPULS'],
    propertyWords: ['2039', 'APAISER', '2 MINUTES', 'PSYCHIQUE', 'PAIRS-AIDANTS', 'DOUX', 'SOMMEIL', 'SÉRÉNITÉ', 'SOIN', 'ÉQUILIBRE'],
    eurekaWord: 'CALME VAGAL',
  },
  {
    id: 'handi-robot-assistant',
    inventoryNo: 'HANDI-B05-2041',
    wing: 'ephemere',
    exhibitionType: 'ephemere',
    ephemeralSeason: 'sensoriel',
    display: 'pedestal',
    x: 16.6,
    y: 22.8,
    viewX: 16.6,
    viewY: 24.1,
    year: '2041',
    category: 'Expo Éphémère · Assistance Domestique (Vitrine)',
    materials: 'Robot quadrupède silencieux à bras souple, vision locale 100 % privée',
    title: 'Compagnon Robotique d’Assistance Domestique',
    subtitle: 'Ramasser un objet, ouvrir une porte, alerter en cas de chute ou rappel mémoire',
    story:
      "Conçu pour compléter (jamais remplacer) l'aide humaine la nuit ou entre deux passages, ce petit quadrupède silencieux de 2041 ramasse clés et médicaments tombés au sol, ouvre les portes lourdes, détecte une chute et accompagne avec bienveillance les personnes atteintes de troubles cognitifs ou d'Alzheimer débutant — sans jamais envoyer une image sur Internet.",
    origin: 'Laboratoires robotique sociale (LAAS-CNRS, Tokyo) & aidants familiaux',
    impact:
      'Soulage la charge des aidants familiaux et prolonge l’autonomie à domicile en toute confidentialité.',
    quote: '« Il ne remplace pas mes proches, mais il m’évite d’attendre deux heures quand mes clés tombent. »',
    guideNote:
      "Regardez le bras souple sur son dos : il ramasse un verre sans le casser et fonctionne 100 % hors-ligne pour protéger l'intimité du domicile.",
    accent: '#f59e0b',
    artifactKind: 'assistBot',
    initiallyRestored: false,
    difficulty: 3,
    obstacles: ['CLÉS AU SOL', 'CHUTE NUIT', 'SOLITUDE', 'CLOUD INTRUSIF'],
    materialWords: ['QUADRUPÈDE', 'BRAS SOUPLE', 'VISION LOCALE', 'SILENCIEUX', 'CAPTEUR CHUTE', 'HORS-LIGNE'],
    propertyWords: ['2041', 'AIDANTS', 'ALZHEIMER', 'DOMICILE', 'PRIVÉ 100%', 'LAAS-CNRS', 'PORTES', 'NUIT', 'SECOURS', 'COMPAGNON'],
    eurekaWord: 'AIDE PRIVÉE',
  },
  {
    id: 'handi-lecteur-cognitif',
    inventoryNo: 'HANDI-B06-2044',
    wing: 'ephemere',
    exhibitionType: 'ephemere',
    ephemeralSeason: 'sensoriel',
    display: 'wall-nw',
    x: 5.0,
    y: 22.8,
    viewX: 6.3,
    viewY: 22.8,
    year: '2044',
    category: 'Expo Éphémère · Neurodiversité (Mur)',
    materials: 'Standard navigateur libre FALC+, typographie adaptative & mode calme',
    title: 'Standard Web Universel Anti-Surcharge Cognitive',
    subtitle: 'Adapter en un clic tout document complexe pour dyslexie, TDAH et TSA',
    story:
      "Adopté par les administrations, écoles et navigateurs en 2044, ce standard ouvert permet de transformer instantanément n'importe quelle page touffue en version FALC (Facile à Lire et à Comprendre) : suppression du bruit visuel, typographie espacée, guidage de ligne et synthèse vocale synchronisée.",
    origin: 'Associations personnes neuroatypiques, orthophonistes & W3C',
    impact:
      'Rend formulaires publics, cours et soins médicaux compréhensibles sans anxiété par des millions de citoyens.',
    quote: '« Simplifier une interface pour les personnes neuroatypiques, c’est finalement la rendre meilleure pour tout le monde. »',
    guideNote:
      "Une belle conclusion pour ce volet : l'accessibilité cognitive a transformé le web entier en un espace plus calme et plus lisible.",
    accent: '#e8b04b',
    artifactKind: 'cognitive',
    initiallyRestored: false,
    difficulty: 2,
    obstacles: ['SURCHARGE', 'JARGON', 'CLIGNOTANTS', 'ANXIÉTÉ'],
    materialWords: ['FALC+', 'W3C LIBRE', 'TYPO ADAPT', 'AUDIO SYNC', 'MODE CALME', 'GUIDAGE'],
    propertyWords: ['2044', 'DYSLEXIE', 'TDAH', 'TSA', 'ÉCOLES', 'SERVICES', 'CLARTÉ', 'UNIVERSEL', 'LISIBLE', 'POUR TOUS'],
    eurekaWord: 'MODE CALME',
  },
];

export const GUIDED_TOURS: GuidedTourDef[] = [
  {
    id: 'ephemere',
    name: 'Visite Expo Éphémère : Avancées Handicap',
    duration: '8 étapes · Grande Nef Sud',
    description:
      'Rachis, Parkinson, prothèse ostéointégrée, timbre anti-épilepsie, exosquelette, pancréas bio-artificiel, fauteuil tout-terrain et régénération médullaire.',
    exhibitIds: [
      'handi-pont-rachis',
      'handi-anti-tremblement',
      'handi-neuromain',
      'handi-patch-epilepsie',
      'handi-exosquelette',
      'handi-pancreas-bio',
      'handi-fauteuil-tout-terrain',
      'handi-hydrogel-rachis',
    ],
    requiredSeason: 'moteur',
  },
  {
    id: 'essentiel',
    name: 'Parcours Essentiel (2026–2046)',
    duration: '5 étapes · Tous publics',
    description: 'Les grandes étapes réalistes de 2026 à 2046 à travers les 5 salles du musée.',
    exhibitIds: [
      'droit-reparer-2026',
      'aerogoutte',
      'micro-forets',
      'handi-pont-rachis',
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
];

export const PROPS: PropDef[] = [
  // Hall reception & signage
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
  // Grand Ephemeral Pavilion (Handicap) plants, benches, pillars & signage
  { kind: 'plant', x: 5.6, y: 19.6 },
  { kind: 'plant', x: 19.8, y: 19.6 },
  { kind: 'plant', x: 5.6, y: 25.6 },
  { kind: 'plant', x: 19.8, y: 25.6 },
  { kind: 'signBoard', x: 11.0, y: 20.6, label: 'HANDI' },
  { kind: 'signBoard', x: 14.6, y: 20.6, label: 'EXPO' },
  { kind: 'bench', x: 9.8, y: 25.4 },
  { kind: 'bench', x: 16.0, y: 25.4 },
];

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

export function isWalkable(wx: number, wy: number, season: EphemeralSeasonId = 'moteur'): boolean {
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
