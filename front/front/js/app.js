/* =====================================================================
   CineForAll — js/app.js  (tout le JavaScript du site)
   =====================================================================
   C'est un site "front" uniquement : il n'y a PAS de serveur ni de BDD.
     - Les films / acteurs / cinémas viennent de js/data.js (3 constantes :
       FILMS, PEOPLE, CINEMAS). Plus tard, Laravel les fournira depuis MySQL.
     - Le compte et les billets sont "simulés" : on les range dans le
       navigateur avec localStorage (reste après fermeture) et
       sessionStorage (effacé quand on ferme l'onglet).

   COMMENT ÇA MARCHE :
     Chaque page HTML est presque vide. Elle contient juste
       <body data-page="films"> ... <main id="main"></main>
     Ce fichier lit data-page, puis appelle la fonction de la page
     correspondante (P.films, P.film, P.cinemas...) qui remplit <main>.
     Le header, le footer et la barre d'onglets mobile sont ajoutés
     par la fonction chrome() sur toutes les pages (pas de copier-coller).

   PLAN DU FICHIER (cherche ces titres avec Cmd+F) :
     1. Outils            → petites fonctions réutilisées partout
     2. Icônes            → les icônes SVG (style Lucide)
     3. Séances           → tarifs, horaires, génération des séances
     4. Gabarit commun    → header (menu) / footer / toast / apparition
     5. Composants        → affiche, horaires, jours, étapes, teaser
     6. Pages             → P.accueil, P.films, P.film, P.personne,
                            P.recherche, P.cinemas, P.cinema
     7. Réservation       → P.places, P.recap, P.billet, P.compte
     8. Intro             → l'animation du logo au lancement
     9. Démarrage         → ce qui s'exécute au chargement
   ===================================================================== */

// Tout le code est dans une fonction qui s'exécute tout de suite : (() => { ... })();
// On appelle ça une IIFE. Intérêt : nos variables ne "fuient" pas dans la page
// (pas de conflit avec d'autres scripts).
(() => {
// Mode strict : le navigateur signale plus d'erreurs (ex. variable non déclarée).
'use strict';

/* =====================================================================
   1. OUTILS
   ===================================================================== */
// $('.classe')  → renvoie LE premier élément qui correspond (comme jQuery).
// $$('.classe') → renvoie TOUS les éléments, dans un vrai tableau (on peut faire .map, .forEach...).
// "el = document" = paramètre par défaut : si on ne donne pas d'élément, on cherche dans toute la page.
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
// esc() = "échapper" le texte avant de l'insérer dans du HTML.
// Remplace < > & " ' par leur code HTML. Sinon un titre contenant "<script>"
// serait exécuté (faille XSS). À utiliser sur TOUT texte venant des données.
// "s ?? ''" : si s vaut null ou undefined, on prend une chaîne vide.
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// qs = les paramètres de l'URL. Ex. film.html?id=1283515 → qs.get('id') vaut "1283515".
// C'est comme ça qu'une page sait QUEL film / cinéma afficher.
const qs = new URLSearchParams(location.search);
// true si l'utilisateur a activé "Réduire les animations" dans son système.
// On s'en sert pour couper les animations (règle d'accessibilité).
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Construit l'URL d'une image TMDB. p = nom du fichier, w = taille (w185, w342, w500, w1280).
// Ex. IMG('abc.jpg', 'w342') → https://image.tmdb.org/t/p/w342/abc.jpg
// Si p est déjà une adresse complète (film ajouté par l'admin), on la garde telle quelle.
const IMG = (p, w = 'w500') => !p ? '' : /^https?:/.test(p) ? p : `https://image.tmdb.org/t/p/${w}/${p}`;
// 10.5 → "10,50 €"  (toFixed(2) = 2 décimales, puis on remplace le point par une virgule)
const euro = (n) => n.toFixed(2).replace('.', ',') + ' €';
// 117 minutes → "1h57"  (padStart ajoute un 0 devant si besoin : 5 → "05")
const hm = (min) => `${Math.floor(min / 60)}h${String(min % 60).padStart(2, '0')}`;
// hash() transforme un texte en un grand nombre, toujours le même pour le même texte.
// rng(seed) crée un générateur de nombres "aléatoires" entre 0 et 1, mais REPRODUCTIBLE :
// avec la même graine, on obtient toujours la même suite de nombres.
// → Les séances et les places prises sont donc les mêmes à chaque rechargement,
//   sans BDD. (Math.random() donnerait des résultats différents à chaque fois.)
const hash = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const rng = (seed) => () => ((seed = Math.imul(seed ^ (seed >>> 15), 1 | seed) + 0x6D2B79F5 >>> 0) / 4294967296);
// store = petite surcouche pour ranger des objets dans le navigateur.
//   store.set('cle', objet)  → JSON.stringify transforme l'objet en texte puis on l'enregistre
//   store.get('cle', defaut) → on relit le texte et JSON.parse le retransforme en objet
// 3e paramètre : localStorage (permanent) par défaut, ou sessionStorage (le temps de l'onglet).
// Le try/catch évite de planter si le stockage est bloqué (navigation privée).
const store = {
  get: (k, d, s = localStorage) => { try { return JSON.parse(s.getItem(k)) ?? d; } catch { return d; } },
  set: (k, v, s = localStorage) => { try { s.setItem(k, JSON.stringify(v)); } catch {} },
};
// Retrouver un élément par son identifiant.
// .find() parcourt le tableau et renvoie le premier élément pour lequel la condition est vraie.
// String(...) des deux côtés car l'id de l'URL est un texte alors que dans FILMS c'est un nombre.
const filmById = (id) => FILMS.find((f) => String(f.id) === String(id));
const cineById = (id) => CINEMAS.find((c) => c.id === id);
const person = (id) => PEOPLE[id];

/* ---------- DONNÉES MODIFIABLES PAR L'ADMIN ----------
   Les films / cinémas ajoutés dans la page Admin sont gardés dans localStorage
   ('cfa_films_ajoutes', 'cfa_cines_ajoutes') et ajoutés aux listes de data.js.
   Ceux que l'admin retire sont notés dans 'cfa_films_retires' / 'cfa_cines_retires'.
   Côté Laravel, ce sera simplement des INSERT / DELETE dans les tables film et cinema. */
FILMS.push(...store.get('cfa_films_ajoutes', []));
CINEMAS.push(...store.get('cfa_cines_ajoutes', []));
const retirer = (list, key) => { const out = store.get(key, []).map(String); for (let i = list.length; i--;) if (out.includes(String(list[i].id))) list.splice(i, 1); };
retirer(FILMS, 'cfa_films_retires'); retirer(CINEMAS, 'cfa_cines_retires');

/* ---------- COMPTES (simulés dans localStorage 'cfa_comptes') ----------
   Un compte = { id, name, email, pw, role: 'user' | 'admin', status, at }.
   status : 'attente' (vient de s'inscrire) → l'admin met 'accepte' ou 'refuse'.
   Seul un compte 'accepte' peut se connecter.
   ⚠ Démo : le mot de passe est en clair. Dans le vrai back (Laravel) il sera haché
   (Hash::make) et jamais stocké lisible.
   Comptes de démo créés au premier lancement :
     admin / admin                      (administrateur)
     user@cineforall.fr  / user1234  (spectateur)
   + 2 inscriptions en attente pour tester la validation. */
const comptes = () => {
  let list = store.get('cfa_comptes', null);
  if (!list) {
    const t = Date.now();
    list = [
      { id: 1, name: 'Admin CineForAll', email: 'admin', pw: 'admin', role: 'admin', status: 'accepte', at: t },
      { id: 2, name: 'Camille Durand', email: 'user@cineforall.fr', pw: 'user1234', role: 'user', status: 'accepte', at: t },
      { id: 3, name: 'Léa Martin', email: 'lea.martin@mail.fr', pw: 'motdepasse', role: 'user', status: 'attente', at: t - 864e5 },
      { id: 4, name: 'Hugo Bernard', email: 'hugo.b@mail.fr', pw: 'motdepasse', role: 'user', status: 'attente', at: t - 3600e3 },
    ];
    store.set('cfa_comptes', list);
  }
  // Ancienne version : on remet le compte admin à admin / admin.
  const adm = list.find((c) => c.id === 1);
  if (adm && adm.email !== 'admin') { adm.email = 'admin'; adm.pw = 'admin'; store.set('cfa_comptes', list); }
  return list;
};
/* VILLES : grandes villes d'Auvergne-Rhône-Alpes avec leurs coordonnées GPS (centre-ville).
   Sert quand l'utilisateur refuse la localisation : on lui demande sa ville à l'inscription,
   et on calcule les distances aux cinémas depuis cette ville. */
const VILLES = {
  'Annecy': { lat: 45.8992, lng: 6.1294 }, 'Aurillac': { lat: 44.9264, lng: 2.4397 }, 'Bourg-en-Bresse': { lat: 46.2052, lng: 5.2255 },
  'Chambéry': { lat: 45.5646, lng: 5.9178 }, 'Clermont-Ferrand': { lat: 45.7772, lng: 3.0870 }, 'Grenoble': { lat: 45.1885, lng: 5.7245 },
  'Le Puy-en-Velay': { lat: 45.0434, lng: 3.8857 }, 'Lyon': { lat: 45.7578, lng: 4.8320 }, 'Montluçon': { lat: 46.3401, lng: 2.6035 },
  'Moulins': { lat: 46.5646, lng: 3.3326 }, 'Privas': { lat: 44.7353, lng: 4.5992 }, 'Roanne': { lat: 46.0347, lng: 4.0722 },
  'Saint-Étienne': { lat: 45.4397, lng: 4.3872 }, 'Valence': { lat: 44.9334, lng: 4.8924 }, 'Vichy': { lat: 46.1277, lng: 3.4260 },
  'Vienne': { lat: 45.5255, lng: 4.8740 }, 'Villefranche-sur-Saône': { lat: 45.9875, lng: 4.7186 }, 'Villeurbanne': { lat: 45.7719, lng: 4.8902 },
};
const STATUS = { attente: 'En attente', accepte: 'Accepté', refuse: 'Refusé' };

/* ---------- AVIS (localStorage 'cfa_avis') ----------
   Un avis = { id, f (id du film), email, name, note (1 à 5), text, at }.
   Un spectateur connecté peut laisser UN avis par film (le renvoyer le remplace).
   L'admin peut supprimer n'importe quel avis. Quelques avis d'exemple au départ. */
const avisAll = () => {
  let list = store.get('cfa_avis', null);
  if (!list) {
    const txt = ['Superbe mise en scène, je recommande.', 'Un peu long au milieu mais la fin vaut le coup.', 'Les acteurs sont excellents.', 'Bof, je m\'attendais à mieux.'];
    list = FILMS.slice(0, 5).flatMap((f, i) => [
      { id: `a${i}1`, f: f.id, email: 'user@cineforall.fr', name: 'Camille D.', note: 4 + (i % 2), text: txt[i % 4], at: Date.now() - (i + 1) * 864e5 },
      { id: `a${i}2`, f: f.id, email: 'demo@mail.fr', name: 'Nathan R.', note: 3 - (i % 2), text: txt[(i + 1) % 4], at: Date.now() - (i + 3) * 864e5 },
    ]);
    store.set('cfa_avis', list);
  }
  return list;
};
const starsTxt = (n) => `<span class="gold" aria-label="${n} sur 5">${'★'.repeat(n)}<span style="opacity:.25">${'★'.repeat(5 - n)}</span></span>`;
const dateFr = (t) => new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
// "Dakota Johnson" → "DJ" (affiché quand il n'y a pas de photo)
const initials = (n) => n.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();

/* =====================================================================
   2. ICÔNES
   Chaque icône est le contenu d'un SVG 24×24 (dessins issus de Lucide).
   svg('search', 18) renvoie le <svg> complet de l'icône "search" en 18px.
   stroke="currentColor" → l'icône prend la couleur du texte autour.
   aria-hidden="true" → les lecteurs d'écran l'ignorent (elle est décorative).
   Pour ajouter une icône : ajoute une ligne nom: '<path .../>' ici.
   ===================================================================== */
const I = {
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  film: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M7 3v18M3 7.5h4M3 12h18M3 16.5h4M17 3v18M17 7.5h4M17 16.5h4"/>',
  pin: '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  left: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>',
  back: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
  play: '<polygon points="6 3 20 12 6 21 6 3" fill="currentColor"/>',
  pause: '<rect x="14" y="4" width="4" height="16" rx="1"/><rect x="6" y="4" width="4" height="16" rx="1"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  eye: '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/>',
  cal: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  ticket: '<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2M13 17v2M13 11v2"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  star: '<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" fill="currentColor"/>',
  nav: '<polygon points="3 11 22 2 13 21 11 13 3 11"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>',
};
const svg = (n, s = 20) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;

/* =====================================================================
   3. SÉANCES ET TARIFS
   ===================================================================== */
// Les tarifs affichés partout (fiche cinéma, choix des places, récap).
// → Pour changer un prix ou ajouter un tarif, c'est ICI et nulle part ailleurs.
const TARIFS = [
  { id: 'plein', label: 'Plein tarif', price: 10.5 },
  { id: 'jeune', label: 'Moins de 26 ans', price: 7.5 },
  { id: 'enfant', label: 'Moins de 14 ans', price: 5.9 },
];
// Les horaires possibles. Chaque film en prend 2 à 4 au hasard (reproductible) par cinéma et par jour.
const SLOTS = ['10:45', '11:30', '13:40', '14:15', '16:00', '16:50', '18:10', '19:00', '19:45', '20:45', '21:30', '22:15'];
const DAYNAMES = ['Dim.', 'Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.', 'Sam.'];
const MONTHS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
// d = numéro du jour à partir d'aujourd'hui (0 = aujourd'hui, 1 = demain...).
// dayDate(d) renvoie la date (objet Date) ; dayLabel(d) renvoie le texte affiché ("Auj.", "Demain", "Ven. 6 nov.").
const dayDate = (d) => { const x = new Date(); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() + d); return x; };
const dayLabel = (d, long) => { const x = dayDate(d); if (d === 0) return long ? "Aujourd'hui" : 'Auj.'; if (d === 1 && long) return 'Demain'; return `${DAYNAMES[x.getDay()]}${long ? ` ${x.getDate()} ${MONTHS[x.getMonth()]}` : ''}`; };

// seances(film, cinéma, jour) → la liste des séances de ce film dans ce cinéma ce jour-là.
// En vrai elles viendraient de la table Séance de la BDD ; ici on les fabrique :
//   1. le cinéma passe-t-il ce film ? (70 % de chances pour un multiplexe, 40 % sinon)
//   2. on tire 2 à 4 horaires dans SLOTS
//   3. pour chaque horaire : version (VF / VOSTFR), numéro de salle, complet ou pas
//   4. on retire les séances déjà passées aujourd'hui
// Chaque séance est un objet : { t: '20:45', d: 0, v: 'VOSTFR', salle: 3, full: false }
function seances(film, cine, d) {
  const h = hash(film.id + cine.id);
  const plays = cine.kind === 'Multiplexe' ? h % 10 < 7 : h % 10 < 4;
  if (!plays) return [];
  const anim = film.genres.includes('Animation') || film.genres.includes('Familial');
  const r = rng(hash(`${film.id}${cine.id}${d}`));
  const n = 2 + Math.floor(r() * 3);
  const picks = new Set();
  while (picks.size < n) picks.add(SLOTS[Math.floor(r() * SLOTS.length)]);
  const now = new Date();
  return [...picks].sort().map((t) => {
    const [H, M] = t.split(':').map(Number);
    const past = d === 0 && (H * 60 + M) < now.getHours() * 60 + now.getMinutes();
    return {
      t, d, past,
      v: anim || cine.kind === 'Multiplexe' && r() < .5 ? 'VF' : 'VOSTFR',
      salle: 1 + (hash(film.id + t + cine.id) % cine.rooms),
      full: hash(`${film.id}${cine.id}${d}${t}`) % 9 === 0,
    };
  }).filter((s) => !s.past);
}
// Fabrique le lien vers le choix des places, avec toute la séance dans l'URL :
// places.html?f=<film>&c=<cinéma>&d=<jour>&t=<heure>&v=<version>&s=<salle>
// encodeURIComponent protège les caractères spéciaux (le ":" de l'heure).
const placesUrl = (f, c, s) => `places.html?f=${f.id}&c=${c.id}&d=${s.d}&t=${encodeURIComponent(s.t)}&v=${s.v}&s=${s.salle}`;

/* =====================================================================
   4. GABARIT COMMUN (ce qui est identique sur toutes les pages)
   ===================================================================== */
// Nom de la page en cours, lu dans <body data-page="..."> du fichier HTML.
const PAGE = document.body.dataset.page;
// Les liens du menu : [clé, fichier, texte, icône].
// Le même menu sert sur ordinateur (liens en ligne) et sur téléphone (menu déroulant
// ouvert par le bouton ☰). C'est un site web responsive, PAS une application mobile.
// → Pour ajouter un lien au menu, ajoute une ligne ici.
const NAV = [
  ['films', 'films.html', 'Films', 'film'],
  ['cinemas', 'cinemas.html', 'Cinémas', 'pin'],
  ['recherche', 'recherche.html', 'Recherche', 'search'],
  ['compte', 'compte.html', 'Compte', 'user'],
];
// Si l'utilisateur connecté est administrateur, on ajoute le lien "Admin" avant "Compte".
if (store.get('cfa_user', null)?.role === 'admin') NAV.splice(3, 0, ['admin', 'admin.html', 'Admin', 'shield']);
// Quel lien du menu doit être "allumé". Ex. sur la fiche d'un film, on allume "Films".
// Si la page n'est pas dans la liste, on prend son propre nom (|| PAGE).
const ACTIVE = { film: 'films', personne: 'films', cinema: 'cinemas', places: 'films', recap: 'films', billet: 'compte' }[PAGE] || PAGE;

// chrome() ajoute le header (avec le menu), le footer et le toast sur la page.
// insertAdjacentHTML('afterbegin', ...) = insérer du HTML au tout début de <body>,
// 'beforeend' = à la toute fin.
// Les `...${...}...` sont des "template literals" : du texte où ${ } insère une valeur JS.
// NAV.map(...).join('') : pour chaque lien du tableau on fabrique un <a>, puis on colle tout.
function chrome() {
  document.body.insertAdjacentHTML('afterbegin', `
<a class="skip" href="#main">Aller au contenu</a>
<header class="top${document.body.classList.contains('has-hero') ? '' : ' solid'}" id="top">
  <div class="wrap">
    <a class="brand" href="index.html" aria-label="CineForAll, accueil">
      <img class="brand-logo" src="IMG/logo.jpeg" alt="" width="44" height="44">
      <span class="brand-name">CineForAll</span>
    </a>
    <nav class="nav" id="mainNav" aria-label="Navigation principale">
      ${NAV.map(([k, href, lab, ic]) => `<a href="${href}"${ACTIVE === k ? ' aria-current="page"' : ''}${k === 'compte' ? ' class="pill"' : ''}>${k === 'recherche' || k === 'compte' ? svg(ic, 18) : ''}${lab}</a>`).join('')}
    </nav>
    <button type="button" class="icon-btn menu-btn" id="menuBtn" aria-label="Ouvrir le menu" aria-expanded="false" aria-controls="mainNav">${svg('menu')}</button>
  </div>
</header>`);
  document.body.insertAdjacentHTML('beforeend', `
<footer class="foot">
  <div class="wrap">
    <span class="brand-name" style="font-size:22px">CineForAll</span>
    <nav aria-label="Pied de page"><a href="compte.html">Mes billets</a><a href="cinemas.html">Cinémas</a><a href="#">Tarifs</a><a href="#">Accessibilité</a><a href="#">Mentions légales</a></nav>
    <span>Projet BTS SIO · client fictif · Données films : TMDB</span>
  </div>
</footer>
<div class="toast" role="status" aria-live="polite" id="toast"></div>`);

  // Sur les pages avec une grande image en haut (classe has-hero sur <body>), le header est
  // transparent puis devient opaque dès qu'on a scrollé de 40px.
  // { passive: true } = on promet de ne pas bloquer le scroll → plus fluide.
  const top = $('#top');
  // Téléphone : le bouton ☰ ouvre/ferme le menu (classe .open sur le header).
  $('#menuBtn').addEventListener('click', (e) => {
    const open = top.classList.toggle('open');
    e.currentTarget.setAttribute('aria-expanded', open);
    e.currentTarget.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
  });
  if (document.body.classList.contains('has-hero')) {
    const onScroll = () => top.classList.toggle('solid', scrollY > 40);
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }
}

// Petit message en bas de l'écran qui disparaît seul après 3,5 s.
// role="status" + aria-live → il est lu par les lecteurs d'écran.
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 3500);
}

