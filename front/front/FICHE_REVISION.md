# Fiche de révision — front CineForAll

Pour l'oral : comprendre le code et savoir le modifier en direct.
Astuce : dans VS Code, **Cmd+P** ouvre un fichier par son nom et **Cmd+F** cherche dans le fichier. Toutes les recettes ci-dessous disent quoi chercher.

---

## 1. L'architecture en 30 secondes

```
front/
├── index.html, films.html, film.html, …  ← 11 pages presque vides
├── css/style.css                          ← toute la mise en forme
├── js/data.js                             ← les données (films, acteurs, cinémas)
├── js/app.js                              ← tout le JavaScript
└── IMG/                                   ← logo.jpeg, hero.mp4, hero-poster.jpeg
```

**Phrase à savoir dire :**
« Chaque page HTML ne contient qu'un `<main>` vide et un attribut `data-page`. Au chargement, `app.js` lit `data-page`, ajoute le header et le footer communs (fonction `chrome()`), puis appelle la fonction de la page (`P.films`, `P.film`…). Cette fonction remplit le `<main>` avec les données de `data.js`. Il n'y a pas de back : la réservation et le compte sont simulés dans le navigateur avec `localStorage` et `sessionStorage`. »

**Pourquoi ce choix ?**
- Pas de copier-coller du header sur 11 pages : on le change à un seul endroit.
- Le jour où Laravel arrive, `data.js` est remplacé par les contrôleurs et la BDD, et les pages deviennent des vues Blade.

---

## 1 bis. Où trouver quoi

| Je cherche… | Fichier | Cherche (Cmd+F) |
|---|---|---|
| **Le fichier de la vidéo du hero** | `front/IMG/hero.mp4` | — |
| **La balise `<video>` du hero** | `js/app.js` | `hero.mp4` ou `heroVideo` |
| La taille et le voile sombre de la vidéo | `css/style.css` | `6. HERO` |
| Le grand titre « Ce soir, Lyon… » | `js/app.js` | `Ce soir, Lyon` |
| **Toutes les couleurs** | `css/style.css`, tout en haut | `:root` |
| La couleur des sièges | `css/style.css` | `COULEURS DES SIÈGES` |
| Le logo | `front/IMG/logo.jpeg`, affiché par `chrome()` dans `js/app.js` | `brand-logo` |
| Le header, le menu et le footer | `js/app.js` | `function chrome` |
| Les films, acteurs et cinémas | `js/data.js` | `const FILMS`, `const CINEMAS` |
| Les prix | `js/app.js` | `const TARIFS` |
| Les horaires de séance | `js/app.js` | `const SLOTS` |
| L'animation du logo au lancement | `js/app.js` et `css/style.css` | `function intro` et `5. INTRO` |
| La carte | `js/app.js` | `function makeMap` |
| Le contenu d'une page | `js/app.js` | `P.accueil`, `P.films`, `P.film`, `P.cinemas`, `P.places`… |

### Les couleurs (toutes dans `:root` de `css/style.css`)

| Variable | Couleur | Où on la voit |
|---|---|---|
| `--ink` | `#0C0B0B` noir chaud | Fond de toutes les pages |
| `--surface` | `#151313` | Fond des cartes : séances, récap, cartes de l'accueil |
| `--surface-2` | `#1E1B1B` | Cartes au survol, boutons d'horaires |
| `--fg` | `#F4EFEA` blanc cassé | Texte principal, titres |
| `--fg-2` | `#B9B1AA` gris clair | Sous-titres, durée sous les affiches, menu inactif |
| `--fg-3` | `#8A817B` gris | Textes très discrets : lettres des rangs, placeholder |
| `--brand` | `#991917` rouge du logo | Boutons principaux, horaire mis en avant, repères de la carte |
| `--brand-hi` | `#C7302C` rouge clair | Survol des boutons, contour du clavier, nom « CineForAll » |
| `--brand-press` | `#7E1412` rouge foncé | Bouton pendant qu'on appuie |
| `--gold` | `#D9B26F` doré | Places choisies, notes, « Prochaine séance » |
| `--line` / `--line-2` | blanc transparent | Traits de séparation et bordures |

---

## 2. Le parcours d'un clic (à savoir raconter)

