# Aframe

**A-Frame** est une couche déclarative (du HTML) bâtie au-dessus de **three.js** (un moteur 3D pour le navigateur), lui-même appuyé sur **WebGL** (le dessin par la carte graphique) et **WebXR** (le dialogue avec le casque).

Votre HTML (&lt;a-scene&gt;, &lt;a-entity&gt;, attributs)
│
A-Frame gère les entités, les composants, les événements, le mode VR
│
three.js objets 3D, matériaux, lumières, caméra
│
WebGL / WebXR rendu sur écran ou dans le casque, suivi de la tête

# 1. Le projet Vite + A-Frame

## 1.1 Initialisation du projet

Ouvrez le terminal de VS Code dans le dossier où vous rangerez votre projet :

```bash
npm create vite@latest td-burton -- --template vanilla
cd td-burton
npm install
npm install aframe
```

```bash
## Arborescence du projet Final
td-burton/
├── .github/workflows/deploy.yml
├── public/                  (modèles et sons : ajoutés plus tard dans le TD)
│   ├── models/modele.glb
│   └── sounds/son.mp3
├── src/
│   ├── main.js
│   └── style.css
├── index.html
├── package.json
├── vite.config.js
└── .gitignore
```

## 1.2 Nettoyer le modèle de départ

Le modèle de Vite contient une démonstration à effacer :

- supprimez les images de démonstration de `public/` (`vite.svg`, `javascript.svg`, `icons.svg`, selon la version) ;
- supprimez `src/counter.js` et `src/assets/` (images de démonstration) ;
- videz `src/style.css` et remplacez par :

```css
html,
body {
  margin: 0;
  height: 100%;
  background: #0c0d10;
}
```

- remplacez `src/main.js` par le code suivant :

```js
// src/main.js
import AFRAME from "aframe";
import "./style.css";

const THREE = AFRAME.THREE; // à utiliser dans vos composants
```

- remplacez `index.html` par le code suivant :

```html
<!doctype html>
<html lang="fr">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Le couloir des casiers</title>
    <script type="module" src="/src/main.js"></script>
  </head>
  <body>
    <a-scene>
      <a-box position="0 1.6 -3" color="#999"></a-box>
    </a-scene>
  </body>
</html>
```

## 1.3 Lancer le serveur

```bash
npm run dev
```

## 1.4 Git

Créer un **dépôt GitHub** pour votre projet sur votre GitHub. Dans le terminal de VS Code, tapez les commandes suivantes (remplacez `<USERNAME>` et `<REPO_NAME>` par vos identifiants) :

```bash
git init
git add .
git commit -m "Projet Vite + A-Frame 1.8.0"
git branch -M main
git remote add origin https://github.com/<USERNAME>/<REPO_NAME>.git
git push -u origin main
```

Vérifier que le fichier `.gitignore` est bien configuré pour ignorer les dossiers suivants :

```
node_modules
dist
```

## 1.5 GitHub Pages

Créez `vite.config.js` à la racine de votre projet avec le contenu suivant :

```js
import { defineConfig } from "vite";

// base : préfixe des chemins du site. Sur GitHub Pages, le site est publié sous
// https://identifiant.github.io/nom-du-depot/ : base doit donc valoir "/nom-du-depot/"
// (avec les deux « / »). Une valeur incorrecte donne une page blanche en production.
export default defineConfig({
  base: "/<REPO_NAME>/" // remplacez <REPO_NAME> par le nom exact de votre dépôt
});
```

Créez `.github/workflows/deploy.yml` :

```yaml
name: Deploy
on:
  push:
    branches: [main] # se déclenche à chaque push sur main
permissions:
  contents: read # lire le code
  pages: write # publier sur Pages
  id-token: write # authentification du déploiement
concurrency:
  group: pages
  cancel-in-progress: true # un nouveau déploiement annule l’ancien
jobs:
  deploy:
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - uses: actions/checkout@v4 # récupère le dépôt
      - uses: actions/setup-node@v4 # installe Node
        with:
          node-version: 22 # Vite récent exige Node ≥ 20.19 ou ≥ 22.12
      - run: npm ci # installe les dépendances exactes
      - run: npm run build # fabrique le dossier dist/
      - uses: actions/configure-pages@v5
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist # ce dossier sera publié
      - id: deployment
        uses: actions/deploy-pages@v4
```

> **Sur GitHub** : Settings → Pages → Build and deployment → Source : GitHub Actions.

Poussez (git push). Dans l’onglet Actions, le workflow tourne une minute environ ; l’adresse du site apparaît à la fin. Testez le site en production : https://<USERNAME>.github.io/<REPO_NAME>/