// Fait apparaître en douceur les blocs qui ont la classe .reveal quand ils arrivent à l'écran.
// IntersectionObserver prévient quand un élément devient visible ; on lui ajoute alors
// la classe .in (le fondu est défini dans le CSS). unobserve = on ne le fait qu'une fois.
function reveal() {
  if (reduced || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.reveal').forEach((el) => io.observe(el));
}

/* =====================================================================
   5. COMPOSANTS
   Petites fonctions qui renvoient un morceau de HTML (sous forme de texte)
   réutilisé sur plusieurs pages. Même idée que les "components" de Blade.
   ===================================================================== */
// Juste l'image de l'affiche. loading="lazy" = l'image ne se charge que quand on s'en approche.
// width/height réservent la place → la page ne "saute" pas pendant le chargement.
const posterImg = (f, w = 'w342', eager) => `<div class="poster-img"><img src="${IMG(f.poster, w)}" alt="" loading="${eager ? 'eager' : 'lazy'}" decoding="async" width="342" height="513"></div>`;
// Une affiche cliquable complète : image + note + titre + durée/genre.
// data-teaser="id" → un clic ouvre la bande-annonce (voir plus bas "document.addEventListener('click'").
// extra = texte facultatif à la place de "durée · genre" (ex. le rôle sur la page acteur).
const posterCard = (f, extra = '') => `
<a class="poster" href="film.html?id=${f.id}" data-teaser="${f.id}" aria-label="${esc(f.title)}, voir le teaser">
  <div class="poster-img">
    <img src="${IMG(f.poster, 'w342')}" alt="" loading="lazy" decoding="async" width="342" height="513">
    ${f.rating ? `<span class="note num">${svg('star', 12)} ${f.rating.toFixed(1).replace('.', ',')}</span>` : ''}
    <span class="play">${svg('play', 18)}</span>
  </div>
  <span class="poster-t">${esc(f.title)}</span>
  <span class="poster-m">${extra || `${hm(f.dur)} · ${esc(f.genres[0] || '')}`}</span>
</a>`;
// Les boutons d'horaires. Une séance complète devient un <span> barré (pas cliquable),
// les autres des liens vers le choix des places.
// "condition ? A : B" = si condition vraie on prend A, sinon B (opérateur ternaire).
const timesHtml = (f, c, list) => `<div class="times">${list.map((s) => s.full
  ? `<span class="time full" aria-label="${s.t}, ${s.v}, complet"><b>${s.t}</b><span>Complet</span></span>`
  : `<a class="time" href="${placesUrl(f, c, s)}" aria-label="Réserver ${esc(f.title)} à ${s.t} en ${s.v}, salle ${s.salle}"><b>${s.t}</b><span>${s.v} · S${s.salle}</span></a>`).join('')}</div>`;
// Les 7 boutons de jours (Auj., Mer., Jeu.…). aria-pressed="true" marque le jour choisi.
const daysHtml = (cur) => `<div class="days" role="group" aria-label="Choisir un jour">${[0, 1, 2, 3, 4, 5, 6].map((d) => {
  const x = dayDate(d);
  return `<button type="button" class="day" data-day="${d}" aria-pressed="${d === cur}" aria-label="${dayLabel(d, true)}"><span>${d === 0 ? 'Auj.' : DAYNAMES[x.getDay()]}</span><b>${x.getDate()}</b></button>`;
}).join('')}</div>`;
// La barre d'étapes de la réservation (Séance → Places → Récap → Billet). cur = étape en cours.
const stepsHtml = (cur) => `<ol class="steps" aria-label="Étapes de la réservation">${['Séance', 'Places', 'Récap', 'Billet'].map((l, i) => {
  const n = i + 1;
  return `<li class="${n < cur ? 'done' : ''}"${n === cur ? ' aria-current="step"' : ''}><span class="n">${n < cur ? svg('check', 14) : n}</span>${l}</li>`;
}).join('')}</ol>`;
// Lien "← retour" utilisé en haut des pages.
const backLink = (href, label) => `<a href="${href}" class="muted" style="display:inline-flex;align-items:center;gap:8px;min-height:44px;font-size:15px">${svg('back', 18)} ${esc(label)}</a>`;

/* Bande-annonce dans une fenêtre par-dessus la page (une "modale").
   - On crée la div, on y met un <iframe> YouTube (youtube-nocookie = sans cookies de pub).
   - Accessibilité : role="dialog", focus mis sur le bouton fermer, Échap ferme,
     Tab reste "piégé" dans la modale, et à la fermeture on rend le focus
     à l'élément qui l'avait ouverte (variable last).
   - overflow hidden sur <html> = la page derrière ne défile plus. */
function teaser(f) {
  if (!f.trailer) { location.href = `film.html?id=${f.id}`; return; }
  const last = document.activeElement;
  const m = document.createElement('div');
  m.className = 'modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', `Bande-annonce de ${f.title}`);
  m.innerHTML = `
<button type="button" class="icon-btn modal-close" aria-label="Fermer la bande-annonce">${svg('x')}</button>
<div class="modal-box">
  <div class="modal-video"><iframe src="https://www.youtube-nocookie.com/embed/${f.trailer}?autoplay=1&rel=0&modestbranding=1&playsinline=1" title="Bande-annonce de ${esc(f.title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>
  <div class="between">
    <div class="stack" style="gap:4px"><span class="h3">${esc(f.title)}</span><span class="muted" style="font-size:15px">${hm(f.dur)} · ${f.genres.slice(0, 2).map(esc).join(', ')}</span></div>
    <div style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn ghost sm" href="film.html?id=${f.id}">Voir la fiche</a><a class="btn sm" href="film.html?id=${f.id}#seances">Réserver</a></div>
  </div>
</div>`;
  document.body.appendChild(m);
  document.documentElement.style.overflow = 'hidden';
  requestAnimationFrame(() => m.classList.add('on'));
  const close = () => {
    m.classList.remove('on'); document.documentElement.style.overflow = '';
    setTimeout(() => m.remove(), 320); removeEventListener('keydown', key); last?.focus();
  };
  const key = (e) => {
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') {
      const f = $$('button, a, iframe', m); const a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  };
  addEventListener('keydown', key);
  m.addEventListener('click', (e) => { if (e.target === m) close(); });
  $('.modal-close', m).addEventListener('click', close);
  $('.modal-close', m).focus();
}
// Un seul écouteur de clic pour TOUTE la page ("délégation d'événement").
// closest('[data-teaser]') remonte depuis l'élément cliqué jusqu'à trouver une affiche.
// Avec Cmd/Ctrl/Shift on laisse le lien normal (ouvrir dans un nouvel onglet).
// preventDefault() empêche d'aller sur la fiche : on ouvre le teaser à la place.
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-teaser]');
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault(); teaser(filmById(a.dataset.teaser));
});

/* =====================================================================
   6. PAGES
   P est un objet qui contient une fonction par page : P.accueil, P.films...
   Chaque fonction reçoit <main> et le remplit avec main.innerHTML = `...`.
   Ensuite elle branche les événements (clics, saisie...) sur ce qui vient
   d'être créé (on ne peut pas le faire avant : les éléments n'existaient pas).
   ===================================================================== */
const P = {};

