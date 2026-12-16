<!doctype html>
<html lang="fr">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
    <title>Films a l'affiche - CineForAll</title>
    <meta name="description" content="Tous les films a l'affiche dans les cinemas d'Auvergne-Rhone-Alpes.">
    <meta name="theme-color" content="#0C0B0B">
    <link rel="icon" href="{{ asset('front/IMG/logo.jpeg') }}">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Lilita+One&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="{{ asset('front/css/style.css') }}">
    <style>
        .poster-img img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .poster-ph { width:100%; height:100%; min-height:220px; display:grid; place-items:center; padding:16px; background:linear-gradient(180deg,#2a2525 0%,#1a1818 100%); color:#F4EFEA; text-align:center; font-weight:700; }
        .poster-ph small { display:block; margin-top:8px; color:#B9B1AA; font-weight:500; }
        .filters { display:flex; gap:16px; align-items:end; justify-content:space-between; flex-wrap:wrap; }
        .sort-select { min-height:44px; width:auto; border-radius:999px; background:var(--surface); color:var(--fg); border:1px solid var(--line-2); padding:0 16px; }
        .chip-link { text-decoration:none; display:inline-flex; align-items:center; }
        .chip-link[aria-pressed="true"] { background: var(--fg); color: var(--ink); border-color: var(--fg); font-weight: 600; }
        .empty-note { color: var(--fg-2); font-size: 16px; padding: 24px 0; }
        .page-pad { padding-top: calc(var(--header) + clamp(24px,4vw,56px)); }
        .poster-link { text-decoration:none; color:inherit; }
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
            <a href="{{ url('/films') }}" aria-current="page">Films</a>
            <a href="{{ url('/cinemas') }}">Cinemas</a>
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
        foreach ([$p, 'front/IMG/' . basename($p), 'front/IMG/films/' . basename($p)] as $c) {
            if (file_exists(public_path($c))) return asset($c);
        }
        if (str_starts_with($p, 'http://') || str_starts_with($p, 'https://')) return $p;
        return null;
    };
    $minutes = function ($dur) {
        $dur = (int) $dur;
        $h = intdiv($dur, 60); $m = $dur % 60;
        return $h > 0 ? ($h.' h '.str_pad((string)$m, 2, '0', STR_PAD_LEFT)) : ($m.' min');
    };
@endphp

<div class="wrap stack page-pad" style="gap:32px">
    <div class="filters">
        <div class="stack" style="gap:8px">
            <p class="kicker">{{ $films->count() }} film{{ $films->count() > 1 ? 's' : '' }} a l'affiche dans la region</p>
            <h1 class="h1">Films</h1>
        </div>
        <form method="GET" action="{{ url('/films') }}" class="field" style="flex-direction:row;align-items:center;gap:12px">
            @if($selectedGenre !== 'Tous')
                <input type="hidden" name="genre" value="{{ $selectedGenre }}">
            @endif
            <label for="tri" class="muted">Trier par</label>
            <select id="tri" name="tri" class="sort-select" onchange="this.form.submit()">
                <option value="sortie" {{ $tri === 'sortie' ? 'selected' : '' }}>Date de sortie</option>
                <option value="note" {{ $tri === 'note' ? 'selected' : '' }}>Mieux notes</option>
                <option value="titre" {{ $tri === 'titre' ? 'selected' : '' }}>Titre (A?Z)</option>
                <option value="duree" {{ $tri === 'duree' ? 'selected' : '' }}>Plus courts</option>
            </select>
        </form>
    </div>

    <div class="chips" role="group" aria-label="Filtrer par genre">
        @foreach($genres as $genre)
            @php
                $url = url('/films') . '?' . http_build_query(array_filter(['genre' => $genre, 'tri' => $tri !== 'sortie' ? $tri : null]));
            @endphp
            <a class="chip chip-link" href="{{ $url }}" aria-pressed="{{ $selectedGenre === $genre ? 'true' : 'false' }}">{{ $genre }}</a>
        @endforeach
    </div>

    <div class="grid-posters" id="grid">
        @forelse($films as $film)
            @php $poster = $img($film->affFil); @endphp
            <a class="poster poster-link" href="{{ route('films.show', $film->idFil) }}" aria-label="Voir {{ $film->titFil }}">
                <div class="poster-img">
                    @if($poster)
                        <img src="{{ $poster }}" alt="Affiche de {{ $film->titFil }}" loading="lazy" decoding="async" width="342" height="513">
                    @else
                        <div class="poster-ph">
                            <div>{{ $film->titFil }}<small>{{ $minutes($film->durFil) }}</small></div>
                        </div>
                    @endif
                    @if($film->claFil)
                        <span class="note num" style="left:auto;right:10px;color:var(--fg);background:rgba(12,11,11,.78)">{{ $film->claFil }}</span>
                    @endif
                </div>
                <span class="poster-t">{{ $film->titFil }}</span>
                <span class="poster-m">{{ $minutes($film->durFil) }}{{ !empty($film->genres) ? ' ÅE ' . ($film->genres[0] ?? '') : '' }}</span>
                @if(!empty($film->synFil))
                    <span class="muted" style="font-size:13px;line-height:1.45;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;">{{ $film->synFil }}</span>
                @endif
            </a>
        @empty
            <p class="empty-note">Aucun film trouve. Importez le jeu de donnees SQL (`Sql/jeudedonneeprojetphp.sql`) dans la base configuree.</p>
        @endforelse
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

<script>
    const topbar = document.getElementById('top');
    const menuBtn = document.getElementById('menuBtn');
    menuBtn?.addEventListener('click', () => {
        const open = topbar.classList.toggle('open');
        menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        menuBtn.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    });
</script>
</body>
</html>