---

# 2. A-Frame - Base

**A-Frame** est un framework **WebXR** open-source sur-couche de **Three.js**. Il permet de créer des mondes 3D/VR directement en HTML grâce à une architecture **ECS** (Entity-Component-System).

## 2.1 Architecture ECS et primitives

Dans **A-Frame**, tout objet dans l'espace est une **Entité** (`<a-entity>` ou une **primitive** comme `<a-box>`). Une entité seule est une coquille vide : on lui ajoute des **Composants** sous forme **d'attributs HTML** pour lui donner une forme, une matière, une lumière ou un comportement.

**ECS** signifie _Entity, Component, System_.

| Élément       | Définition                                                             | Exemple                                                  |
| ------------- | ---------------------------------------------------------------------- | -------------------------------------------------------- |
| **Entity**    | un objet vide dans la scène, identifié par rien d’autre que sa place   | `<a-entity>`                                             |
| **Component** | un morceau de comportement ou d’apparence qu’on branche sur une entité | `position`, `geometry`, `material`, `light`, `animation` |
| **System**    | la logique commune à tous les composants d’un même type                | le système qui gère l’audio ou le rendu                  |

Une primitive est une entité avec des composants **déjà choisis** :

```html
<!-- Forme courte : la primitive -->
<a-box position="0 1 -4" width="2" color="#c33"></a-box>

<!-- Forme équivalente : entité + composants -->
<a-entity
  position="0 1 -4"
  geometry="primitive: box; width: 2"
  material="color: #c33"
></a-entity>
```

Que vous utilisiez la forme courte (`<a-box>`) ou la forme longue (`<a-entity>`), vous pouvez mélanger les deux et ajouter des composants supplémentaires comme `material="shader: flat; color: …"` sur une primitive.

## 2.2 Le repère 3D

```
         y (haut)
         │
         │
         ●───── x (droite)
        ╱
       ╱
      z (vers vous)
```

- **x** : droite (+) / gauche (−).
- **y** : haut (+) / bas (−). Le sol est à `y = 0`.
- **z** : vers le visiteur (+) / vers l’horizon (−). « Devant soi » correspond donc à un `z` négatif.
- **Unité** : le mètre. Un couloir de 4 m se déclare avec des valeurs autour de 4.
- **Rotations** : en degrés, autour des axes x, y, z. Une valeur positive tourne dans le sens **anti-horaire** quand on regarde l’origine depuis l’extrémité positive de l’axe (règle de la main droite : pouce dans le sens de l’axe, les doigts indiquent le sens de rotation).
- **Hauteur des yeux** : `y = 1.6`, soit la taille moyenne d’un adulte. Un objet à hauteur de regard se place à environ 1,6.

> **Pourquoi l’échelle humaine compte.** En RV, le cerveau sait mesurer. Un couloir à 2 m de large paraît oppressant, un plafond à 8 m paraît une cathédrale. Une erreur d’échelle donne une sensation de malaise ou de « jouet ».

## 2.3 Les primitives

| Primitive      | Propriétés principales                  | À savoir                                                                       |
| -------------- | --------------------------------------- | ------------------------------------------------------------------------------ |
| `<a-box>`      | `width` (x), `height` (y), `depth` (z)  | centrée sur sa position                                                        |
| `<a-plane>`    | `width`, `height`                       | une seule face visible, orientée vers +z : un sol demande `rotation="-90 0 0"` |
| `<a-cylinder>` | `radius`, `height`                      | centré en hauteur ; axe vertical par défaut                                    |
| `<a-cone>`     | `radius-bottom`, `radius-top`, `height` | pointe vers le haut ; `rotation="180 0 0"` pour pointer vers le bas            |
| `<a-sphere>`   | `radius`                                | utilisée plus tard                                                             |

**Règle de placement.** La position est celle du **centre** de l’objet. Pour poser un pilier de 3,2 m de haut sur le sol, il faut `y = 1.6` (la moitié de la hauteur).

## 2.4 L’Inspecteur visuel 3D

Appuyez sur **Ctrl + Alt + I** dans la page. L’Inspecteur s’ouvre (il se charge depuis Internet : il faut une connexion).

| Zone   | Contenu                                                                                      |
| ------ | -------------------------------------------------------------------------------------------- |
| Gauche | l’**arbre de la scène** : toutes les entités                                                 |
| Centre | la vue 3D, avec une caméra d’inspection libre (clic droit pour tourner, molette pour zoomer) |
| Droite | les **composants** de l’entité sélectionnée, modifiables en direct                           |