// ---------- PAGE D'ACCUEIL (index.html) ----------
// 1. hero : la vidéo + le titre ; 2. rail "À l'affiche" ; 3. trois cartes raccourcis ;
// 4. rail des cinémas. [...FILMS] = copie du tableau (sort() modifie le tableau d'origine).
P.accueil = (main) => {
  const byRating = [...FILMS].sort((a, b) => b.rating - a.rating);
  const recent = [...FILMS].sort((a, b) => b.date.localeCompare(a.date));
  // Carte "Prochaine séance" : la séance la plus tôt aujourd'hui dans le cinéma le plus
  // proche de l'utilisateur (voir dist() et ORIGIN).
  // Comparer '16:50' < '20:45' marche car les heures sont au format HH:MM.
  const como = [...CINEMAS].sort((a, b) => dist(a) - dist(b))[0];
  let next = null;
  for (const f of FILMS) for (const s of seances(f, como, 0)) if (!s.full && (!next || s.t < next.s.t)) next = { f, s };
  const nearest = [...CINEMAS].sort((a, b) => dist(a) - dist(b)).slice(0, 3);
  // Nombre total de séances aujourd'hui : reduce additionne sur tous les cinémas et tous les films.
  const nToday = CINEMAS.reduce((n, c) => n + FILMS.reduce((m, f) => m + seances(f, c, 0).length, 0), 0);

  // ↓↓↓ TOUT LE HTML DE LA PAGE D'ACCUEIL EST ICI (entre les deux accents graves ` ... `) ↓↓↓
  // Les <!-- ... --> sont des commentaires HTML : ils restent dans la page mais ne s'affichent pas.
  main.innerHTML = `
<!-- ===== HERO : la VIDÉO de fond + le grand titre =====
     LA VIDÉO EST ICI → balise <video> juste en dessous.
       src="IMG/hero.mp4"           = le fichier vidéo (dans le dossier front/IMG/)
       poster="IMG/hero-poster.jpeg" = image affichée le temps que la vidéo charge
       autoplay = démarre seule | muted = sans son (obligatoire pour que autoplay marche)
       loop = tourne en boucle  | playsinline = reste dans la page sur iPhone (pas en plein écran)
       aria-hidden = ignorée par les lecteurs d'écran (elle est décorative)
     Taille / position / voile sombre de la vidéo : css/style.css, partie "6. HERO". -->
<section class="hero" aria-label="Bandes-annonces à l'affiche">
  <video id="heroVideo" autoplay muted loop playsinline preload="auto" poster="IMG/hero-poster.jpeg" aria-hidden="true">
    <source src="IMG/hero.mp4" type="video/mp4">
  </video>
  <!-- Texte par-dessus la vidéo : petite ligne dorée, grand titre, bouton rouge -->
  <div class="hero-in"><div class="wrap" id="heroText">
    <p class="kicker gold">${dayLabel(0, true)} · ${nToday} séances dans la région</p>
    <h1 class="display">Ce soir, la région<br>fait son cinéma.</h1>
    <div class="hero-row">
      <a class="btn" href="films.html">Voir les séances ${svg('arrow')}</a>
      <span class="muted" style="font-size:15px">${CINEMAS.length} cinémas · de Vaise à la Confluence</span>
    </div>
  </div></div>
</section>

<!-- ===== RAIL "À L'AFFICHE" : rangée d'affiches qui défile (une affiche = fonction posterCard plus haut) ===== -->
<section class="section" aria-labelledby="aff">
  <div class="wrap reveal">
    <div class="between">
      <div class="stack" style="gap:8px"><p class="kicker">${FILMS.length} films cette semaine</p><h2 id="aff" class="h2">À l'affiche</h2></div>
      <div style="display:flex;gap:12px;align-items:center">
        <a href="films.html" class="muted" style="font-size:15px;min-height:44px;display:inline-flex;align-items:center;margin-right:8px">Tout voir</a>
        <button type="button" class="icon-btn" data-rail="r1" data-dir="-1" aria-label="Films précédents">${svg('left')}</button>
        <button type="button" class="icon-btn" data-rail="r1" data-dir="1" aria-label="Films suivants">${svg('right')}</button>
      </div>
    </div>
    <div class="rail" id="r1">${recent.map((f) => posterCard(f)).join('')}</div>
  </div>
</section>

<!-- ===== 3 CARTES : prochaine séance / cinémas proches / mieux notés ===== -->
<section class="section" aria-label="Raccourcis"><div class="wrap g3 reveal">
  ${next ? `<a class="card" href="${placesUrl(next.f, como, next.s)}" style="display:flex;gap:24px;align-items:stretch">
    <div style="width:116px;flex:none">${posterImg(next.f)}</div>
    <div class="stack" style="justify-content:space-between;gap:16px;min-width:0">
      <div class="stack" style="gap:10px"><span class="kicker">Prochaine séance</span><span class="big-time num">${next.s.t}</span></div>
      <div class="stack"><span style="font-weight:600">${esc(next.f.title)}</span><span class="muted" style="font-size:15px">${esc(como.name)} · Salle ${next.s.salle} · ${next.s.v}</span></div>
    </div></a>` : ''}
  <div class="card stack" style="gap:8px">
    <div class="between" style="align-items:center"><span class="kicker">Cinémas proches</span>${svg('pin', 18)}</div>
    <div class="stack">${nearest.map((c) => `<a class="li" href="cinema.html?id=${c.id}"><span class="li-t" style="font-weight:500">${esc(c.name)}</span><span class="muted num" style="font-size:15px">${km(dist(c))}</span></a>`).join('')}</div>
  </div>
  <a class="card stack" href="films.html?tri=note" style="gap:18px;justify-content:space-between">
    <span class="kicker">Les mieux notés</span>
    <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">${byRating.slice(0, 3).map((f) => posterImg(f, 'w185')).join('')}</div>
    <span style="display:flex;align-items:center;gap:8px;font-weight:500">${esc(byRating[0].title)} en tête ${svg('right', 18)}</span>
  </a>
</div></section>

<!-- ===== RAIL DES CINÉMAS : photos des façades (URL dans data.js, champ photo) ===== -->
<section class="section" aria-labelledby="cin">
  <div class="wrap reveal">
    <div class="between"><div class="stack" style="gap:8px"><p class="kicker">Auvergne-Rhône-Alpes</p><h2 id="cin" class="h2">Les salles</h2></div><a href="cinemas.html" class="btn ghost sm">Voir la carte</a></div>
    <div class="rail" style="grid-auto-columns:clamp(240px,24vw,340px)">${CINEMAS.map((c) => `
      <a href="cinema.html?id=${c.id}" class="poster">
        <div class="poster-img" style="aspect-ratio:4/3"><img src="${c.photo}" alt="Façade du cinéma ${esc(c.name)}" loading="lazy" decoding="async" width="1280" height="960"></div>
        <span class="poster-t">${esc(c.name)}</span><span class="poster-m">${esc(c.area)} · ${esc(c.kind)}</span>
      </a>`).join('')}</div>
  </div>
</section>`;

  // Vidéo : légère avancée au scroll + texte qui s'efface
  // Effet au scroll : la vidéo grossit légèrement et le texte monte en s'effaçant.
  // p va de 0 (tout en haut) à 1 (après une hauteur d'écran).
  // requestAnimationFrame + "ticking" = on ne recalcule qu'une fois par image affichée (fluide).
  const v = $('#heroVideo'), txt = $('#heroText');
  if (!reduced) {
    let ticking = false;
    addEventListener('scroll', () => {
      if (ticking) return; ticking = true;
      requestAnimationFrame(() => {
        const p = Math.min(scrollY / innerHeight, 1);
        v.style.transform = `scale(${1 + p * 0.12})`;
        txt.style.transform = `translateY(${p * -60}px)`; txt.style.opacity = String(1 - p * 1.4);
        ticking = false;
      });
    }, { passive: true });
  }
  railButtons();
};

// Flèches ‹ › des rails : font défiler le rail de 80 % de sa largeur. data-rail = id du rail, data-dir = -1 ou 1.
function railButtons() {
  $$('[data-rail]').forEach((b) => b.addEventListener('click', () => {
    const r = document.getElementById(b.dataset.rail);
    r.scrollBy({ left: Number(b.dataset.dir) * r.clientWidth * 0.8, behavior: reduced ? 'auto' : 'smooth' });
  }));
}

// dist(c) = distance en km entre ORIGIN et le cinéma c (formule de Haversine : distance
// à vol d'oiseau sur une sphère, R = rayon de la Terre).
// ORIGIN = d'où on mesure les distances, dans cet ordre :
//   1. la position GPS si l'utilisateur l'a acceptée ('cfa_pos') ;
//   2. sinon la ville choisie dans son compte (VILLES, plus haut) ;
//   3. sinon Lyon, préfecture de la région.
let ORIGIN = store.get('cfa_pos', null, sessionStorage) || VILLES[store.get('cfa_user', null)?.ville] || VILLES.Lyon;
function dist(c) {
  const R = 6371, r = Math.PI / 180;
  const a = Math.sin((c.lat - ORIGIN.lat) * r / 2) ** 2 + Math.cos(ORIGIN.lat * r) * Math.cos(c.lat * r) * Math.sin((c.lng - ORIGIN.lng) * r / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}
const km = (d) => d.toFixed(1).replace('.', ',') + ' km';

// ---------- CATALOGUE (films.html) ----------
// genres : on récupère tous les genres sans doublon (new Set), triés par ordre alphabétique.
// g = genre choisi, tri = ordre choisi (lus dans l'URL pour garder le filtre au rechargement).
P.films = (main) => {
  const genres = ['Tous', ...[...new Set(FILMS.flatMap((f) => f.genres))].sort((a, b) => a.localeCompare(b, 'fr'))];
  let g = qs.get('g') || 'Tous', tri = qs.get('tri') || 'sortie';
  main.innerHTML = `
<div class="wrap stack" style="gap:32px;padding-top:calc(var(--header) + clamp(24px,4vw,56px))">
  <div class="between">
    <div class="stack" style="gap:8px"><p class="kicker">${FILMS.length} films à l'affiche dans la région</p><h1 class="h1">Films</h1></div>
    <div class="field" style="flex-direction:row;align-items:center;gap:12px">
      <label for="tri" class="muted">Trier par</label>
      <select id="tri" class="input" style="min-height:44px;width:auto;border-radius:999px;background:var(--surface)">
        <option value="sortie">Date de sortie</option><option value="note">Mieux notés</option><option value="titre">Titre (A–Z)</option><option value="duree">Plus courts</option>
      </select>
    </div>
  </div>
  <div class="chips" role="group" aria-label="Filtrer par genre">${genres.map((x) => `<button type="button" class="chip" data-g="${esc(x)}" aria-pressed="${x === g}">${esc(x)}</button>`).join('')}</div>
  <p class="sr" aria-live="polite" id="count"></p>
  <div class="grid-posters" id="grid"></div>
</div>`;
  // draw() = (re)dessine la grille selon le genre et le tri en cours.
  // filter garde les films du genre ; sort trie avec la fonction du tri choisi ;
  // history.replaceState met à jour l'URL sans recharger la page.
  $('#tri').value = tri;
  const draw = () => {
    let list = FILMS.filter((f) => g === 'Tous' || f.genres.includes(g));
    list.sort({ sortie: (a, b) => b.date.localeCompare(a.date), note: (a, b) => b.rating - a.rating, titre: (a, b) => a.title.localeCompare(b.title, 'fr'), duree: (a, b) => a.dur - b.dur }[tri]);
    $('#grid').innerHTML = list.length ? list.map((f) => posterCard(f)).join('') : '<p class="empty">Aucun film dans ce genre cette semaine.</p>';
    $('#count').textContent = `${list.length} films affichés`;
    const u = new URL(location); u.searchParams.set('g', g); u.searchParams.set('tri', tri); history.replaceState(null, '', u);
  };
  $$('.chip[data-g]').forEach((b) => b.addEventListener('click', () => {
    g = b.dataset.g; $$('.chip[data-g]').forEach((x) => x.setAttribute('aria-pressed', x === b)); draw();
  }));
  $('#tri').addEventListener('change', (e) => { tri = e.target.value; draw(); });
  draw();
};

// ---------- FICHE FILM (film.html?id=...) ----------
// || FILMS[0] : si l'id est absent ou faux, on affiche le premier film plutôt qu'une page vide.
// Bloc séances : pour chaque cinéma on calcule les séances du jour choisi, on garde ceux
// qui en ont (filter) et on les trie du plus proche au plus loin.
P.film = (main) => {
  const f = filmById(qs.get('id')) || FILMS[0];
  document.title = `${f.title} — CineForAll`;
  const d0 = Number(qs.get('d') || 0);
  const dir = f.director;
  const year = f.date.slice(0, 4);
  main.innerHTML = `
<section class="backdrop" aria-label="Bande-annonce">
  <img src="${IMG(f.backdrop, 'w1280')}" alt="" width="1280" height="533" fetchpriority="high">
  ${f.trailer ? `<button type="button" class="play-big" data-teaser="${f.id}"><span class="dot">${svg('play', 16)}</span>Voir la bande-annonce</button>` : ''}
</section>
<div class="wrap">
  <div class="film-head">
    ${posterImg(f, 'w500', true)}
    <div class="stack" style="gap:16px;padding-bottom:8px;min-width:0">
      <h1 class="h1">${esc(f.title)}</h1>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
        ${f.rating ? `<span class="rating num">${svg('star', 16)} ${f.rating.toFixed(1).replace('.', ',')}</span>` : ''}
        <span class="tag num">${year}</span><span class="tag num">${hm(f.dur)}</span>${f.genres.map((x) => `<a class="tag" href="films.html?g=${encodeURIComponent(x)}">${esc(x)}</a>`).join('')}<span class="tag">${esc(f.cert)}</span>
      </div>
    </div>
  </div>
  <div class="cols section" style="padding-top:48px">
    <div class="stack" style="gap:48px;min-width:0">
      <section class="stack" style="gap:16px" aria-labelledby="syn">
        <h2 id="syn" class="h3">Synopsis</h2>
        <p class="muted" style="max-width:68ch">${esc(f.desc)}</p>
        ${dir ? `<p style="font-size:15px"><span class="muted">Réalisé par</span> <a href="personne.html?id=${dir.id}" style="font-weight:600;text-decoration:underline;text-underline-offset:3px">${esc(dir.name)}</a></p>` : ''}
      </section>
      <section class="stack" style="gap:20px" aria-labelledby="cast">
        <h2 id="cast" class="h3">Casting</h2>
        <div class="cast">${f.cast.map((c) => `<a href="personne.html?id=${c.id}">${c.photo ? `<img src="${IMG(c.photo, 'w185')}" alt="" loading="lazy" width="120" height="120">` : `<span class="avatar-ph">${initials(c.name)}</span>`}<b>${esc(c.name)}</b><span>${esc(c.role)}</span></a>`).join('')}</div>
      </section>
      <!-- AVIS DES SPECTATEURS : rempli par drawAvis() plus bas -->
      <section class="stack" style="gap:20px" aria-labelledby="avisT" id="avis">
        <h2 id="avisT" class="h3">Avis des spectateurs</h2>
        <div id="avisBox" class="stack" style="gap:16px"></div>
      </section>
    </div>
    <aside class="card stack sticky" style="gap:20px" id="seances" aria-labelledby="sea">
      <h2 id="sea" class="h3">Séances</h2>
      ${daysHtml(d0)}
      <div id="seaList"></div>
    </aside>
  </div>
</div>`;
  const draw = (d) => {
    const blocks = CINEMAS.map((c) => ({ c, list: seances(f, c, d) })).filter((x) => x.list.length).sort((a, b) => dist(a.c) - dist(b.c));
    $('#seaList').innerHTML = blocks.length ? blocks.map(({ c, list }) => `
      <div class="seance-block">
        <div class="between" style="align-items:center"><a href="cinema.html?id=${c.id}" style="font-weight:600">${esc(c.name)}</a><span class="muted num" style="font-size:14px">${km(dist(c))}</span></div>
        ${timesHtml(f, c, list)}
      </div>`).join('') : `<p class="empty">Plus de séance ${d === 0 ? "aujourd'hui" : 'ce jour-là'}. Essaie un autre jour.</p>`;
  };
  $$('.day').forEach((b) => b.addEventListener('click', () => { $$('.day').forEach((x) => x.setAttribute('aria-pressed', x === b)); draw(Number(b.dataset.day)); }));
  draw(d0);

  // ----- Avis : liste + formulaire (seulement si connecté) -----
  const user = store.get('cfa_user', null);
  const drawAvis = () => {
    const list = avisAll().filter((a) => String(a.f) === String(f.id)).sort((a, b) => b.at - a.at);
    const moy = list.length ? list.reduce((s, a) => s + a.note, 0) / list.length : 0;
    const mine = user && list.find((a) => a.email === user.email);
    $('#avisBox').innerHTML = `
      ${list.length ? `<p class="muted"><b style="color:var(--fg);font-size:22px" class="num">${moy.toFixed(1).replace('.', ',')}</b> / 5 · ${list.length} avis</p>` : '<p class="muted">Pas encore d\'avis. Sois le premier !</p>'}
      ${list.map((a) => `<article class="card stack" style="gap:8px;padding:20px"><div class="between" style="align-items:center"><b>${esc(a.name)}</b>${starsTxt(a.note)}</div><p class="muted">${esc(a.text)}</p><span class="hint">${dateFr(a.at)}</span></article>`).join('')}
      ${user ? `
      <form class="card stack" style="gap:16px" id="avisForm" novalidate>
        <h3 class="h3" style="font-size:20px">${mine ? 'Modifier mon avis' : 'Donner mon avis'}</h3>
        <fieldset class="stars-in"><legend>Ma note <span class="req" aria-hidden="true">*</span></legend>
          ${[5, 4, 3, 2, 1].map((n) => `<input type="radio" name="note" id="n${n}" value="${n}"${mine?.note === n ? ' checked' : ''}><label for="n${n}" aria-label="${n} sur 5">★</label>`).join('')}
        </fieldset>
        <p class="err" id="e-note">Choisis une note de 1 à 5 étoiles.</p>
        <div class="field"><label for="avisTxt">Mon commentaire <span class="req" aria-hidden="true">*</span></label><textarea id="avisTxt" class="input" rows="4" maxlength="500" required>${esc(mine?.text || '')}</textarea><p class="err" id="e-avisTxt">Écris au moins 10 caractères.</p></div>
        <button class="btn sm" type="submit" style="align-self:flex-start">Publier mon avis</button>
      </form>` : `<a class="btn ghost sm" style="align-self:flex-start" href="compte.html?next=${encodeURIComponent(location.pathname.split('/').pop() + location.search)}">Se connecter pour donner un avis</a>`}`;
    $('#avisForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const note = Number($('input[name="note"]:checked')?.value || 0), text = $('#avisTxt').value.trim();
      $('#e-note').classList.toggle('on', !note);
      $('#e-avisTxt').classList.toggle('on', text.length < 10); $('#avisTxt').setAttribute('aria-invalid', String(text.length < 10));
      if (!note || text.length < 10) return;
      // On enlève mon ancien avis sur ce film puis on ajoute le nouveau.
      const all = avisAll().filter((a) => !(String(a.f) === String(f.id) && a.email === user.email));
      all.push({ id: 'a' + Date.now(), f: f.id, email: user.email, name: user.name, note, text, at: Date.now() });
      store.set('cfa_avis', all); toast('Merci, ton avis est publié.'); drawAvis();
    });
  };
  drawAvis();
};

