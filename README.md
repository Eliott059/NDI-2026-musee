# Chrono-Musée 2046 — Les Réussites de l'Humanité (2026–2046)

Projet réalisé pour **La Nuit de l'Info 2026** combinant le **sujet national** (Musée des Réussites de l'Humanité) et le **défi Casse-site**.

## Concept

Projetés en **2046** par une obscure IA, vous revenez en **2026** pour bâtir un **musée 2D isométrique rétro 16-bit** documentant de manière réaliste les avancées scientifiques, écologiques et citoyennes entre **2026 et 2046**.

- **5 salles thématiques réalistes** :
  - **Hall d'Accueil — An Zéro 2026** (Exposition permanente)
  - **Galerie des Collections Insolites (2027–2033)** (Concours Lépine, biomimétisme & sérendipité)
  - **Salon Transition & Collectifs (2028–2037)** (Villes-éponges, cargos véliques, dessalement passif, rail léger)
  - **Rotonde Sciences & Horizon 2046 (2038–2046)** (Batteries sodium-lignine, archivage ADN/silice, prothèses open-source, Babelia)
  - **Grande Nef Éphémère — Avancées Handicap (Sud)** : **14 pièces distinctes couvrant tous les types de handicaps (2027–2044)** réparties en **2 volets interchangeables en direct** :
    - *Volet 1 (8 pièces — Rachis, Neurologie, Mobilité & Maladies Chroniques)* : Pont digital cerveau-rachis, Orthèse gyroscopique anti-tremblements (Parkinson), Prothèse ostéointégrée tactile NeuroMain, Timbre prédictif anti-crises d'épilepsie, Exosquelette souple en textiles motorisés, Capsule pancréatique bio-artificielle (diabète T1), Fauteuil omnidirectionnel escaliers & plage, Hydrogel bio-guidé de régénération du rachis.
    - *Volet 2 (6 pièces — Habitat, Tétraplégie, Handicap Psychique, Robotique & Cognition)* : Décodeur vocal non-invasif SLA/aphasie, Cuisine & habitat motorisés adaptatifs, Commande universelle souffle & micro-gestes (tétraplégie), Neuro-modulateur vagal PTSD & crises psychiques, Compagnon robotique d'assistance domestique (aide quotidienne & Alzheimer), Standard web anti-surcharge cognitive FALC+.
- **4 Visites Guidées thématiques avec Linus Torvalds** : parcours étape par étape avec fil d'Ariane doré, commentaires de guide, cartels d'inventaire (`INV-2030-I02`, matériaux & supports) et synthèse audio.
- **Double mécanique Défi Casse-site** :
  1. **Casse-Souvenir** : casse-briques généré à partir des **propriétés réelles de chaque œuvre** (matériaux, chiffres clés, lieux, obstacles résolus et brique déclic « Eurêka ») pour reconstituer progressivement la fiche et débloquer son cartel complet.
  2. **Mode CASSE-SITE TOTAL** : pulvérise les vrais éléments DOM de l'interface en direct, avec réparation en un clic (`Ctrl+Z`).
- **Sauvegarde de progression par cookie** : les œuvres restaurées, le cycle d'exposition éphémère actif et le mode Contraste+ sont persistés dans le cookie `chrono_musee_progress` (réinitialisable depuis le Catalogue).
- **Déploiement continu** : workflow GitHub Pages inclus dans `.github/workflows/deploy.yml` (publié automatiquement à chaque push sur `main`).

## Lancer en local

```bash
npm install
npm run dev
```

## Build de production

```bash
npm run build
```
