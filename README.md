# Projet 1 — Recherche de chemin

Projet du cours DevMobil (HEIG-VD). Un terrain de cavernes est généré par un automate cellulaire, puis un personnage rejoint la case choisie au clic ou au toucher en contournant les murs. Le chemin est calculé par un parcours en largeur (BFS) et le trajet est animé avec des tweens et `lerp`.

## Lancement

Le projet utilise des modules ES : il doit être servi par un serveur local (par exemple Live Server dans VS Code, ou `npx serve .`), puis ouvert sur `index.html`.

## Fonctionnalités

- Terrain généré par automate cellulaire (règle B678/S345678, `randomize(0.55)`, 8 générations), fixe pendant l'animation.
- Choix de la destination au pointeur ; les clics hors de la grille, sur un mur ou pendant un trajet sont ignorés.
- Recherche de chemin par BFS depuis la destination, avec voisinage de Moore. Les diagonales ne coupent pas les coins des murs et les déplacements ne traversent pas les bords.
- Destination inaccessible signalée par une croix rouge ; le personnage reste en place.
- Trajet animé case par case : une tween de 0 à 1 par segment, `start.clone().lerp(end, progress)`, durée = distance / vitesse.

## Personnalisations

- **Thème donjon** (par défaut) : aventurier animé, dalles, murs en pierre, torches et éclairage dynamique. Le bouton « Changer de thème » revient au rendu de base.
- **Niveaux** : chaque niveau place une sortie toujours atteignable depuis le départ. L'atteindre déclenche un fondu au noir et génère un nouveau niveau.
- **Nouveau terrain** : régénère le niveau courant.
- **Affichage du flot** : une flèche par case indique la prochaine case vers la destination.

## Architecture

| Fichier | Rôle |
|---|---|
| `config.js` | Réglages : taille des cases, vitesse, règle de l'automate, couleurs, obscurité |
| `main.js` | Point d'entrée : crée l'application, branche les boutons, le pointeur et MainLoop |
| `lib/math.js` | `moduloEuclidian`, pour le tore plat de l'automate |
| `utils/cells.js` | `isSameCell(a, b)` |
| **Génération** | |
| `Automaton` | Automate life-like : règles B/S dans deux `Set`, voisinage de Moore en tore plat, `randomize`, `toggleCell`, `nextGeneration`, `draw(ctx)` |
| `TerrainGenerator` | Génère un terrain valide (au moins une case libre) et un niveau complet (départ + sortie atteignable) |
| `LevelManager` | Niveau courant (terrain, départ, sortie, numéro) et fondu entre deux niveaux |
| **Recherche de chemin** | |
| `AutomatonWithPathfinding` (hérite d'`Automaton`) | Cases praticables, voisins accessibles, BFS vers une `flowMap` privée, `getNextCell`, `getReachableCells` |
| **Animation** | |
| `PathFollower` | Lit la case suivante dans la `flowMap`, anime le segment avec une tween et `lerp`, enchaîne dans `onComplete`, signale l'arrivée par `onArrive` |
| `Circle` | Position (`Vector2D`), rayon, couleur, opacité et vélocité ; `draw`, `update(dt)`, `compareRadius`, `moveTo` |
| `Adventurer` (hérite de `Circle`) | Redéfinit `moveTo` (orientation, pas de marche) et `draw(ctx)` (sprite) |
| **Dessin** | |
| `ClassicTheme` | Rendu de base : crée un `Circle`, dessine la grille de l'automate, la sortie et la destination |
| `DungeonTheme` (hérite de `ClassicTheme`) | Crée un `Adventurer` et redéfinit le dessin du terrain, de l'éclairage et de la sortie |
| `DungeonTileset` | Dessine le terrain une seule fois dans un canvas hors écran et place les torches |
| `Torch`, `Lighting` | Torches qui vacillent ; obscurité percée par les sources de lumière |
| `FlowRenderer`, `Hud` | Flèches du flot ; numéro de niveau et fondu |
| `GridLayout` | Conversions `{ row, col }` ↔ position en pixels (centre de la case) |
| **Interactions** | |
| `PointerInput` | `pointerdown` → coordonnées du canvas, en tenant compte du redimensionnement CSS |
| `Destination` | Case choisie et indication atteignable / inaccessible |
| `PathfindingApp` | Relie les modules ; méthodes publiques : `handlePointer`, `regenerate`, `nextTheme`, `toggleFlow`, `update`, `draw` |

`Vector2D.js` et `Tweens.js` sont les classes fournies par le cours.

## Choix de conception

- **Séparation des responsabilités** : génération (`TerrainGenerator`, `LevelManager`), recherche de chemin (`AutomatonWithPathfinding`), animation (`PathFollower`), dessin (thèmes et renderers) et interactions (`PointerInput`) sont dans des modules distincts. `PathfindingApp` les relie sans contenir leur logique.
- **Encapsulation** : les états sont en champs privés et exposés par des getters. Les cellules renvoyées (`cell`, `startCell`, `getNextCell`…) sont des copies : la grille et la `flowMap` ne se modifient que par les méthodes de leur classe.
- **Héritage et polymorphisme** : `AutomatonWithPathfinding` réutilise la grille et le dessin d'`Automaton`. `Adventurer` redéfinit `draw(ctx)` avec la même signature que `Circle` : l'application appelle `hero.draw(ctx)` sans connaître le type du personnage.
- **Méthode fabrique** : chaque thème crée son personnage avec `createHero`. Changer de thème recrée le personnage sur la même case.
- **Callbacks** : `PathFollower` ne connaît pas les niveaux, il signale son arrivée avec `onArrive(cell)`. `LevelManager` ne connaît pas le personnage, il appelle `onLevelReady()` quand le nouveau niveau est prêt.
- **Cache du terrain** : le terrain du thème donjon ne change pas pendant un niveau ; il est dessiné une seule fois puis recopié à chaque frame.

## Déroulement d'un clic

1. `PointerInput` convertit le clic en coordonnées du canvas et appelle `app.handlePointer(x, y)`.
2. Le clic est ignoré pendant un trajet ou un fondu, hors de la grille ou sur un mur.
3. `stage.flowFieldTo(row, col)` calcule le flot par BFS depuis la destination.
4. Si le personnage est déjà sur la case, rien ne se passe. Si l'entrée de sa case dans la `flowMap` vaut `false`, la destination est inaccessible.
5. Sinon, `PathFollower` anime chaque segment jusqu'à la destination, avec une seule tween de déplacement active.
6. À l'arrivée sur la sortie, `LevelManager` lance le fondu et génère le niveau suivant.