// ---------- FICHE ACTEUR / RÉALISATEUR (personne.html?id=...) ----------
// films = les films où la personne joue OU qu'elle a réalisés.
// "f.director?.id" : le ?. évite une erreur si le film n'a pas de réalisateur.
// La bio est coupée à 520 caractères, le bouton "Lire la suite" affiche le reste.
P.personne = (main) => {
  const p = person(qs.get('id')) || Object.values(PEOPLE)[0];
  document.title = `${p.name} — CineForAll`;
  const films = FILMS.filter((f) => f.cast.some((c) => c.id === p.id) || f.director?.id === p.id);
  const role = (f) => f.director?.id === p.id ? 'Réalisation' : f.cast.find((c) => c.id === p.id)?.role;
  const bio = p.bio || `${p.name} n'a pas encore de biographie sur CineForAll.`;
  main.innerHTML = `
<div class="wrap stack" style="gap:48px;padding-top:calc(var(--header) + 24px)">
  ${films[0] ? backLink(`film.html?id=${films[0].id}`, films[0].title) : ''}
  <div class="cols rev">
    <div>${p.photo ? `<div class="poster-img" style="aspect-ratio:3/4"><img src="${IMG(p.photo, 'w500')}" alt="Portrait de ${esc(p.name)}" width="500" height="667"></div>` : `<div class="poster-img avatar-ph" style="aspect-ratio:3/4;border-radius:var(--r);font-size:64px">${initials(p.name)}</div>`}</div>
    <div class="stack" style="gap:24px">
      <p class="kicker gold">${esc(p.job)} · ${films.length} film${films.length > 1 ? 's' : ''} à l'affiche</p>
      <h1 class="display">${esc(p.name)}</h1>
      ${p.born || p.place ? `<div class="muted" style="display:flex;gap:8px 32px;flex-wrap:wrap;font-size:15px">${p.born ? `<span>Né·e le ${esc(p.born)}</span>` : ''}${p.place ? `<span>${esc(p.place)}</span>` : ''}</div>` : ''}
      <p class="muted" id="bio" style="max-width:68ch">${esc(bio.length > 520 ? bio.slice(0, 520).replace(/\s\S*$/, '') + '…' : bio)}</p>
      ${bio.length > 520 ? '<button type="button" class="btn ghost sm" id="more" aria-expanded="false" style="align-self:flex-start">Lire la suite</button>' : ''}
    </div>
  </div>
  <section class="stack" style="gap:24px" aria-labelledby="filmo">
    <h2 id="filmo" class="h2">À l'affiche en ce moment</h2>
    <div class="grid-posters">${films.map((f) => posterCard(f, esc(role(f) || ''))).join('')}</div>
  </section>
</div>`;
  $('#more')?.addEventListener('click', (e) => {
    const open = e.target.getAttribute('aria-expanded') === 'true';
    $('#bio').textContent = open ? bio.slice(0, 520).replace(/\s\S*$/, '') + '…' : bio;
    e.target.setAttribute('aria-expanded', String(!open)); e.target.textContent = open ? 'Lire la suite' : 'Réduire';
  });
};

// ---------- RECHERCHE (recherche.html?q=...) ----------
// norm() enlève les accents et met en minuscules : "comoedia" trouve "Comœdia".
// hl() entoure la partie trouvée avec <mark> (surlignée).
// run() refait la recherche ; on attend 150 ms après la dernière touche (setTimeout)
// pour ne pas recalculer à chaque lettre tapée très vite ("debounce").
P.recherche = (main) => {
  main.innerHTML = `
<div class="wrap stack" style="gap:48px;padding-top:calc(var(--header) + clamp(24px,5vw,72px))">
  <div class="stack" style="gap:24px">
    <label for="q" class="kicker">Film, acteur, réalisateur ou cinéma</label>
    <div class="search-big">${svg('search', 32)}<input id="q" type="search" autocomplete="off" placeholder="Ex. Verity, Comœdia…" value="${esc(qs.get('q') || '')}"></div>
    <div class="chips" role="tablist" aria-label="Type de résultat" id="tabs"></div>
  </div>
  <div id="res" aria-live="polite"></div>
</div>`;
  const q = $('#q'); let tab = 'tout';
  const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const hl = (s, t) => { if (!t) return esc(s); const i = norm(s).indexOf(norm(t)); return i < 0 ? esc(s) : esc(s.slice(0, i)) + '<mark>' + esc(s.slice(i, i + t.length)) + '</mark>' + esc(s.slice(i + t.length)); };
  const run = () => {
    const t = q.value.trim(); const n = norm(t);
    const films = t ? FILMS.filter((f) => norm(f.title).includes(n) || f.genres.some((g) => norm(g).includes(n))) : FILMS.slice(0, 6);
    const people = t.length > 1 ? Object.values(PEOPLE).filter((p) => norm(p.name).includes(n)).slice(0, 12) : [];
    const cines = t ? CINEMAS.filter((c) => norm(c.name + ' ' + c.area + ' ' + c.addr).includes(n)) : [];
    const counts = { tout: films.length + people.length + cines.length, films: films.length, personnes: people.length, cinemas: cines.length };
    $('#tabs').innerHTML = [['tout', 'Tout'], ['films', 'Films'], ['personnes', 'Personnes'], ['cinemas', 'Cinémas']].map(([k, l]) => `<button type="button" role="tab" class="chip" data-tab="${k}" aria-selected="${tab === k}">${l} · ${counts[k]}</button>`).join('');
    $$('#tabs .chip').forEach((b) => b.addEventListener('click', () => { tab = b.dataset.tab; run(); }));
    const show = (k) => tab === 'tout' || tab === k;
    let html = '';
    if (show('films') && films.length) html += `<section class="stack" style="gap:20px;margin-bottom:48px" aria-labelledby="rf"><h2 id="rf" class="h3">${t ? 'Films' : 'Populaires en ce moment'}</h2><div class="res-grid">${films.map((f) => {
      const c = CINEMAS.find((c) => seances(f, c, 0).some((s) => !s.full));
      const s = c && seances(f, c, 0).find((s) => !s.full);
      return `<a class="res-film" href="film.html?id=${f.id}">${posterImg(f, 'w185')}<span class="stack" style="gap:4px;min-width:0"><span class="poster-t">${hl(f.title, t)}</span><span class="poster-m" style="margin:0">${f.date.slice(0, 4)} · ${hm(f.dur)} · ${esc(f.genres.slice(0, 2).join(', '))}</span>${s ? `<span class="gold" style="font-size:13px;font-weight:600;margin-top:8px">Ce soir ${s.t} · ${esc(c.name)}</span>` : ''}</span></a>`;
    }).join('')}</div></section>`;
    if (show('personnes') && people.length) html += `<section class="stack" style="gap:16px;margin-bottom:48px" aria-labelledby="rp"><h2 id="rp" class="h3">Acteurs et réalisateurs</h2><div class="res-people">${people.map((p) => `<a class="res-person" href="personne.html?id=${p.id}">${p.photo ? `<img src="${IMG(p.photo, 'w185')}" alt="" loading="lazy" style="border-radius:999px;object-fit:cover" width="64" height="64">` : `<span class="avatar-ph">${initials(p.name)}</span>`}<span class="stack"><span style="font-weight:600">${hl(p.name, t)}</span><span class="poster-m" style="margin:0">${esc(p.job)}</span></span></a>`).join('')}</div></section>`;
    if (show('cinemas') && cines.length) html += `<section class="stack" aria-labelledby="rc"><h2 id="rc" class="h3" style="margin-bottom:8px">Cinémas</h2>${cines.map((c) => `<a class="li" href="cinema.html?id=${c.id}" style="min-height:72px"><span class="stack"><span class="li-t" style="font-weight:600">${hl(c.name, t)}</span><span class="poster-m" style="margin:0">${esc(c.addr)}, ${esc(c.area)}</span></span>${svg('right', 18)}</a>`).join('')}</section>`;
    $('#res').innerHTML = html || `<p class="empty">Aucun résultat pour « ${esc(t)} ». Vérifie l'orthographe ou cherche un genre (ex. « Horreur »).</p>`;
    const u = new URL(location); t ? u.searchParams.set('q', t) : u.searchParams.delete('q'); history.replaceState(null, '', u);
  };
  let tm; q.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(run, 150); });
  run(); q.focus();
};

// Charge la librairie de carte Leaflet seulement quand une page en a besoin
// (gain de temps sur les autres pages). Renvoie une Promise : .then() s'exécute
// une fois le script chargé.
function loadLeaflet() {
  if (window.L) return Promise.resolve();
  return new Promise((ok, ko) => {
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css'; document.head.appendChild(css);
    const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js'; s.onload = ok; s.onerror = ko; document.head.appendChild(s);
  });
}
// Crée une carte dans l'élément el avec un repère par cinéma de list.
// Tuiles = images de la carte (OpenStreetMap, gratuit). Le CSS les inverse pour un thème sombre.
// divIcon = repère en HTML (notre goutte rouge numérotée) au lieu de l'icône bleue par défaut.
// fitBounds = zoome pour que tous les repères soient visibles.
function makeMap(el, list, opts = {}) {
  const map = L.map(el, { scrollWheelZoom: false, zoomControl: true, attributionControl: true }).setView([45.762, 4.85], opts.zoom || 13);
  // Tuiles OpenStreetMap (gratuites, sans clé), passées en sombre par le CSS
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>', maxZoom: 19 }).addTo(map);
  const markers = {};
  list.forEach((c, i) => {
    const icon = L.divIcon({ className: '', html: `<div class="cf-pin" data-pin="${c.id}"><span>${opts.single ? '' : i + 1}</span></div>`, iconSize: [30, 30], iconAnchor: [15, 30], popupAnchor: [0, -28] });
    markers[c.id] = L.marker([c.lat, c.lng], { icon, title: c.name, alt: c.name }).addTo(map)
      .bindPopup(`<strong>${esc(c.name)}</strong><br>${esc(c.addr)}<br><a href="cinema.html?id=${c.id}">Voir les séances</a>`);
  });
  if (list.length > 1) map.fitBounds(L.latLngBounds(list.map((c) => [c.lat, c.lng])), { padding: [40, 40] });
  else map.setView([list[0].lat, list[0].lng], 15);
  return { map, markers };
}

