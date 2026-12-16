<!doctype html>
<html lang="fr">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
    <title>Cinemas d'Auvergne-Rhone-Alpes - CineForAll</title>
    <meta name="description" content="La liste des cinemas d'Auvergne-Rhone-Alpes.">
    <meta name="theme-color" content="#0C0B0B">
    <link rel="icon" href="{{ asset('front/IMG/logo.jpeg') }}">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Lilita+One&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="{{ asset('front/css/style.css') }}">
    <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=" crossorigin="">
    <style>
        .page-pad { padding-top: calc(var(--header) + clamp(24px,4vw,48px)); }
        .cine-photo { width:100%; height:100%; object-fit:cover; display:block; }
        .cine-photo-ph { width:100%; height:100%; min-height:220px; display:grid; place-items:center; padding:16px; background:linear-gradient(180deg,#2a2525 0%,#1a1818 100%); color:#F4EFEA; text-align:center; font-weight:700; }
        .cine-meta { display:flex; gap:8px 16px; flex-wrap:wrap; color:var(--fg-2); font-size:14px; margin-top:4px; }
        .cine-meta span { display:inline-flex; align-items:center; gap:6px; }
        .cine-card { display:grid; grid-template-columns: 140px minmax(0,1fr); gap:20px; padding:20px; border-bottom:1px solid var(--line); align-items:start; }
        .cine-card:last-child { border-bottom:0; }
        .cine-thumb { width:140px; height:110px; border-radius:var(--r-sm); overflow:hidden; background:var(--surface-2); }
        .cine-list-wrap { background:var(--surface); border-radius:var(--r-lg); overflow:hidden; }
        .map-box { min-height: 520px; border-radius: var(--r-lg); overflow:hidden; border:1px solid var(--line); background: var(--surface-2); position:sticky; top: calc(var(--header) + 16px); }
        #map { width:100%; height:100%; min-height:520px; }
        .empty-note { color: var(--fg-2); font-size: 16px; padding: 24px; }
        @media (max-width: 1023px) { .map-box { position:static; min-height:360px; } #map { min-height:360px; } }
        @media (max-width: 640px) { .cine-card { grid-template-columns: 1fr; } .cine-thumb { width:100%; height:180px; } }
    </style>
</head>
<body>
<a class="skip" href="#main">Aller au contenu</a>
<header class="top solid" id="top">
    <div class="wrap">
        <a class="brand" href="{{ url('/') }}" aria-label="CineForAll, accueil">
            <img class="brand-logo" src="{{ asset('front/IMG/logo.jpeg') }}" alt="" width="44" height="44">
            <span class="brand-name">CineForAll</span>
        </a>
        <nav class="nav" id="mainNav" aria-label="Navigation principale">
            <a href="{{ url('/films') }}">Films</a>
            <a href="{{ url('/cinemas') }}" aria-current="page">Cinemas</a>
            @auth
                <a href="{{ route('dashboard') }}" class="pill">Mon compte</a>
            @else
                <a href="{{ route('login') }}" class="pill">Connexion</a>
                <a href="{{ route('register') }}">Creer un compte</a>
            @endauth
        </nav>
        <button type="button" class="icon-btn menu-btn" id="menuBtn" aria-label="Ouvrir le menu" aria-expanded="false" aria-controls="mainNav">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
        </button>
    </div>
</header>

<main id="main" tabindex="-1">
@php
    $img = function ($path) {
        if (!$path) return null;
        $p = ltrim(str_replace('\\', '/', $path), '/');
        foreach ([$p, 'front/IMG/' . basename($p), 'front/IMG/cinemas/' . basename($p)] as $c) {
            if (file_exists(public_path($c))) return asset($c);
        }
        if (str_starts_with($p, 'http://') || str_starts_with($p, 'https://')) return $p;
        return null;
    };
    $mapCinemas = $cinemas->filter(fn($c) => $c->latCin && $c->lonCin)->map(fn($c) => [
        'name' => $c->nomCin,
        'city' => $c->vilCin,
        'addr' => $c->adrCin,
        'lat' => (float)$c->latCin,
        'lng' => (float)$c->lonCin,
    ])->values();
@endphp

<div class="wrap stack page-pad" style="gap:28px">
    <div class="stack" style="gap:8px">
        <p class="kicker">{{ $cinemas->count() }} cinema{{ $cinemas->count() > 1 ? 's' : '' }} ÅE Auvergne-Rhone-Alpes</p>
        <h1 class="h1">Cinemas</h1>
        <p class="muted">Retrouvez les salles de la region, leurs informations pratiques et leur emplacement.</p>
    </div>

    <div class="split">
        <div class="stack" style="gap:16px">
            <div class="field">
                <label for="cq">Rechercher un cinema ou une ville</label>
                <input id="cq" class="input" type="search" placeholder="Ex. Lyon, Vienne, Com?diaÅc" autocomplete="off">
            </div>

            <div class="cine-list-wrap" id="cineList">
                @forelse($cinemas as $cinema)
                    @php $photo = $img($cinema->phoCin); @endphp
                    <article class="cine-card" data-search="{{ strtolower($cinema->nomCin.' '.$cinema->vilCin.' '.$cinema->adrCin.' '.$cinema->libTci) }}">
                        <div class="cine-thumb">
                            @if($photo)
                                <img class="cine-photo" src="{{ $photo }}" alt="Photo du cinema {{ $cinema->nomCin }}" loading="lazy" decoding="async">
                            @else
                                <div class="cine-photo-ph">{{ $cinema->nomCin }}</div>
                            @endif
                        </div>
                        <div class="stack" style="gap:8px;min-width:0">
                            <div class="between" style="align-items:flex-start">
                                <div class="stack" style="gap:4px">
                                    <h2 class="h3" style="font-size:24px">{{ $cinema->nomCin }}</h2>
                                    <p class="muted" style="font-size:15px">{{ $cinema->adrCin }}, {{ $cinema->cpoCin }} {{ $cinema->vilCin }}</p>
                                </div>
                                @if($cinema->libTci)
                                    <span class="tag">{{ $cinema->libTci }}</span>
                                @endif
                            </div>
                            <div class="cine-meta">
                                @if($cinema->accCin)<span>Acces : {{ $cinema->accCin }}</span>@endif
                                @if($cinema->pmrCin)<span>PMR : Oui</span>@endif
                                @if($cinema->telCin)<span>Tel : {{ $cinema->telCin }}</span>@endif
                            </div>
                        </div>
                    </article>
                @empty
                    <p class="empty-note">Aucun cinema trouve. Importez le jeu de donnees SQL (`Sql/jeudedonneeprojetphp.sql`) dans la base configuree.</p>
                @endforelse
                <p id="noResult" class="empty-note" style="display:none">Aucun cinema ne correspond a votre recherche.</p>
            </div>
        </div>

        <div class="map-box" aria-label="Carte des cinemas">
            <div id="map"></div>
        </div>
    </div>
</div>
</main>

<footer class="foot">
    <div class="wrap">
        <span class="brand-name" style="font-size:22px">CineForAll</span>
        <nav aria-label="Pied de page">
            @auth
                <a href="{{ route('dashboard') }}">Mon compte</a>
            @else
                <a href="{{ route('login') }}">Connexion</a>
            @endauth
            <a href="{{ url('/cinemas') }}">Cinemas</a>
            <a href="{{ url('/films') }}">Films</a>
        </nav>
        <span>Projet BTS SIO ÅE donnees issues de la base CineForAll</span>
    </div>
</footer>

<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=" crossorigin=""></script>
<script>
    const topbar = document.getElementById('top');
    const menuBtn = document.getElementById('menuBtn');
    menuBtn?.addEventListener('click', () => {
        const open = topbar.classList.toggle('open');
        menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        menuBtn.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    });

    // Filtre texte
    const input = document.getElementById('cq');
    const cards = Array.from(document.querySelectorAll('.cine-card'));
    const noResult = document.getElementById('noResult');
    input?.addEventListener('input', () => {
        const q = input.value.trim().toLowerCase();
        let visible = 0;
        cards.forEach(card => {
            const ok = !q || card.dataset.search.includes(q);
            card.style.display = ok ? '' : 'none';
            if (ok) visible++;
        });
        noResult.style.display = visible === 0 ? '' : 'none';
    });

    // Carte
    const cinemas = @json($mapCinemas);
    const map = L.map('map', { scrollWheelZoom: true }).setView([45.75, 4.85], 11);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap'
    }).addTo(map);

    const markers = [];
    cinemas.forEach(c => {
        const m = L.marker([c.lat, c.lng]).addTo(map).bindPopup(`<strong>${c.name}</strong><br>${c.addr}<br>${c.city}`);
        markers.push(m);
    });
    if (markers.length) {
        const group = L.featureGroup(markers);
        map.fitBounds(group.getBounds().pad(0.2));
    }
</script>
</body>
</html>
