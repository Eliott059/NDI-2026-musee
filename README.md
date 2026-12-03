# Chrono-Musée 2046 — La Mémoire Brisée

Projet réalisé pour **La Nuit de l'Info 2026 (20e édition)** combinant le **sujet national** et le **défi Casse-site**.

## Concept

Projetés en **2046** par une obscure IA, vous revenez en **2026** pour bâtir le **Musée des Réussites de l'Humanité (2006–2046)** en **2D isométrique rétro pixel-art** directement dans le navigateur. Mais vos souvenirs du futur commencent déjà à s'effacer…

- **Musée 2D isométrique rétro 16-bit (HTML5 Canvas)** : 4 ailes thématiques (*Hall d'Honneur 2006–2026*, *Galerie Lépine & Inventions*, *Salon Planète & Collectifs*, *Rotonde du Futur 2046*), 6 tableaux accrochés aux murs et 4 vitrines centrales, mini-carte, déplacement clavier (ZQSD / flèches) + clic sur le sol.
- **Double mécanique Défi Casse-site** :
  1. **Casse-Souvenir** : Chaque œuvre effacée est verrouillée par des briques de code HTML/CSS corrompu. Cassez-les à la balle (avec combos et power-ups web `CTRL+V` multi-balle, `width:200%`, `!important` perforante, `z-index:9999` bouclier) pour révéler l'œuvre cachée derrière et la restaurer dans le musée.
  2. **Mode CASSE-SITE TOTAL** : Un bouton dans la barre du haut scanne les **vrais éléments DOM de l'interface** (`getBoundingClientRect()`) et les transforme en briques destructibles en direct. Un clic sur **Réparer le site (Ctrl+Z)** reconstruit toute la page.
- **Visite guidée & Accessibilité** : Guide pixel-art **Linus Torvalds** avec fil d'Ariane doré, catalogue accessible des 10 œuvres, mode **Contraste+**, et **audioguide vocal** natif (Web Speech API).

## Lancer le projet en local

```bash
npm install
npm run dev
```

Puis ouvrez `http://localhost:5173`.

## Build de production (hébergement statique)

```bash
npm run build
```

Le dossier `dist/` est 100 % autonome (zéro backend requis) et peut être déployé directement sur **GitHub Pages**, **Vercel** ou **Netlify**.