// ---------- LISTE + CARTE DES CINÉMAS (cinemas.html) ----------
// draw() filtre la liste (texte tapé + type de salle) et la trie par distance.
// Survoler un cinéma de la liste allume son repère sur la carte (classe .hl) et inversement.
// Les repères des cinémas filtrés passent en transparence (setOpacity .25).
// navigator.geolocation demande la position (le navigateur affiche une autorisation).
P.cinemas = (main) => {
  let kind = 'Tous';
  main.innerHTML = `
<div class="wrap stack" style="gap:28px;padding-top:calc(var(--header) + clamp(24px,4vw,48px))">
  <div class="stack" style="gap:8px"><p class="kicker">${CINEMAS.length} cinémas · Auvergne-Rhône-Alpes</p><h1 class="h1">Cinémas</h1></div>
  <div class="split">
    <div class="stack" style="gap:16px">
      <div class="field"><label for="cq">Rechercher un cinéma ou une ville</label><input id="cq" class="input" type="search" placeholder="Ex. Grenoble, Pathé…" autocomplete="off"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
        <div class="chips" role="group" aria-label="Type de salle">${['Tous', 'Art et essai', 'Multiplexe', 'Patrimoine', 'Associatif'].map((k) => `<button type="button" class="chip" data-k="${k}" aria-pressed="${k === kind}">${k}</button>`).join('')}</div>
      </div>
      <button type="button" class="btn ghost sm" id="geo" style="align-self:flex-start">${svg('nav', 18)} Trier autour de moi</button>
      <div class="cine-list" id="list"></div>
    </div>
    <div class="map" id="map" role="region" aria-label="Carte des cinémas"></div>
  </div>
</div>`;
  let mk = {};
  const draw = () => {
    const t = $('#cq').value.trim().toLowerCase();
    const list = CINEMAS.filter((c) => (kind === 'Tous' || c.kind === kind) && (c.name + c.area + c.addr).toLowerCase().includes(t)).sort((a, b) => dist(a) - dist(b));
    $('#list').innerHTML = list.length ? list.map((c) => `
      <a class="cine-item" href="cinema.html?id=${c.id}" data-id="${c.id}">
        <img src="${c.photo}" alt="" loading="lazy" width="72" height="72">
        <span class="stack" style="flex:1;min-width:0"><span style="font-weight:600">${esc(c.name)}</span><span class="poster-m" style="margin:0">${esc(c.area)} · ${esc(c.kind)} · ${c.rooms} salle${c.rooms > 1 ? 's' : ''}</span></span>
        <span class="muted num" style="font-size:15px">${km(dist(c))}</span>
      </a>`).join('') : '<p class="empty">Aucun cinéma ne correspond.</p>';
    $$('.cine-item').forEach((el) => {
      const on = (v) => document.querySelector(`[data-pin="${el.dataset.id}"]`)?.classList.toggle('hl', v);
      el.addEventListener('mouseenter', () => on(true)); el.addEventListener('mouseleave', () => on(false));
      el.addEventListener('focus', () => on(true)); el.addEventListener('blur', () => on(false));
    });
    Object.entries(mk).forEach(([id, m]) => m.setOpacity(list.some((c) => c.id === id) ? 1 : .25));
  };
  $('#cq').addEventListener('input', draw);
  $$('.chip[data-k]').forEach((b) => b.addEventListener('click', () => { kind = b.dataset.k; $$('.chip[data-k]').forEach((x) => x.setAttribute('aria-pressed', x === b)); draw(); }));
  $('#geo').addEventListener('click', (e) => {
    if (!navigator.geolocation) return toast('La géolocalisation n’est pas disponible.');
    e.currentTarget.innerHTML = '<span class="spin" style="border-color:rgba(244,239,234,.3);border-top-color:var(--fg)"></span> Localisation…';
    navigator.geolocation.getCurrentPosition((p) => {
      ORIGIN = { lat: p.coords.latitude, lng: p.coords.longitude }; store.set('cfa_pos', ORIGIN, sessionStorage);
      $('#geo').innerHTML = `${svg('nav', 18)} Trié autour de toi`; draw();
    }, () => { $('#geo').innerHTML = `${svg('nav', 18)} Trier autour de moi`; const v = store.get('cfa_user', null)?.ville; toast(v ? `Position refusée : distances depuis ${v}.` : 'Position refusée : choisis ta ville dans ton compte.'); });
  });
  draw();
  loadLeaflet().then(() => {
    const { markers } = makeMap($('#map'), [...CINEMAS].sort((a, b) => dist(a) - dist(b)));
    mk = markers;
    Object.entries(markers).forEach(([id, m]) => m.on('mouseover', () => $(`.cine-item[data-id="${id}"]`)?.classList.add('hl')).on('mouseout', () => $(`.cine-item[data-id="${id}"]`)?.classList.remove('hl')));
    draw();
  }).catch(() => { $('#map').innerHTML = '<p class="empty" style="padding:24px">La carte n’a pas pu se charger.</p>'; });
};

// ---------- FICHE CINÉMA (cinema.html?id=...) ----------
// Photo de la façade, séances du jour par film, petite carte, tarifs et lien "Itinéraire"
// qui ouvre Google Maps avec la destination.
P.cinema = (main) => {
  const c = cineById(qs.get('id')) || CINEMAS[0];
  document.title = `${c.name} — CineForAll`;
  main.innerHTML = `
<section class="cine-hero">
  <img src="${c.photo}" alt="Façade du cinéma ${esc(c.name)}" width="1280" height="853" fetchpriority="high">
  <div class="wrap">
    <nav aria-label="Fil d'Ariane" class="muted" style="font-size:14px"><a href="cinemas.html">Cinémas</a> / ${esc(c.area)}</nav>
    <h1 class="display">${esc(c.name)}</h1>
    <div class="muted" style="display:flex;gap:8px 24px;flex-wrap:wrap;font-size:15px"><span>${esc(c.addr)}, ${esc(c.city)}</span><span>${c.rooms} salle${c.rooms > 1 ? 's' : ''}</span><span class="gold" style="font-weight:600">${esc(c.kind)}</span></div>
  </div>
</section>
<div class="wrap cols" style="padding-top:40px">
  <section class="stack" style="gap:24px;min-width:0" aria-labelledby="sea">
    <h2 id="sea" class="h2">Séances</h2>
    ${daysHtml(0)}
    <div id="films"></div>
  </section>
  <aside class="stack sticky" style="gap:16px">
    <div class="map" id="map" style="height:280px;min-height:0;position:relative;top:0;order:0" role="region" aria-label="Plan d'accès"></div>
    <div class="card stack" style="gap:4px">
      <h2 class="h3" style="margin-bottom:8px">Infos pratiques</h2>
      <div class="li"><span class="muted">Accès</span><span style="text-align:right">${esc(c.access)}</span></div>
      ${TARIFS.map((t) => `<div class="li"><span class="muted">${t.label}</span><span class="num">${euro(t.price)}</span></div>`).join('')}
      <div class="li"><span class="muted">Accessibilité</span><span>Places fauteuil dans chaque salle</span></div>
      <a class="btn ghost full" style="margin-top:16px" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${c.lat},${c.lng}">${svg('pin', 18)} Itinéraire</a>
    </div>
  </aside>
</div>`;
  const draw = (d) => {
    const rows = FILMS.map((f) => ({ f, list: seances(f, c, d) })).filter((x) => x.list.length);
    $('#films').innerHTML = rows.length ? rows.map(({ f, list }) => `
      <article class="film-row">
        <a href="film.html?id=${f.id}" aria-hidden="true" tabindex="-1">${posterImg(f, 'w185')}</a>
        <div class="stack" style="gap:14px;min-width:0;flex:1">
          <div class="stack"><h3 class="h3"><a href="film.html?id=${f.id}">${esc(f.title)}</a></h3><span class="poster-m" style="margin:0">${hm(f.dur)} · ${esc(f.genres.slice(0, 2).join(', '))}</span></div>
          ${timesHtml(f, c, list)}
        </div>
      </article>`).join('') : `<p class="empty">Plus de séance ${d === 0 ? "aujourd'hui" : 'ce jour-là'}.</p>`;
  };
  $$('.day').forEach((b) => b.addEventListener('click', () => { $$('.day').forEach((x) => x.setAttribute('aria-pressed', x === b)); draw(Number(b.dataset.day)); }));
  draw(0);
  loadLeaflet().then(() => makeMap($('#map'), [c], { single: true })).catch(() => {});
};

/* =====================================================================
   7. RÉSERVATION  (places → récap → billet) ET COMPTE
   La réservation en cours est gardée dans sessionStorage sous la clé 'cfa_resa' :
     { f: idFilm, c: idCinéma, d: jour, t: heure, v: version, s: salle,
       seats: ['F7','F8'], qty: { plein: 1, jeune: 1, enfant: 0 }, total: 18 }
   Les billets confirmés vont dans localStorage 'cfa_billets', l'utilisateur
   connecté dans localStorage 'cfa_user'.
   ===================================================================== */
// Lit la séance dans l'URL de places.html. Renvoie null si le film, le cinéma ou l'heure est invalide.
function resaFromUrl() {
  const r = { f: qs.get('f'), c: qs.get('c'), d: Number(qs.get('d') || 0), t: qs.get('t'), v: qs.get('v'), s: Number(qs.get('s') || 1) };
  if (!filmById(r.f) || !cineById(r.c) || !r.t) return null;
  return r;
}
// Petit bloc affiche + titre + cinéma + horaire, en haut des récapitulatifs.
function resaHead(r) {
  const f = filmById(r.f), c = cineById(r.c);
  return `<div style="display:flex;gap:16px">
    <div class="recap-poster"><img src="${IMG(f.poster, 'w185')}" alt="" width="76" height="114"></div>
    <div class="stack" style="gap:2px;min-width:0"><span style="font-weight:600;font-size:19px;line-height:1.25">${esc(f.title)}</span><span class="poster-m" style="margin:0">${esc(c.name)} · Salle ${r.s}</span><span class="poster-m num" style="margin:0">${dayLabel(r.d, true)} · ${r.t} · ${r.v}</span></div>
  </div>`;
}
// Salle de 10 rangs (A à J) × 16 places. Places prises = tirage reproductible
// (plus de places prises vers le fond : 0.18 + i * 0.025). isPmr = places fauteuil roulant.
// → Pour changer la taille de la salle : modifie ROWS et COLS.
const ROWS = 'ABCDEFGHIJ'.split(''), COLS = 16;
const takenSeats = (r) => { const g = rng(hash(`${r.f}${r.c}${r.d}${r.t}`)); const s = new Set(); ROWS.forEach((R, i) => { for (let n = 1; n <= COLS; n++) if (g() < 0.18 + i * 0.025) s.add(R + n); }); return s; };
const isPmr = (k) => ['J1', 'J2', 'J15', 'J16'].includes(k);