1. **Accueil** : clic sur une affiche → `document.addEventListener('click', …)` voit `data-teaser` → `teaser(film)` ouvre la modale YouTube.
2. **Fiche film** (`film.html?id=1283515`) : `qs.get('id')` lit l'id dans l'URL, puis `filmById()` retrouve le film dans `FILMS`.
3. **Séances** : `seances(film, cinéma, jour)` fabrique les horaires. Un clic sur un horaire va vers `places.html?f=…&c=…&d=…&t=…`.
4. **Places** : chaque siège est un `<button>`. Un clic appelle `toggle()` puis `update()`, qui recalcule le total. Tout est enregistré dans `sessionStorage` sous la clé `cfa_resa`.
5. **Récap** : vérification du formulaire, puis le billet est ajouté dans `localStorage` (`cfa_billets`) → page `billet.html?id=CFA-12345`.
6. **Compte** : il relit `cfa_billets` pour afficher la liste.

---

## 3. Questions probables et réponses

| Question | Réponse |
|---|---|
| Où sont les données ? | Dans `js/data.js` : 3 constantes, `FILMS`, `PEOPLE` et `CINEMAS`. Elles remplacent la BDD pour l'instant. |
| Comment la page sait quel film afficher ? | Par l'URL : `film.html?id=…`. `URLSearchParams` (variable `qs`) lit le paramètre. |
| C'est quoi `localStorage` / `sessionStorage` ? | Un stockage dans le navigateur, sous forme de texte. `localStorage` reste après fermeture, `sessionStorage` est effacé quand on ferme l'onglet. On transforme les objets en texte avec `JSON.stringify`, et l'inverse avec `JSON.parse`. |
| Pourquoi la fonction `esc()` ? | Pour éviter la faille XSS : si un texte contient `<script>`, il serait exécuté. `esc()` remplace `< > & " '` par leur code HTML. |
| Les séances changent à chaque rechargement ? | Non. On utilise un générateur pseudo-aléatoire avec une graine fixe (`hash` + `rng`) : même entrée, même résultat. |
| C'est quoi `${…}` avec des accents graves ? | Un *template literal* : une chaîne de texte où `${ }` insère une valeur JavaScript. C'est comme ça qu'on fabrique le HTML. |
| `.map().join('')` ? | `map` transforme chaque élément d'un tableau (ici un film devient le HTML de son affiche), `join('')` colle tous les morceaux en un seul texte. |
| `?.` et `??` ? | `a?.b` : si `a` n'existe pas, on obtient `undefined` au lieu d'une erreur. `a ?? b` : prend `b` si `a` est `null` ou `undefined`. |
| Comment est fait le responsive ? | Avec des `@media (max-width: 767px)` dans le CSS pour le téléphone (1023px pour la tablette), et `clamp()` pour les tailles de texte. |
| Pourquoi des variables CSS ? | Chaque couleur est définie une seule fois dans `:root`. Changer `--brand` change le rouge partout. |
| Accessibilité ? | Contraste fort, contours visibles au clavier (`:focus-visible`), `aria-label` sur les boutons à icône, lien « Aller au contenu », plan de salle utilisable aux flèches du clavier, animations coupées si `prefers-reduced-motion`. |
| Comment marche l'intro ? | Le logo est découpé en 132 `div`. Chacune affiche un bout de l'image avec `background-position`. Elles partent de points aléatoires et reviennent en place avec `element.animate()`. Ensuite le logo grossit ×16 en s'effaçant. Le fond blanc est retiré par un filtre SVG `feColorMatrix`. Elle se joue une fois par onglet (flag `cfa_intro` dans `sessionStorage`). |
| Comment marche la carte ? | Avec la librairie Leaflet et les tuiles OpenStreetMap (gratuites, sans clé API, contrairement à Google Maps). Le CSS inverse les couleurs pour la passer en sombre. Il y a un repère par cinéma, placé grâce à ses coordonnées `lat` et `lng`. |
| Comment est calculée la distance ? | Avec la formule de Haversine (fonction `dist`) : distance à vol d'oiseau depuis Bellecour, ou depuis ta position si tu acceptes la géolocalisation. |

---

## 4. Modifications qu'on peut te demander (recettes)

