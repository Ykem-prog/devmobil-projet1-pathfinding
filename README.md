# Projet 1 — Recherche de chemin

Lancer avec un serveur local (modules ES) : Live Server dans VS Code, ou `npx serve .`, puis ouvrir `index.html`.

## Avant le rendu

- `js/class/Vector2D.js` et `js/class/Tweens.js` sont les fichiers **officiels** de la page du projet (chabloz.eu/devmobil/projet1.html). Attention : `new Vector2D({ x, y })` prend un objet.
- `Circle` et `Automaton` suivent les énoncés du TP1 et du TP automates. Si ta version diffère (noms, ordre des paramètres), garde la tienne et adapte les appels.

## Architecture

| Fichier | Rôle |
|---|---|
| `config.js` | Tous les réglages (taille des cases, vitesse, règle, couleurs, obscurité) |
| `main.js` | Point d'entrée : crée l'app, branche les boutons, le pointeur et MainLoop |
| `utils/cells.js` | `isSameCell(a, b)` |
| `lib/math.js` | `moduloEuclidian` (tore plat de l'automate) |
| **Génération** | |
| `Automaton` | TP automates : constructeur (largeur, hauteur, taille, couleurs, `Set` birth/survival), `randomize`, `toggleCell`, `nextGeneration` (cellules à basculer stockées puis appliquées), `draw(ctx)` avec marge d'1 px |
| `TerrainGenerator` | `generate` : randomize(0.55) + 8 générations, recommence sans case libre. `generateLevel` : ajoute un départ et une sortie atteignable |
| `LevelManager` | Niveau courant (terrain, départ, sortie, numéro) et fondu entre les niveaux |
| **Recherche de chemin** | |
| `AutomatonWithPathfinding` (hérite d'`Automaton`) | Cases praticables, voisins sans couper les coins, BFS → `flowMap` privée, `getNextCell`, `getReachableCells` |
| **Animation** | |
| `PathFollower` | Lit la case suivante, tween 0→1 + `lerp`, enchaîne dans `onComplete`, prévient par `onArrive` |
| `Circle` | TP1 + TP Interpolation : options `{ position, radius, color, opacity, velocity }` avec vérification `isVector2D`, `draw` (avec `globalAlpha`), `update(dt)` (non appelée), `compareRadius` + `moveTo` pour le trajet |
| `Adventurer` (hérite de `Circle`) | Redéfinit `moveTo` (orientation, pas de marche) et `draw(ctx)` (sprite) |
| **Dessin** | |
| `ClassicTheme` | Rendu du TP : crée un `Circle`, dessine la grille, la sortie et la destination |
| `DungeonTheme` (hérite de `ClassicTheme`) | Crée un `Adventurer`, redéfinit le dessin du terrain, de l'éclairage et de la sortie |
| `DungeonTileset` | Dessine le terrain une seule fois dans un canvas hors écran (cache), place les torches |
| `Torch`, `Lighting` | Torches qui vacillent ; obscurité percée par les lumières |
| `FlowRenderer`, `Hud` | Flèches du flot ; numéro de niveau + fondu |
| `GridLayout` | Conversions `{row, col}` ↔ pixels (centre de la case) |
| **Interactions** | |
| `PointerInput` | `pointerdown` → coordonnées canvas (corrige le redimensionnement CSS) |
| `Destination` | Données seulement : case choisie + atteignable ou non |
| `PathfindingApp` | Chef d'orchestre. Seules méthodes publiques : `handlePointer`, `regenerate`, `nextTheme`, `toggleFlow`, `update`, `draw` |

### Choix de conception

- **Encapsulation** : tous les états sont en champs privés (`#`). On lit par des getters ; `cell`, `startCell`, `getNextCell`… renvoient des **copies**, donc on ne peut pas modifier la grille ou la `flowMap` de l'extérieur. Pour changer une case, il faut passer par `setCell`.
- **Héritage avec la même signature** : `Adventurer.draw(ctx)` et `Circle.draw(ctx)` s'appellent pareil. L'app fait `hero.draw(ctx)` sans savoir lequel elle a (polymorphisme, substitution respectée). La taille du sprite est donnée au constructeur ; l'état « en marche » est déduit du dernier `moveTo`.
- **Méthode fabrique** : `theme.createHero(...)` — chaque thème crée son personnage. Changer de thème recrée le personnage sur la même case.
- **Le thème dessine toute la scène** (terrain, sortie, destination) : `Destination` ne contient que des données.
- **Callbacks** : `PathFollower` ne connaît pas les niveaux, il appelle `onArrive(cell)`. `LevelManager` ne connaît pas le personnage, il appelle `onLevelReady()`.

## Déroulement d'un clic

1. `PointerInput` convertit le clic → `app.handlePointer(x, y)`.
2. Ignoré si occupé (trajet ou fondu), hors grille ou sur un mur (`isWalkable`).
3. `stage.flowFieldTo(row, col)` : BFS **depuis la destination**.
4. Déjà sur place → rien. Sinon `getNextCell(case du héros) === false` → inaccessible (croix rouge).
5. Sinon `follower.start()` : segment par segment, `durée = distance / vitesse` (diagonale ≈ 1,41× plus longue), une seule tween de déplacement active.
6. À l'arrivée, `onArrive` → si c'est la sortie, `LevelManager.goToNext` : fondu au noir, nouveau niveau, retour à la lumière.

## Points à savoir expliquer

- **BFS depuis la destination** : un seul calcul donne le chemin depuis *toutes* les cases.
- **`push` / `shift`** : file FIFO → exploration par couches → nombre de pas minimal (pas la distance géométrique minimale).
- **Coins** : une diagonale exige que les deux cases orthogonales soient libres (`#canMove`).
- **`start.clone().lerp(end, t)`** : `lerp` modifie l'objet ; on clone pour garder `start` fixe pendant toute la tween.
- **Tore vs bords** : l'automate compte les voisins en tore avec `moduloEuclidian` (génération), le pathfinding ne traverse pas les bords (`isInside`).
- **Pourquoi stocker les cellules à basculer ?** Si on modifiait la matrice pendant le parcours, les voisins des cellules suivantes seraient comptés sur un mélange de l'ancienne et de la nouvelle génération.
- **`update` du cercle jamais appelée** : seules les tweens doivent déplacer le cercle, sinon il subirait deux mouvements.
- **Sortie toujours atteignable** : `getReachableCells(départ)` lance le BFS depuis le départ ; toute case dont l'entrée n'est pas `false` y est reliée.
- **Cache du terrain** : le terrain est fixe, on le dessine une fois puis `drawImage` à chaque frame (et le hasard des dalles ne « clignote » pas).
- **Éclairage** : canvas hors écran rempli de noir, chaque lumière y efface un disque dégradé (`destination-out`), puis lueur chaude (`lighter`).

## Personnalisations

- **Thème donjon** (par défaut) et bouton **Changer de thème** pour revenir au rendu du TP.
- **Niveaux** : escalier de sortie (porte dorée en classique), fondu, compteur.
- Bouton **Nouveau terrain** · Bouton **Afficher / masquer le flot**.

## Modifications faciles à faire à l'oral

- Obscurité, vitesse, taille des cases, règle, probabilité, générations → `config.js`.
- Interdire les diagonales → retourner `false` si `isDiagonal` dans `#canMove`.
- Durée du fondu → `LevelManager.FADE_DURATION`.
- Easing du déplacement → `ease` dans `PathFollower` : `linear`, `quad`, `cubic`, `circ`, `back`, `bounce`, `elastic` et leurs variantes `…Out` / `…InOut` (ex. `quadInOut`). Avec un easing non linéaire, la vitesse n'est plus constante sur chaque case.
- Sortie plus ou moins loin → le `/ 3` dans `generateLevel`.