// ---------- CHOIX DES PLACES (places.html) ----------
// Chaque place est un <button> : aria-pressed="true" = sélectionnée, disabled = prise.
// "same" : si on revient sur la même séance, on retrouve les places déjà choisies.
P.places = (main) => {
  const r = resaFromUrl() || store.get('cfa_resa', null, sessionStorage);
  if (!r) { main.innerHTML = `<div class="wrap" style="padding-top:calc(var(--header) + 48px)"><p class="empty">Aucune séance choisie. <a href="films.html" style="text-decoration:underline">Choisir un film</a></p></div>`; return; }
  const prev = store.get('cfa_resa', null, sessionStorage);
  const same = prev && prev.f === r.f && prev.c === r.c && prev.t === r.t && prev.d === r.d;
  r.seats = same ? prev.seats : []; r.qty = same ? prev.qty : { plein: 0, jeune: 0, enfant: 0 };
  const taken = takenSeats(r), f = filmById(r.f);
  main.innerHTML = `
<div class="wrap stack" style="gap:28px;padding-top:calc(var(--header) + 24px)">
  <div class="between" style="align-items:center">${backLink(`film.html?id=${f.id}#seances`, 'Changer de séance')}${stepsHtml(2)}</div>
  <h1 class="h2">Choisis tes places</h1>
  <div class="cols">
    <div class="card room" role="group" aria-labelledby="roomLbl">
      <span class="sr" id="roomLbl">Plan de la salle ${r.s}. Flèches pour se déplacer, Entrée ou Espace pour choisir.</span>
      <div class="screen">Écran</div>
      <div class="seats" id="seats">${ROWS.map((R) => `<div class="seat-row"><span class="rl" aria-hidden="true">${R}</span>${Array.from({ length: COLS }, (_, i) => {
        const n = i + 1, k = R + n, t = taken.has(k);
        return `<button type="button" class="seat${isPmr(k) ? ' pmr' : ''}" data-k="${k}" tabindex="-1" aria-label="Rang ${R}, place ${n}${isPmr(k) ? ', fauteuil roulant' : ''}${t ? ', prise' : ''}"${t ? ' disabled' : ` aria-pressed="${r.seats.includes(k)}"`}></button>${n === 4 || n === 12 ? '<span class="aisle"></span>' : ''}`;
      }).join('')}<span class="rl" aria-hidden="true">${R}</span></div>`).join('')}</div>
      <div class="legend"><span><i style="background:#3D3636"></i>Libre</span><span><i style="background:var(--gold)"></i>Ta place</span><span><i style="background:repeating-linear-gradient(135deg,#5A1110 0 3px,#3A0B0A 3px 6px)"></i>Prise</span><span><i style="background:#2F4A5A"></i>Fauteuil</span></div>
    </div>
    <aside class="card stack sticky" style="gap:16px" aria-label="Récapitulatif">
      ${resaHead(r)}
      <div class="li"><span>Places</span><span class="gold num" id="seatList" style="font-weight:600">Aucune</span></div>
      <div id="qty"></div>
      <div class="li"><span style="font-weight:600">Total</span><span class="num" id="total" style="font-size:26px;font-weight:700">0,00 €</span></div>
      <p class="warn" id="warn" hidden>${svg('info', 18)}<span></span></p>
      <a class="btn full" id="next" href="recap.html" aria-disabled="true">Continuer</a>
      <p class="hint">8 places maximum par réservation.</p>
    </aside>
  </div>
</div>`;

  // Navigation au clavier ("roving tabindex") : une seule place a tabindex=0 (cur),
  // Tab entre donc dans la salle une fois, puis les flèches déplacent le focus.
  const seats = $$('.seat:not([disabled])');
  let cur = seats.find((s) => s.getAttribute('aria-pressed') === 'true') || seats[Math.floor(seats.length / 2)];
  cur.tabIndex = 0;
  // update() recalcule tout après chaque changement : liste des places, tarifs, total, bouton.
  // Règle des tarifs : chaque place est en plein tarif par défaut ; les boutons + / −
  // basculent une place du plein tarif vers un tarif réduit (et inversement).
  // Le nombre de places et le nombre de tarifs restent donc toujours égaux.
  const update = () => {
    const n = r.seats.length;
    // Ajuste les tarifs au nombre de places : par défaut tout en plein tarif
    let sum = r.qty.plein + r.qty.jeune + r.qty.enfant;
    while (sum < n) { r.qty.plein++; sum++; }
    for (const k of ['plein', 'jeune', 'enfant']) while (sum > n && r.qty[k] > 0) { r.qty[k]--; sum--; }
    $('#seatList').textContent = n ? [...r.seats].sort((a, b) => a[0].localeCompare(b[0]) || a.slice(1) - b.slice(1)).join(' · ') : 'Aucune';
    $('#qty').innerHTML = TARIFS.map((t) => `<div class="li" style="min-height:64px"><span class="stack"><span>${t.label}</span><span class="poster-m num" style="margin:0">${euro(t.price)}</span></span>
      ${t.id === 'plein' ? `<output class="num" style="font-weight:600;min-width:44px;text-align:center">${r.qty.plein}</output>` : `<span class="qty"><button type="button" data-t="${t.id}" data-d="-1" aria-label="Retirer un tarif ${t.label.toLowerCase()}" ${r.qty[t.id] ? '' : 'disabled'}>−</button><output aria-live="polite">${r.qty[t.id]}</output><button type="button" data-t="${t.id}" data-d="1" aria-label="Ajouter un tarif ${t.label.toLowerCase()}" ${r.qty.plein ? '' : 'disabled'}>+</button></span>`}</div>`).join('');
    // Les places partent en plein tarif ; + / − bascule une place vers un tarif réduit
    $$('#qty button').forEach((b) => b.addEventListener('click', () => {
      const t = b.dataset.t, d = Number(b.dataset.d);
      if (d > 0 && r.qty.plein) { r.qty.plein--; r.qty[t]++; }
      if (d < 0 && r.qty[t]) { r.qty[t]--; r.qty.plein++; }
      update();
    }));
    const total = TARIFS.reduce((s, t) => s + r.qty[t.id] * t.price, 0);
    $('#total').textContent = euro(total);
    const nxt = $('#next'); nxt.setAttribute('aria-disabled', String(!n));
    nxt.textContent = n ? `Continuer · ${n} place${n > 1 ? 's' : ''}` : 'Choisis au moins une place';
    store.set('cfa_resa', { ...r, total }, sessionStorage);
  };
  // toggle() sélectionne / désélectionne une place (8 maximum).
  // Ensuite on vérifie si une place libre se retrouve seule entre deux places prises ou
  // choisies : on affiche un avertissement (comme sur les vrais sites de cinéma).
  const toggle = (b) => {
    const k = b.dataset.k, on = r.seats.includes(k);
    if (!on && r.seats.length >= 8) { toast('8 places maximum par réservation.'); return; }
    r.seats = on ? r.seats.filter((x) => x !== k) : [...r.seats, k];
    b.setAttribute('aria-pressed', String(!on));
    // Évite de laisser une place seule entre deux
    const R = k[0], row = (n) => $(`.seat[data-k="${R}${n}"]`);
    const single = r.seats.some((s) => { const n = Number(s.slice(1)); return [n - 2, n + 2].some((m) => { const mid = row((n + m) / 2), end = row(m); return mid && !mid.disabled && mid.getAttribute('aria-pressed') !== 'true' && (!end || end.disabled || end.getAttribute('aria-pressed') === 'true') && s[0] === R; }); });
    const w = $('#warn'); w.hidden = !single; $('span', w).textContent = 'Évite de laisser une place seule entre deux, elle ne pourra pas être vendue.';
    update();
  };
  $('#seats').addEventListener('click', (e) => { const b = e.target.closest('.seat:not([disabled])'); if (b) { cur.tabIndex = -1; cur = b; b.tabIndex = 0; toggle(b); } });
  // Flèches du clavier : on avance dans la direction voulue en sautant les places prises.
  $('#seats').addEventListener('keydown', (e) => {
    const map = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] };
    if (!map[e.key]) return;
    e.preventDefault();
    let R = ROWS.indexOf(cur.dataset.k[0]), n = Number(cur.dataset.k.slice(1));
    for (let i = 0; i < 16; i++) {
      R += map[e.key][0]; n += map[e.key][1];
      if (R < 0 || R >= ROWS.length || n < 1 || n > COLS) return;
      const nb = $(`.seat[data-k="${ROWS[R]}${n}"]`);
      if (nb && !nb.disabled) { cur.tabIndex = -1; cur = nb; nb.tabIndex = 0; nb.focus(); return; }
    }
  });
  $('#next').addEventListener('click', (e) => { if (!r.seats.length) e.preventDefault(); });
  update();
};

// ---------- RÉCAP + CONNEXION (recap.html) ----------
// Si personne n'est connecté : formulaire. Validation au "blur" (quand on quitte le champ),
// message d'erreur sous le champ + aria-invalid pour les lecteurs d'écran.
// Confirmer : bouton désactivé + spinner, puis (900 ms plus tard, pour simuler le serveur)
// on crée le billet, on l'ajoute en tête de 'cfa_billets' et on va sur billet.html.
P.recap = (main) => {
  const r = store.get('cfa_resa', null, sessionStorage);
  if (!r || !r.seats?.length) { location.replace('films.html'); return; }
  const user = store.get('cfa_user', null);
  const back = `places.html?f=${r.f}&c=${r.c}&d=${r.d}&t=${encodeURIComponent(r.t)}&v=${r.v}&s=${r.s}`;
  main.innerHTML = `
<div class="wrap stack" style="gap:28px;padding-top:calc(var(--header) + 24px)">
  <div class="between" style="align-items:center">${backLink(back, 'Modifier mes places')}${stepsHtml(3)}</div>
  <h1 class="h2">Presque fini</h1>
  <div class="cols">
    ${user ? `
    <section class="card stack" style="gap:20px" aria-labelledby="who">
      <div style="display:flex;gap:16px;align-items:center"><span class="avatar">${initials(user.name)}</span><div class="stack"><h2 id="who" class="h3">Connecté·e en tant que ${esc(user.name)}</h2><span class="muted" style="font-size:15px">${esc(user.email)}</span></div></div>
      <p class="muted">Ton billet sera ajouté à ton compte et envoyé par e-mail. Le paiement se fait sur place, à la caisse.</p>
      <button type="button" class="btn ghost sm" id="logout" style="align-self:flex-start">Changer de compte</button>
    </section>` : `
    <section class="card stack" style="gap:16px;align-items:flex-start" aria-labelledby="cx">
      <h2 id="cx" class="h3">Connecte-toi pour valider</h2>
      <p class="muted">Il faut un compte validé par l'équipe CineForAll. Tes places sont gardées 10 minutes.</p>
      <a class="btn ghost sm" href="compte.html?next=recap.html">Se connecter ou créer un compte</a>
    </section>`}
    <aside class="card stack sticky" style="gap:16px" aria-label="Récapitulatif">
      ${resaHead(r)}
      <div class="li"><span>Places</span><span class="gold num" style="font-weight:600">${[...r.seats].sort().join(' · ')}</span></div>
      ${TARIFS.filter((t) => r.qty[t.id]).map((t) => `<div class="li"><span>${r.qty[t.id]} × ${t.label}</span><span class="num">${euro(r.qty[t.id] * t.price)}</span></div>`).join('')}
      <div class="li"><span style="font-weight:600">Total à payer sur place</span><span class="num" style="font-size:26px;font-weight:700">${euro(r.total)}</span></div>
      <button type="button" class="btn full" id="confirm">${user ? 'Confirmer la réservation' : 'Se connecter et confirmer'}</button>
    </aside>
  </div>
</div>`;
  $('#logout')?.addEventListener('click', () => { localStorage.removeItem('cfa_user'); location.reload(); });
  $('#confirm').addEventListener('click', () => {
    if (!user) { location.href = 'compte.html?next=recap.html'; return; }
    const b = $('#confirm'); b.disabled = true; b.innerHTML = '<span class="spin"></span> Réservation…';
    setTimeout(() => {
      const id = 'CFA-' + String(hash(Date.now() + r.t) % 90000 + 10000);
      const billets = store.get('cfa_billets', []);
      billets.unshift({ ...r, id, at: Date.now(), u: user.email, un: user.name });
      store.set('cfa_billets', billets); sessionStorage.removeItem('cfa_resa');
      location.href = `billet.html?id=${id}`;
    }, 900);
  });
};

// Dessine un faux QR code en SVG (grille 25×25, 3 carrés de repère dans les coins).
// Il n'est pas scannable : c'est pour la démo. En vrai on utiliserait une librairie QR.
function qrSvg(seed) {
  const g = rng(hash(seed)), n = 25; let r = '';
  const finder = (x, y) => (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let on;
    if (finder(x, y)) { const ax = x >= n - 7 ? x - (n - 7) : x, ay = y >= n - 7 ? y - (n - 7) : y; on = ax === 0 || ax === 6 || ay === 0 || ay === 6 || (ax > 1 && ax < 5 && ay > 1 && ay < 5); }
    else on = g() < 0.5;
    if (on) r += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
  }
  return `<svg viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="QR code du billet (démo)"><g fill="#0C0B0B">${r}</g></svg>`;
}

// ---------- BILLET CONFIRMÉ (billet.html?id=...) ----------
// On retrouve le billet dans localStorage. Le lien "Ajouter au calendrier" ouvre Google Agenda
// pré-rempli (dates au format AAAAMMJJTHHMMSSZ).
P.billet = (main) => {
  const b = store.get('cfa_billets', []).find((x) => x.id === qs.get('id'));
  if (!b) { main.innerHTML = `<div class="wrap" style="padding-top:calc(var(--header) + 48px)"><p class="empty">Billet introuvable. <a href="compte.html" style="text-decoration:underline">Voir mes billets</a></p></div>`; return; }
  const f = filmById(b.f), c = cineById(b.c), user = store.get('cfa_user', {});
  const start = dayDate(b.d); const [H, M] = b.t.split(':').map(Number); start.setHours(H, M);
  const fmt = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const cal = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(f.title + ' — ' + c.name)}&dates=${fmt(start)}/${fmt(new Date(start.getTime() + f.dur * 60000))}&location=${encodeURIComponent(c.addr + ', ' + c.city)}&details=${encodeURIComponent('Billet ' + b.id + ' · places ' + b.seats.join(' '))}`;
  main.innerHTML = `
<div class="wrap stack" style="gap:32px;padding-top:calc(var(--header) + 32px);align-items:center;text-align:center">
  ${stepsHtml(5)}
  <div class="stack" style="gap:16px;align-items:center"><span class="ok-badge">${svg('check', 36)}</span><h1 class="h1">C'est réservé.</h1><p class="muted">Ton billet est aussi envoyé à ${esc(user.email || 'ton adresse')}.</p></div>
  <article class="ticket" style="text-align:left" aria-label="Billet">
    <img src="${IMG(f.poster, 'w500')}" alt="" width="240" height="360">
    <div class="body">
      <div class="stack" style="gap:4px"><span class="kicker">Billet n° ${b.id}</span><span class="h2">${esc(f.title)}</span><span class="muted">${esc(c.name)} · Salle ${b.s} · ${b.v}</span></div>
      <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px" class="num">
        <div class="stack"><span class="poster-m" style="margin:0">Date</span><span style="font-weight:600">${dayLabel(b.d, true)}</span></div>
        <div class="stack"><span class="poster-m" style="margin:0">Heure</span><span style="font-weight:600">${b.t}</span></div>
        <div class="stack"><span class="poster-m" style="margin:0">Places</span><span class="gold" style="font-weight:600">${[...b.seats].sort().join(' ')}</span></div>
      </div>
      <div class="cut"><div class="qr">${qrSvg(b.id)}</div><p class="muted" style="font-size:15px">Montre ce code à l'entrée de la salle. À payer sur place : <strong class="num" style="color:var(--fg)">${euro(b.total)}</strong></p></div>
    </div>
  </article>
  <div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center">
    <a class="btn" href="compte.html">${svg('ticket')} Mes billets</a>
    <a class="btn ghost" href="${cal}" target="_blank" rel="noopener">${svg('cal')} Ajouter au calendrier</a>
  </div>
</div>`;
};

// ---------- MON COMPTE (compte.html) ----------
// Pas connecté → 2 onglets : Connexion / Créer un compte.
//   - Inscription : le compte est créé avec status 'attente' → il faut qu'un admin l'accepte.
//   - Connexion : on cherche l'e-mail dans cfa_comptes, on compare le mot de passe,
//     puis on vérifie le statut (attente / refusé → message, accepté → connecté).
//   - ?next=page.html dans l'URL = où revenir après la connexion (ex. récap de réservation).
// Connecté → onglets : Mes billets, Calendrier, Mes avis, Paramètres.
// Se déconnecter = supprimer 'cfa_user' puis recharger la page.
const EMAIL_OK = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
P.compte = (main) => {
  const user = store.get('cfa_user', null);
  if (!user) return compteLogin(main);
  const billets = store.get('cfa_billets', []).filter((b) => !b.u || b.u === user.email);
  // Date réelle d'une séance : jour de la réservation (b.at) + b.d jours.
  const dateOf = (b) => { const x = new Date(b.at); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() + Number(b.d)); return x; };
  let tab = qs.get('tab') || 'billets';
  let mois = new Date(); mois.setDate(1); mois.setHours(0, 0, 0, 0);   // mois affiché dans le calendrier
  main.innerHTML = `
<div class="wrap stack" style="gap:40px;padding-top:calc(var(--header) + clamp(24px,5vw,64px))">
  <div class="between" style="align-items:center">
    <div style="display:flex;gap:20px;align-items:center"><span class="avatar" aria-hidden="true">${initials(user.name)}</span><div class="stack"><h1 class="h2">${esc(user.name)}</h1><span class="muted" style="font-size:15px">${esc(user.email)} · ${user.role === 'admin' ? 'Administrateur' : 'Spectateur'}</span></div></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      ${user.role === 'admin' ? `<a class="btn sm" href="admin.html">${svg('shield', 18)} Espace admin</a>` : ''}
      <button type="button" class="btn ghost sm" id="logout">${svg('out', 18)} Se déconnecter</button>
    </div>
  </div>
  <div class="chips" role="tablist" aria-label="Sections du compte">${[['billets', 'Mes billets'], ['cal', 'Calendrier'], ['avis', 'Mes avis'], ['params', 'Paramètres']].map(([k, l]) => `<button type="button" role="tab" class="chip" data-tab="${k}" aria-selected="${k === tab}">${l}</button>`).join('')}</div>
  <div id="panel" role="tabpanel"></div>
</div>`;
  const ligneBillet = (b) => { const f = filmById(b.f), c = cineById(b.c); if (!f || !c) return ''; return `
      <a class="tk" href="billet.html?id=${b.id}">${posterImg(f, 'w185')}<span class="stack" style="flex:1;min-width:0;gap:2px"><span class="gold num" style="font-size:13px;font-weight:600">${dateFr(dateOf(b))} · ${b.t}</span><span class="poster-t">${esc(f.title)}</span><span class="poster-m" style="margin:0">${esc(c.name)} · Salle ${b.s} · ${[...b.seats].sort().join(' ')}</span></span><span class="muted" style="display:flex;align-items:center;gap:6px;font-size:15px;font-weight:500">Billet ${svg('right', 18)}</span></a>`; };
  const panels = {
    billets: () => billets.length ? `<div class="stack" style="gap:12px">${billets.map(ligneBillet).join('')}</div>`
      : `<div class="card stack" style="gap:16px;align-items:flex-start"><span class="h3">Aucun billet pour le moment</span><p class="muted">Choisis un film et réserve en quelques clics.</p><a class="btn" href="films.html">Voir les films</a></div>`,
    // CALENDRIER : grille du mois (lundi → dimanche). Les jours où j'ai une séance
    // sont marqués (point doré). Cliquer un jour affiche ses séances en dessous.
    cal: () => {
      const y = mois.getFullYear(), m = mois.getMonth();
      const decal = (new Date(y, m, 1).getDay() + 6) % 7;          // nb de cases vides avant le 1er (lundi = 0)
      const nbJours = new Date(y, m + 1, 0).getDate();
      const today = new Date(); today.setHours(0, 0, 0, 0);
      const parJour = {};
      billets.forEach((b) => { const d = dateOf(b); if (d.getFullYear() === y && d.getMonth() === m) (parJour[d.getDate()] ||= []).push(b); });
      const cases = Array.from({ length: decal }, () => '<span></span>').join('') + Array.from({ length: nbJours }, (_, i) => {
        const j = i + 1, n = parJour[j]?.length || 0, isToday = +new Date(y, m, j) === +today;
        return `<button type="button" class="cal-d${n ? ' has' : ''}${isToday ? ' today' : ''}" data-j="${j}" aria-label="${j} ${MONTHS[m]}${n ? `, ${n} séance${n > 1 ? 's' : ''}` : ''}">${j}${n ? '<i></i>' : ''}</button>`;
      }).join('');
      return `<div class="cols"><section class="card stack" style="gap:16px" aria-label="Calendrier">
        <div class="between" style="align-items:center">
          <button type="button" class="icon-btn" id="calPrev" aria-label="Mois précédent">${svg('left')}</button>
          <h2 class="h3" style="text-transform:capitalize">${mois.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</h2>
          <button type="button" class="icon-btn" id="calNext" aria-label="Mois suivant">${svg('right')}</button>
        </div>
        <div class="cal">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d) => `<b>${d}</b>`).join('')}${cases}</div>
        <p class="hint">Un point doré = tu as une séance ce jour-là.</p>
      </section>
      <section class="stack" style="gap:12px" id="calDay" aria-live="polite">${Object.keys(parJour).length ? '<p class="muted">Choisis un jour marqué pour voir tes séances.</p>' : '<p class="muted">Aucune séance réservée ce mois-ci.</p>'}</section></div>`;
    },
    avis: () => { const mes = avisAll().filter((a) => a.email === user.email); return mes.length ? `<div class="stack" style="gap:12px">${mes.map((a) => { const f = filmById(a.f); return f ? `<a class="card stack" style="gap:6px;padding:20px" href="film.html?id=${f.id}#avis"><div class="between"><b>${esc(f.title)}</b>${starsTxt(a.note)}</div><p class="muted">${esc(a.text)}</p></a>` : ''; }).join('')}</div>` : `<div class="card stack" style="gap:16px;align-items:flex-start"><span class="h3">Aucun avis</span><p class="muted">Donne ton avis en bas de la page d'un film.</p></div>`; },
    params: () => `<form class="card stack" style="gap:20px;max-width:560px" id="prefs">
      <div class="field"><label for="ville">Ma ville (pour les cinémas proches)</label><select id="ville" class="input"><option value="">Non renseignée</option>${Object.keys(VILLES).map((v) => `<option${user.ville === v ? ' selected' : ''}>${v}</option>`).join('')}</select></div>
      <div class="field"><label for="fav">Cinéma favori</label><select id="fav" class="input">${CINEMAS.map((c) => `<option value="${c.id}"${user.fav === c.id ? ' selected' : ''}>${esc(c.name)} — ${esc(c.area)}</option>`).join('')}</select></div>
      <div class="field"><label for="tar">Tarif par défaut</label><select id="tar" class="input">${TARIFS.map((t) => `<option value="${t.id}"${user.tarif === t.id ? ' selected' : ''}>${t.label}</option>`).join('')}</select></div>
      <label style="display:flex;gap:12px;align-items:center;min-height:44px"><input type="checkbox" id="notif" style="width:22px;height:22px;accent-color:var(--brand)"${user.notif !== false ? ' checked' : ''}> Me prévenir des nouvelles sorties</label>
      <button class="btn" type="submit" style="align-self:flex-start">Enregistrer</button></form>`,
  };
  const draw = () => {
    $('#panel').innerHTML = panels[tab]();
    $('#prefs')?.addEventListener('submit', (e) => { e.preventDefault(); store.set('cfa_user', { ...user, ville: $('#ville').value || null, fav: $('#fav').value, tarif: $('#tar').value, notif: $('#notif').checked }); toast('Préférences enregistrées.'); });
    $('#calPrev')?.addEventListener('click', () => { mois.setMonth(mois.getMonth() - 1); draw(); });
    $('#calNext')?.addEventListener('click', () => { mois.setMonth(mois.getMonth() + 1); draw(); });
    $$('.cal-d').forEach((d) => d.addEventListener('click', () => {
      $$('.cal-d').forEach((x) => x.setAttribute('aria-pressed', x === d));
      const j = Number(d.dataset.j), list = billets.filter((b) => { const x = dateOf(b); return x.getDate() === j && x.getMonth() === mois.getMonth() && x.getFullYear() === mois.getFullYear(); });
      $('#calDay').innerHTML = `<h3 class="h3" style="font-size:20px">${j} ${MONTHS[mois.getMonth()]}</h3>` + (list.length ? list.map(ligneBillet).join('') : '<p class="muted">Pas de séance ce jour-là.</p>');
    }));
  };
  $$('[data-tab]').forEach((b) => b.addEventListener('click', () => { tab = b.dataset.tab; $$('[data-tab]').forEach((x) => x.setAttribute('aria-selected', x === b)); draw(); }));
  $('#logout').addEventListener('click', () => { localStorage.removeItem('cfa_user'); location.href = 'compte.html'; });
  draw();
};