### Changer la couleur principale
`css/style.css` → cherche `--brand:` dans `:root` → remplace `#991917`. Change aussi `--brand-hi`, la version plus claire.

### Changer un prix ou ajouter un tarif
`js/app.js` → cherche `const TARIFS` → modifie `price`, ou ajoute une ligne :
```js
{ id: 'etudiant', label: 'Étudiant', price: 8 },
```
⚠️ Si tu ajoutes un tarif, ajoute aussi sa clé dans les deux `qty: { plein: 0, jeune: 0, enfant: 0 }` de `P.places`. Cherche `enfant: 0` et `for (const k of ['plein', 'jeune', 'enfant'])`.

### Ajouter un horaire de séance possible
`js/app.js` → cherche `const SLOTS` → ajoute `'23:00'`.

### Ajouter un cinéma
`js/data.js` → dans `CINEMAS`, copie un bloc `{ … }` et change `id` (sans espace ni accent), `name`, `addr`, `lat`, `lng`, `kind`, `rooms` et `photo`. Il apparaît automatiquement dans la liste, sur la carte, dans la recherche et dans les séances.

### Ajouter un lien dans le menu
`js/app.js` → cherche `const NAV` → ajoute `['tarifs', 'tarifs.html', 'Tarifs', 'ticket']`. Le 4e élément est le nom d'une icône de l'objet `I`.

### Changer le texte du hero
`js/app.js` → cherche `Ce soir, Lyon` dans `P.accueil`.

### Changer la vidéo du hero
Remplace `IMG/hero.mp4`, ou change `src="IMG/hero.mp4"` dans `P.accueil`.

### Changer la taille de la salle
`js/app.js` → cherche `const ROWS = 'ABCDEFGHIJ'` → enlève des lettres pour avoir moins de rangs, ou change `COLS = 16`. Les allées sont après les places 4 et 12 : cherche `n === 4 || n === 12`.

### Changer le nombre maximum de places
`js/app.js` → cherche `>= 8` dans `toggle` et le texte `8 places maximum` (il apparaît 2 fois).

### Intro plus rapide, plus lente ou avec plus de morceaux
`js/app.js`, fonction `intro()` :
- `const COLS = 12, ROWS = 11` → plus de morceaux = plus de petits carrés.
- `duration: 1150` → durée du vol de chaque morceau, en millisecondes.
- `}, 900);` → pause entre le logo assemblé et le zoom final.
- `scale(16)` → force du zoom final.

### Rejouer l'intro
Ouvre `index.html?intro`. Ou ferme l'onglet et rouvre le site, puisqu'elle se joue une fois par onglet.

### Ajouter une page
1. Copie `films.html` en `tarifs.html` et mets `data-page="tarifs"`.
2. Dans `app.js`, ajoute une fonction de page :
```js
P.tarifs = (main) => {
  main.innerHTML = `<div class="wrap" style="padding-top:calc(var(--header) + 48px)">
    <h1 class="h1">Tarifs</h1>
    ${TARIFS.map((t) => `<p>${t.label} : ${euro(t.price)}</p>`).join('')}
  </div>`;
};
```

### Changer le nombre de films de la recherche par défaut
`P.recherche` → `FILMS.slice(0, 6)` : remplace 6.

### Désactiver l'apparition au scroll
`css/style.css` → `.reveal { opacity: 0; … }` → mets `opacity: 1; transform: none;`.

---

## 5. Vocabulaire à placer
- **DOM** : la page vue comme un arbre d'éléments que le JS peut lire et modifier.
- **Événement** / **écouteur** : `addEventListener('click', fonction)`.
- **Délégation d'événement** : un seul écouteur sur `document` au lieu d'un par affiche.
- **Template literal** : `` `texte ${valeur}` ``.
- **Fonction fléchée** : `(a) => a * 2`.
- **Promise** : résultat qui arrive plus tard (chargement de Leaflet, `.then()`).
- **Responsive** / **media query** / **mobile first**.
- **Accessibilité** : ARIA, focus, contraste, `prefers-reduced-motion`.
- **Lazy loading** : `loading="lazy"`, les images ne se chargent qu'à l'approche.
- **Debounce** : attendre 150 ms après la dernière frappe avant de lancer la recherche.