Gestes utiles :

- cliquez une entité (dans l’arbre ou dans la vue) pour la sélectionner ;
- raccourcis de manipulation : **W** déplace, **E** fait tourner, **R** change l’échelle, **F** centre la vue sur la sélection ;
- le panneau d’aide de l’Inspecteur liste les autres raccourcis ;
- un bouton de copie dans le panneau de droite place le **HTML de l’entité** dans le presse-papiers.

> **Piège.** L’Inspecteur modifie la page **en mémoire**. Au rechargement, tout disparaît. Prenez l’habitude : _régler dans l’Inspecteur, copier les valeurs, les coller dans le code._

**Expérience.** Sélectionnez la boîte, appuyez sur W, déplacez-la avec les flèches colorées, puis comparez la valeur de `position` à droite avec votre HTML. Les trois nombres sont dans l’ordre x, y, z.

### Exercice 1 : la Scène de base

Remplacez le contenu de `<body>` dans `index.html` par :

```html
<a-scene>
  <!-- Sol : 40 m × 40 m, tourné de -90° autour de x pour que sa face visible regarde vers le haut -->
  <a-plane
    position="0 0 -4"
    width="40"
    height="40"
    rotation="-90 0 0"
    color="#62003A"
  ></a-plane>

  <!-- Cube de 1 m de côté posé sur le sol (y = 0.5, la moitié de sa hauteur) -->
  <a-box position="0 0.5 -4" color="#62003A"></a-box>
</a-scene>
```

`<a-scene>` est la **racine de la scène 3D**. Tout ce qui se trouve à l’intérieur est rendu par A-Frame.

`<a-box>` est une primitive qui crée un cube de 1 m de côté (valeurs par défaut). Son centre est à `y = 0.5` : il est donc posé sur le sol. Il se trouve à 4 mètres devant le visiteur (z négatif) et sa couleur est un violet foncé.

`<a-plane>` crée le sol. Un plan est vertical par défaut : une **rotation** de -90° autour de l’axe x est nécessaire pour que sa face visible soit orientée vers le haut. Évitez d’utiliser `scale` pour l’agrandir : préférez `width` et `height`.

> [!NOTE]
> Par défaut, A-Frame crée 3 entités :
>
> - 2 entités `<a-light>` : une lumière ambiante et une lumière directionnelle ;
> - 1 entité `<a-camera>`, placée à 1,6 mètre du sol (hauteur des yeux).

## 2.5 L’atmosphère Burton : le fond et le brouillard

**Objectif.** Donner à la scène son ambiance en réglant le **fond** et le **brouillard** à partir des couleurs définies.

| Réglage      | Rôle                                                                             | Où l’écrire             |
| ------------ | -------------------------------------------------------------------------------- | ----------------------- |
| `background` | couleur de fond de la scène (le « ciel », ce qu’on voit où il n’y a aucun objet) | attribut de `<a-scene>` |
| `fog`        | fait fondre les objets lointains dans une couleur                                | attribut de `<a-scene>` |

```html
<a-scene
  background="color: #A61730"
  fog="type: exponential; color: #A61730; density: 0.2"
></a-scene>
```

### Comment fonctionne le brouillard

Dans **A-Frame** (et Three.js), le composant fog permet de masquer l'horizon et de donner de la profondeur à la scène en fondant progressivement les objets dans une couleur donnée selon leur distance par rapport à la caméra.
Le brouillard est un **effet gratuit** : il ne coûte presque rien au processeur graphique.

Il existe deux types de brouillard : linear (linéaire) et exponential (exponentiel).

La différence entre linear (linéaire) et exponential (exponentiel) réside dans la courbe mathématique qui calcule l'opacité du brouillard en fonction de la distance :

- **Brouillard linéaire** (`type: linear`) : il commence à la distance `near` et devient total à `far`.

```html
fog="type: linear; color: #16181d; near: 2; far: 14"
```

- **Brouillard exponentiel** (`type: exponential`) : un seul réglage, `density`.
  Plus density est élevé (ex: 0.1), plus le brouillard est épais près du joueur.

```html
fog="type: exponential; color: #16181d; density: 0.1"
```

### Exercice 2 : fond et brouillard

Ajouter une couleur de fond et un brouillard à votre scène, testez les deux types et comparez les effets. N'oubliez pas de régler les couleur du brouillard et de la scène pour qu’elle corresponde à l’ambiance recherchée.
Ajoutez plusieurs cubes sur le sol pour mieux visualiser l’effet du brouillard sur la profondeur de la scène.

# 3. Les entités lumière