// Formulaires Connexion / Inscription (utilisateur non connecté).
function compteLogin(main) {
  let mode = qs.get('mode') === 'inscription' ? 'inscription' : 'connexion';
  const next = qs.get('next');
  const draw = () => {
    const ins = mode === 'inscription';
    main.innerHTML = `
<div class="wrap stack" style="gap:32px;padding-top:calc(var(--header) + clamp(32px,6vw,80px));max-width:560px">
  <div class="stack" style="gap:8px"><p class="kicker">Mon compte</p><h1 class="h1">${ins ? 'Créer un compte' : 'Connexion'}</h1>
    <p class="muted">${ins ? 'Ton compte sera actif dès qu\'un administrateur l\'aura validé.' : 'Pour réserver, retrouver tes billets et donner ton avis.'}</p></div>
  <div class="chips" role="tablist" aria-label="Connexion ou inscription">${[['connexion', 'Connexion'], ['inscription', 'Créer un compte']].map(([k, l]) => `<button type="button" role="tab" class="chip" data-mode="${k}" aria-selected="${k === mode}">${l}</button>`).join('')}</div>
  <form class="card stack" style="gap:20px" id="auth" novalidate>
    ${ins ? `<div class="field"><label for="name">Prénom et nom <span class="req" aria-hidden="true">*</span></label><input id="name" class="input" autocomplete="name" required><p class="err" id="e-name">Indique ton prénom et ton nom.</p></div>
    <!-- LOCALISATION : pour trouver les cinémas proches. Si l'utilisateur refuse (ou si le
         navigateur ne sait pas), on affiche la liste des villes et elle devient obligatoire. -->
    <div class="field">
      <span style="font-weight:500">Cinémas près de chez toi</span>
      <button type="button" class="btn ghost sm" id="geoIns" style="align-self:flex-start">${svg('nav', 18)} Utiliser ma position</button>
      <div id="villeBox" class="field" hidden><label for="ville">Ta ville <span class="req" aria-hidden="true">*</span></label>
        <select id="ville" class="input"><option value="">Choisir…</option>${Object.keys(VILLES).map((v) => `<option>${v}</option>`).join('')}</select>
        <p class="hint">Tu n'as pas partagé ta position : on utilisera ta ville pour trouver les cinémas proches.</p></div>
      <p class="err" id="e-ville">Utilise ta position ou choisis ta ville.</p>
    </div>` : ''}
    <div class="field"><label for="em">${ins ? 'Adresse e-mail' : 'E-mail ou identifiant'} <span class="req" aria-hidden="true">*</span></label><input id="em" class="input" type="${ins ? 'email' : 'text'}" inputmode="email" autocomplete="${ins ? 'email' : 'username'}" autocapitalize="none" required><p class="err" id="e-em">${ins ? 'Adresse invalide. Exemple : prenom.nom@mail.fr' : 'Indique ton e-mail ou ton identifiant.'}</p></div>
    <div class="field"><label for="pw">Mot de passe <span class="req" aria-hidden="true">*</span></label><div class="pw"><input id="pw" class="input" type="password" autocomplete="${ins ? 'new-password' : 'current-password'}" required minlength="8"><button type="button" id="eye" aria-label="Afficher le mot de passe">${svg('eye')}</button></div><p class="err" id="e-pw">8 caractères minimum.</p></div>
    <p class="err" id="e-form" role="alert"></p>
    <button class="btn full" type="submit">${ins ? 'Envoyer ma demande' : 'Se connecter'}</button>
    ${ins ? '' : '<p class="hint">Démo — admin : admin / admin · spectateur : user@cineforall.fr / user1234</p>'}
  </form>
</div>`;
    $$('[data-mode]').forEach((b) => b.addEventListener('click', () => { mode = b.dataset.mode; draw(); }));
    // Position : acceptée → on la garde ; refusée → on affiche le choix de la ville.
    let pos = null;
    const askVille = () => { $('#villeBox').hidden = false; $('#geoIns').hidden = true; $('#ville').focus(); };
    $('#geoIns')?.addEventListener('click', () => {
      if (!navigator.geolocation) return askVille();
      $('#geoIns').innerHTML = '<span class="spin" style="border-color:rgba(244,239,234,.3);border-top-color:var(--fg)"></span> Localisation…';
      navigator.geolocation.getCurrentPosition((p) => {
        pos = { lat: p.coords.latitude, lng: p.coords.longitude };
        $('#geoIns').innerHTML = `${svg('check', 18)} Position enregistrée`; $('#e-ville').classList.remove('on');
      }, askVille);
    });
    $('#eye').addEventListener('click', (e) => {
      const i = $('#pw'), show = i.type === 'password'; i.type = show ? 'text' : 'password';
      e.currentTarget.innerHTML = svg(show ? 'eyeOff' : 'eye'); e.currentTarget.setAttribute('aria-label', show ? 'Masquer le mot de passe' : 'Afficher le mot de passe');
    });
    const err = (id, bad) => { $('#e-' + id).classList.toggle('on', bad); $('#' + id).setAttribute('aria-invalid', String(bad)); return bad; };
    const formErr = (msg) => { const e = $('#e-form'); e.textContent = msg; e.classList.toggle('on', !!msg); };
    $('#auth').addEventListener('submit', (e) => {
      e.preventDefault(); formErr('');
      const email = $('#em').value.trim().toLowerCase(), pw = $('#pw').value;
      const bad = [ins && err('name', $('#name').value.trim().length < 3), err('em', ins ? !EMAIL_OK(email) : !email), err('pw', ins ? pw.length < 8 : !pw)];
      const villeKo = ins && !pos && !$('#ville').value;
      $('#e-ville')?.classList.toggle('on', villeKo);
      if (bad.some(Boolean) || villeKo) return;
      const list = comptes(), c = list.find((x) => x.email === email);
      if (ins) {
        if (c) return formErr('Un compte existe déjà avec cet e-mail. Connecte-toi.');
        list.push({ id: Math.max(...list.map((x) => x.id)) + 1, name: $('#name').value.trim(), email, pw, role: 'user', status: 'attente', at: Date.now(), ville: $('#ville').value || null, pos });
        store.set('cfa_comptes', list);
        main.querySelector('form').outerHTML = `<div class="card stack" style="gap:12px">${svg('check', 28)}<h2 class="h3">Demande envoyée</h2><p class="muted">Un administrateur doit valider ton compte. Tu pourras te connecter dès qu'il sera accepté.</p></div>`;
        return;
      }
      if (!c || c.pw !== pw) return formErr('E-mail ou mot de passe incorrect.');
      if (c.status === 'attente') return formErr('Ton compte est en attente de validation par un administrateur.');
      if (c.status === 'refuse') return formErr('Ta demande de compte a été refusée. Contacte le cinéma.');
      store.set('cfa_user', { id: c.id, name: c.name, email: c.email, role: c.role, ville: c.ville, since: new Date(c.at).getFullYear() });
      if (c.pos) store.set('cfa_pos', c.pos, sessionStorage);
      location.href = next || (c.role === 'admin' ? 'admin.html' : 'compte.html');
    });
  };
  draw();
}

// ---------- ESPACE ADMIN (admin.html) ----------
// Réservé au compte role 'admin' (sinon message + lien de connexion).
// Onglets : Comptes (accepter / refuser les inscriptions), Films, Cinémas (ajouter / retirer),
// Avis (supprimer), Réservations (tout voir). Tout est enregistré dans localStorage ;
// en Laravel ce sera une route protégée par un middleware "admin".
P.admin = (main) => {
  const user = store.get('cfa_user', null);
  if (user?.role !== 'admin') {
    main.innerHTML = `<div class="wrap stack" style="gap:20px;padding-top:calc(var(--header) + 80px);max-width:560px"><h1 class="h1">Accès réservé</h1><p class="muted">Cette page est réservée aux administrateurs.</p><a class="btn" href="compte.html?next=admin.html" style="align-self:flex-start">Se connecter</a></div>`;
    return;
  }
  let tab = qs.get('tab') || 'comptes';
  const row = (left, right) => `<div class="adm-row"><div class="stack" style="gap:2px;min-width:0;flex:1">${left}</div><div class="adm-act">${right}</div></div>`;
  const badge = (st) => `<span class="badge ${st}">${STATUS[st]}</span>`;
  const field = (id, label, attrs = '', req = true) => `<div class="field"><label for="${id}">${label}${req ? ' <span class="req" aria-hidden="true">*</span>' : ''}</label><input id="${id}" class="input" ${attrs}${req ? ' required' : ''}></div>`;
  const panels = {
    comptes: () => {
      const list = comptes().slice().sort((a, b) => (a.status === 'attente' ? -1 : 0) - (b.status === 'attente' ? -1 : 0) || b.at - a.at);
      return `<div class="card stack">${list.map((c) => row(
        `<b>${esc(c.name)} ${c.role === 'admin' ? '<span class="badge accepte">Admin</span>' : ''}</b><span class="muted" style="font-size:14px">${esc(c.email)} · inscrit le ${dateFr(c.at)}</span>`,
        `${badge(c.status)}${c.role === 'admin' ? '' : `${c.status !== 'accepte' ? `<button class="btn sm" data-acc="${c.id}">Accepter</button>` : ''}${c.status !== 'refuse' ? `<button class="btn ghost sm" data-ref="${c.id}">Refuser</button>` : ''}`}`)).join('')}</div>`;
    },
    films: () => `<div class="cols">
      <div class="card stack">${FILMS.map((f) => row(`<b>${esc(f.title)}</b><span class="muted" style="font-size:14px">${f.date?.slice(0, 4) || ''} · ${hm(f.dur)} · ${esc(f.genres.join(', '))}</span>`, `<a class="btn ghost sm" href="film.html?id=${f.id}">Voir</a><button class="btn ghost sm" data-delf="${f.id}" aria-label="Retirer ${esc(f.title)}">${svg('x', 18)}</button>`)).join('')}</div>
      <form class="card stack sticky" style="gap:16px" id="addFilm" novalidate><h2 class="h3">Ajouter un film</h2>
        ${field('fT', 'Titre')}${field('fDur', 'Durée (minutes)', 'type="number" min="1" inputmode="numeric"')}${field('fDate', 'Date de sortie', 'type="date"')}
        ${field('fGen', 'Genres (séparés par des virgules)', 'placeholder="Drame, Comédie"', false)}${field('fPos', 'URL de l\'affiche', 'type="url" placeholder="https://…"')}
        ${field('fTr', 'ID YouTube de la bande-annonce', 'placeholder="ex. V-hoqMX_iic"', false)}
        <div class="field"><label for="fCert">Classification</label><select id="fCert" class="input">${['TP', '-12', '-16', '-18'].map((x) => `<option>${x}</option>`).join('')}</select></div>
        <div class="field"><label for="fDesc">Synopsis</label><textarea id="fDesc" class="input" rows="4"></textarea></div>
        <p class="err" id="e-addFilm">Remplis les champs obligatoires (*).</p>
        <button class="btn" type="submit">Ajouter le film</button></form></div>`,
    cines: () => `<div class="cols">
      <div class="card stack">${CINEMAS.map((c) => row(`<b>${esc(c.name)}</b><span class="muted" style="font-size:14px">${esc(c.city)} · ${esc(c.kind)} · ${c.rooms} salles</span>`, `<a class="btn ghost sm" href="cinema.html?id=${c.id}">Voir</a><button class="btn ghost sm" data-delc="${c.id}" aria-label="Retirer ${esc(c.name)}">${svg('x', 18)}</button>`)).join('')}</div>
      <form class="card stack sticky" style="gap:16px" id="addCine" novalidate><h2 class="h3">Ajouter un cinéma</h2>
        ${field('cN', 'Nom')}${field('cA', 'Adresse', 'autocomplete="street-address"')}${field('cCp', 'Code postal', 'inputmode="numeric" maxlength="5"')}${field('cV', 'Ville')}
        ${field('cLat', 'Latitude', 'type="number" step="any" placeholder="45.76"')}${field('cLng', 'Longitude', 'type="number" step="any" placeholder="4.83"')}
        <div class="field"><label for="cK">Type</label><select id="cK" class="input">${['Multiplexe', 'Art et essai', 'Patrimoine'].map((x) => `<option>${x}</option>`).join('')}</select></div>
        ${field('cR', 'Nombre de salles', 'type="number" min="1" inputmode="numeric"')}${field('cP', 'URL d\'une photo', 'type="url" placeholder="https://…"', false)}${field('cAc', 'Accès (transports)', '', false)}
        <p class="err" id="e-addCine">Remplis les champs obligatoires (*).</p>
        <button class="btn" type="submit">Ajouter le cinéma</button></form></div>`,
    avis: () => { const list = avisAll().slice().sort((a, b) => b.at - a.at); return list.length ? `<div class="card stack">${list.map((a) => row(`<b>${esc(filmById(a.f)?.title || 'Film retiré')} ${starsTxt(a.note)}</b><span class="muted" style="font-size:14px">${esc(a.name)} · ${dateFr(a.at)}</span><span style="font-size:15px">${esc(a.text)}</span>`, `<button class="btn ghost sm" data-dela="${a.id}">Supprimer</button>`)).join('')}</div>` : '<p class="muted">Aucun avis.</p>'; },
    resas: () => { const list = store.get('cfa_billets', []); return list.length ? `<div class="card stack">${list.map((b) => row(`<b>${esc(filmById(b.f)?.title || '?')} · ${b.t}</b><span class="muted" style="font-size:14px">${esc(b.un || 'Anonyme')} · ${esc(cineById(b.c)?.name || '?')} · ${[...b.seats].sort().join(' ')}</span>`, `<span class="num" style="font-weight:600">${euro(b.total)}</span><a class="btn ghost sm" href="billet.html?id=${b.id}">${b.id}</a>`)).join('')}</div>` : '<p class="muted">Aucune réservation pour le moment.</p>'; },
  };
  const attente = () => comptes().filter((c) => c.status === 'attente').length;
  const shell = () => {
    main.innerHTML = `
<div class="wrap stack" style="gap:32px;padding-top:calc(var(--header) + clamp(24px,5vw,64px))">
  <div class="stack" style="gap:8px"><p class="kicker">${svg('shield', 14)} Administration</p><h1 class="h1">Espace admin</h1></div>
  <div class="stats">
    <div class="card"><b class="num">${attente()}</b><span>comptes en attente</span></div>
    <div class="card"><b class="num">${FILMS.length}</b><span>films</span></div>
    <div class="card"><b class="num">${CINEMAS.length}</b><span>cinémas</span></div>
    <div class="card"><b class="num">${store.get('cfa_billets', []).length}</b><span>réservations</span></div>
  </div>
  <div class="chips" role="tablist" aria-label="Sections admin">${[['comptes', `Comptes${attente() ? ` (${attente()})` : ''}`], ['films', 'Films'], ['cines', 'Cinémas'], ['avis', 'Avis'], ['resas', 'Réservations']].map(([k, l]) => `<button type="button" role="tab" class="chip" data-tab="${k}" aria-selected="${k === tab}">${l}</button>`).join('')}</div>
  <div id="panel" role="tabpanel">${panels[tab]()}</div>
</div>`;
    $$('[data-tab]').forEach((b) => b.addEventListener('click', () => { tab = b.dataset.tab; shell(); }));
    // Accepter / refuser un compte : on change son status puis on redessine.
    const setStatus = (id, st) => { store.set('cfa_comptes', comptes().map((c) => c.id === Number(id) ? { ...c, status: st } : c)); toast(st === 'accepte' ? 'Compte accepté.' : 'Compte refusé.'); shell(); };
    $$('[data-acc]').forEach((b) => b.addEventListener('click', () => setStatus(b.dataset.acc, 'accepte')));
    $$('[data-ref]').forEach((b) => b.addEventListener('click', () => setStatus(b.dataset.ref, 'refuse')));
    // Retirer un film / cinéma / avis : confirmation d'abord (action destructive).
    const retire = (key, id, list, msg) => { if (!confirm(msg)) return; const i = list.findIndex((x) => String(x.id) === String(id)); if (i > -1) list.splice(i, 1); store.set(key, [...store.get(key, []), String(id)]); toast('Supprimé.'); shell(); };
    $$('[data-delf]').forEach((b) => b.addEventListener('click', () => retire('cfa_films_retires', b.dataset.delf, FILMS, 'Retirer ce film du site ?')));
    $$('[data-delc]').forEach((b) => b.addEventListener('click', () => retire('cfa_cines_retires', b.dataset.delc, CINEMAS, 'Retirer ce cinéma du site ?')));
    $$('[data-dela]').forEach((b) => b.addEventListener('click', () => { if (!confirm('Supprimer cet avis ?')) return; store.set('cfa_avis', avisAll().filter((a) => a.id !== b.dataset.dela)); toast('Avis supprimé.'); shell(); }));
    // Ajout d'un film : on vérifie les champs obligatoires, on crée l'objet au même
    // format que data.js, on l'enregistre et on l'ajoute à FILMS.
    const val = (id) => $('#' + id).value.trim();
    const need = (ids, errId) => { const bad = ids.filter((id) => !val(id)); ids.forEach((id) => $('#' + id).setAttribute('aria-invalid', String(bad.includes(id)))); $('#' + errId).classList.toggle('on', bad.length > 0); return !bad.length; };
    $('#addFilm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!need(['fT', 'fDur', 'fDate', 'fPos'], 'e-addFilm')) return;
      const f = { id: 'x' + Date.now(), title: val('fT'), desc: val('fDesc'), genres: val('fGen') ? val('fGen').split(',').map((g) => g.trim()).filter(Boolean) : ['Autre'], dur: Number(val('fDur')), rating: 0, date: val('fDate'), poster: val('fPos'), backdrop: val('fPos'), trailer: val('fTr'), cert: $('#fCert').value, director: null, cast: [] };
      store.set('cfa_films_ajoutes', [...store.get('cfa_films_ajoutes', []), f]); FILMS.push(f); toast(`« ${f.title} » ajouté.`); shell();
    });
    $('#addCine')?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!need(['cN', 'cA', 'cCp', 'cV', 'cLat', 'cLng', 'cR'], 'e-addCine')) return;
      const c = { id: 'c' + Date.now(), name: val('cN'), addr: val('cA'), city: `${val('cCp')} ${val('cV')}`, area: val('cV'), lat: Number(val('cLat')), lng: Number(val('cLng')), kind: $('#cK').value, rooms: Number(val('cR')), photo: val('cP') || 'IMG/hero-poster.jpeg', access: val('cAc') };
      store.set('cfa_cines_ajoutes', [...store.get('cfa_cines_ajoutes', []), c]); CINEMAS.push(c); toast(`${c.name} ajouté.`); shell();
    });
  };
  shell();
};

/* ---------- Intro : le logo arrive en morceaux, s'assemble, puis on « entre » dedans ---------- */
/* =====================================================================
   8. INTRO (animation du logo au lancement du site, façon Netflix)
   Étapes :
     1. On découpe le logo en 12 × 11 = 132 morceaux (des div qui affichent
        chacune un petit bout de IMG/logo.jpeg grâce à background-position).
     2. Chaque morceau part d'un point au hasard autour de l'écran, tourné et
        rétréci, et revient à sa place (Web Animations API : element.animate()).
     3. Quand tout est en place : on remplace les morceaux par le logo entier,
        petit "choc" (scale 1.07), flash et halo rouge.
     4. Rubans de lumière + le logo grossit ×16 et s'efface → on voit le site.
   Le fond blanc du JPEG est enlevé par un filtre SVG (feColorMatrix) :
     alpha = 1,2 × A − 1,2 × Vert → le blanc (vert = 1) devient transparent,
     le rouge (vert ≈ 0,1) reste opaque, et on le recolore en #C7302C.
   Réglages faciles : COLS/ROWS (nombre de morceaux), duration (vitesse),
   les setTimeout (pauses entre les étapes), scale(16) (force du zoom final).
   ===================================================================== */
function intro() {
  // Une seule fois, à l'ouverture du site (par onglet) ; index.html?intro la rejoue pour la démo
  const force = qs.has('intro');
  if (!document.body.animate || !force && (reduced || store.get('cfa_intro', false, sessionStorage))) return;
  store.set('cfa_intro', true, sessionStorage);
  const el = document.createElement('div');
  el.className = 'intro'; el.setAttribute('aria-hidden', 'true');
  // Filtre SVG : le blanc du JPEG devient transparent, le logo passe au rouge de la marque.
  // Pas de canvas → marche aussi en ouvrant le fichier directement (file://).
  el.innerHTML = `<svg width="0" height="0" style="position:absolute"><filter id="cfaKey" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 .78  0 0 0 0 .19  0 0 0 0 .17  0 -1.2 0 1.2 0"/></filter></svg>
<div class="streaks"></div><div class="stage"><div class="full"></div></div><button type="button" class="btn ghost sm skip-intro">Passer</button>`;
  document.body.appendChild(el);
  document.documentElement.style.overflow = 'hidden';
  const stage = $('.stage', el), full = $('.full', el);
  let done = false;
  const end = (fast) => {
    if (done) return; done = true;
    document.documentElement.style.overflow = '';
    el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: fast ? 250 : 600, easing: 'ease-in', fill: 'forwards' });
    setTimeout(() => el.remove(), fast ? 260 : 620);
  };
  $('.skip-intro', el).addEventListener('click', () => end(true));
  setTimeout(() => end(true), 7000); // filet de sécurité

  const COLS = 12, ROWS = 11, tiles = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const t = document.createElement('div');
    t.className = 'tile';
    Object.assign(t.style, {
      left: `${(c / COLS) * 100}%`, top: `${(r / ROWS) * 100}%`, width: `${100 / COLS + 0.3}%`, height: `${100 / ROWS + 0.3}%`,
      backgroundSize: `${COLS * 100}% ${ROWS * 100}%`, backgroundPosition: `${(c / (COLS - 1)) * 100}% ${(r / (ROWS - 1)) * 100}%`,
    });
    stage.appendChild(t); tiles.push({ t, c, r });
  }

  const go = () => {
    // 1. Les morceaux arrivent de partout et s'emboîtent
    const g = rng(7), spring = 'cubic-bezier(.16, 1, .3, 1)';
    const ends = tiles.map(({ t, c, r }) => {
      const ang = g() * Math.PI * 2, d = 0.55 + g() * 0.6;
      const dx = Math.cos(ang) * innerWidth * d, dy = Math.sin(ang) * innerHeight * d;
      const delay = 150 + Math.hypot(c - COLS / 2, r - ROWS / 2) * 45 + g() * 220;
      t.animate([
        { transform: `translate(${dx}px, ${dy}px) rotate(${(g() - .5) * 540}deg) scale(${0.2 + g() * 0.6})`, opacity: 0 },
        { opacity: 1, offset: 0.35 },
        { transform: 'none', opacity: 1 },
      ], { duration: 1150, delay, easing: spring, fill: 'both' });
      return delay + 1150;
    });

    // Timers plutôt que .finished : plus fiable si l'onglet perd le focus
    setTimeout(() => {
      if (done) return;
      // 2. Le logo devient une seule pièce, petit choc + flash + halo
      full.style.opacity = 1; tiles.forEach(({ t }) => t.remove());
      stage.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.07)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'cubic-bezier(.3,1.6,.5,1)' });
      full.animate([
        { filter: 'url(#cfaKey) brightness(1) drop-shadow(0 0 0 rgba(199,48,44,0))' },
        { filter: 'url(#cfaKey) brightness(1.6) drop-shadow(0 0 48px rgba(199,48,44,.9))', offset: 0.25 },
        { filter: 'url(#cfaKey) brightness(1) drop-shadow(0 0 18px rgba(199,48,44,.4))' },
      ], { duration: 900, fill: 'forwards' });

      // 3. Rubans de lumière puis plongée dans le logo (façon Netflix)
      setTimeout(() => {
        if (done) return;
        const box = $('.streaks', el);
        for (let i = 0; i < 26; i++) {
          const s = document.createElement('i');
          s.style.left = `${8 + g() * 84}%`; s.style.width = `${2 + g() * 9}%`;
          s.style.background = `linear-gradient(180deg, transparent, ${['#C7302C', '#991917', '#F06A4A', '#D9B26F', '#5A0E0D'][i % 5]}, transparent)`;
          box.appendChild(s);
          s.animate([{ transform: 'scaleY(0)', opacity: 0 }, { transform: 'scaleY(1.4)', opacity: .9 }, { transform: 'scaleY(2.6)', opacity: 0 }], { duration: 900 + g() * 300, delay: g() * 160, easing: 'ease-out', fill: 'both' });
        }
        stage.animate([
          { transform: 'scale(1)', opacity: 1 },
          { transform: 'scale(1.25)', opacity: 1, offset: 0.3 },
          { transform: 'scale(16)', opacity: 0 },
        ], { duration: 950, easing: 'cubic-bezier(.7,0,.84,0)', fill: 'forwards' });
        setTimeout(() => end(), 650);
      }, 900);
    }, Math.max(...ends) + 50);
  };
  // On attend que le logo soit chargé pour démarrer
  const img = new Image();
  img.onload = go; img.onerror = () => end(true);
  img.src = 'IMG/logo.jpeg';
}

/* =====================================================================
   9. DÉMARRAGE — ce qui s'exécute quand la page a chargé
     intro()  → l'animation (si c'est la 1re page ouverte dans l'onglet)
     chrome() → header / footer / menu mobile
     P[PAGE]  → remplit <main> selon la page (P.accueil si inconnue)
     reveal() → active les apparitions au scroll
   Les <script> ont l'attribut defer dans le HTML : ils s'exécutent quand
   le HTML est entièrement lu, donc <main> existe déjà.
   ===================================================================== */
intro();
chrome();
const main = $('#main');
(P[PAGE] || P.accueil)(main);
reveal();
})();
