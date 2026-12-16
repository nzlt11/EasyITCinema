<!doctype html>
<html lang="fr">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
    <title>CineForAll - Ce soir, la region fait son cinema</title>
    <meta name="description" content="Les seances de tous les cinemas d'Auvergne-Rhone-Alpes, les bandes-annonces et la reservation en quelques clics.">
    <meta name="theme-color" content="#0C0B0B">
    <link rel="icon" href="{{ asset('front/IMG/logo.jpeg') }}">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Lilita+One&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="{{ asset('front/css/style.css') }}">
    <style>
        .poster-img img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .poster-ph {
            width: 100%; height: 100%; min-height: 180px;
            display: grid; place-items: center; padding: 16px;
            background: linear-gradient(180deg, #2a2525 0%, #1a1818 100%);
            color: #F4EFEA; text-align: center; font-weight: 700;
        }
        .poster-ph small { display:block; margin-top:8px; color: #B9B1AA; font-weight: 500; }
        .hero-video { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; z-index:-2; }
        .nav-auth { display:flex; align-items:center; gap:8px; }
        .top .wrap { gap: 16px; }
        @media (max-width: 767px) { .nav-auth { display:none; } .top.open .nav-auth { display:flex; flex-direction:column; align-items:stretch; padding: 0 var(--pad) 16px; background: var(--ink); } }
        .cine-photo { aspect-ratio: 4/3; overflow:hidden; border-radius: var(--r); background: var(--surface-2); }
        .cine-photo img { width:100%; height:100%; object-fit:cover; display:block; }
        .empty-note { color: var(--fg-2); font-size: 15px; }
    </style>
</head>
<body class="has-hero">
<a class="skip" href="#main">Aller au contenu</a>

<header class="top" id="top">
    <div class="wrap">
        <a class="brand" href="{{ url('/') }}" aria-label="CineForAll, accueil">
            <img class="brand-logo" src="{{ asset('front/IMG/logo.jpeg') }}" alt="" width="44" height="44">
            <span class="brand-name">CineForAll</span>
        </a>
        <nav class="nav" id="mainNav" aria-label="Navigation principale">
            <a href="{{ url('/films') }}">Films</a>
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
    $heroVideo = asset('front/IMG/hero.mp4');
    $heroPoster = asset('front/IMG/hero-poster.jpeg');
    $todayLabel = \Illuminate\Support\Carbon::now()->locale('fr')->isoFormat('dddd D MMMM');
    $img = function ($path, $fallbackText = 'Affiche') {
        if (!$path) return null;
        $p = ltrim(str_replace('\\', '/', $path), '/');
        // Le jeu SQL utilise "img/affiches/..." ; on tente aussi le dossier front local.
        $candidates = [
            $p,
            'front/IMG/' . basename($p),
            'front/IMG/films/' . basename($p),
            'front/IMG/cinemas/' . basename($p),
        ];
        foreach ($candidates as $c) {
            if (file_exists(public_path($c))) return asset($c);
        }
        // Si le chemin est une URL absolue
        if (str_starts_with($p, 'http://') || str_starts_with($p, 'https://')) return $p;
        return null;
    };
    $minutes = function ($dur) {
        $dur = (int) $dur;
        $h = intdiv($dur, 60); $m = $dur % 60;
        return $h > 0 ? ($h.' h '.str_pad((string)$m, 2, '0', STR_PAD_LEFT)) : ($m.' min');
    };
@endphp

<section class="hero" aria-label="Bandes-annonces a l'affiche">
    <video id="heroVideo" class="hero-video" autoplay muted loop playsinline preload="auto" poster="{{ $heroPoster }}" aria-hidden="true">
        <source src="{{ $heroVideo }}" type="video/mp4">
    </video>
    <div class="hero-in">
        <div class="wrap" id="heroText">
            <p class="kicker gold">{{ ucfirst($todayLabel) }} ・ {{ $todaySessionsCount }} seance{{ $todaySessionsCount > 1 ? 's' : '' }} dans la region</p>
            <h1 class="display">Ce soir, la region<br>fait son cinema.</h1>
            <div class="hero-row">
                <a class="btn" href="{{ url('/films') }}">Voir les seances
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                </a>
                <span class="muted" style="font-size:15px">{{ $cinemas->count() }} cinema{{ $cinemas->count() > 1 ? 's' : '' }} en Auvergne-Rhone-Alpes</span>
            </div>
        </div>
    </div>
</section>

<section class="section" aria-labelledby="aff">
    <div class="wrap reveal in">
        <div class="between">
            <div class="stack" style="gap:8px">
                <p class="kicker">{{ $films->count() }} film{{ $films->count() > 1 ? 's' : '' }} a decouvrir</p>
                <h2 id="aff" class="h2">A l'affiche</h2>
            </div>
            <div style="display:flex;gap:12px;align-items:center">
                <a href="{{ url('/films') }}" class="muted" style="font-size:15px;min-height:44px;display:inline-flex;align-items:center;margin-right:8px">Tout voir</a>
                <button type="button" class="icon-btn" id="railPrev" aria-label="Films precedents">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>
                </button>
                <button type="button" class="icon-btn" id="railNext" aria-label="Films suivants">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>
                </button>
            </div>
        </div>

        <div class="rail" id="railFilms">
            @forelse($featuredFilms as $film)
                @php $poster = $img($film->affFil, $film->titFil); @endphp
                <a class="poster" href="{{ route('films.show', $film->idFil) }}" aria-label="{{ $film->titFil }}">
                    <div class="poster-img">
                        @if($poster)
                            <img src="{{ $poster }}" alt="Affiche de {{ $film->titFil }}" loading="lazy" decoding="async" width="342" height="513">
                        @else
                            <div class="poster-ph">
                                <div>{{ $film->titFil }}<small>{{ $minutes($film->durFil) }}</small></div>
                            </div>
                        @endif
                    </div>
                    <span class="poster-t">{{ $film->titFil }}</span>
                    <span class="poster-m">{{ $minutes($film->durFil) }}{{ !empty($film->genres) ? ' ・ '.($film->genres[0] ?? '') : '' }}</span>
                </a>
            @empty
                <p class="empty-note">Aucun film trouve en base. Importez le jeu de donnees SQL pour afficher les films.</p>
            @endforelse
        </div>
    </div>
</section>

<section class="section" aria-label="Raccourcis">
    <div class="wrap g3 reveal in">
        <div class="card" style="display:flex;gap:24px;align-items:stretch">
            <div style="width:116px;flex:none">
                <div class="poster-img" style="aspect-ratio:2/3;border-radius:var(--r-sm);overflow:hidden;background:var(--surface-2);">
                    @php $nextPoster = $nextSession ? $img($nextSession->affFil ?? null, $nextSession->titFil ?? '') : null; @endphp
                    @if($nextPoster)
                        <img src="{{ $nextPoster }}" alt="" loading="lazy" decoding="async">
                    @else
                        <div class="poster-ph" style="min-height:100%"><div>{{ $nextSession->titFil ?? 'Seance' }}</div></div>
                    @endif
                </div>
            </div>
            <div class="stack" style="justify-content:space-between;gap:16px;min-width:0">
                <div class="stack" style="gap:10px">
                    <span class="kicker">Prochaine seance</span>
                    @if($nextSession)
                        <span class="big-time num">{{ \Illuminate\Support\Carbon::parse($nextSession->lanSea)->format('H:i') }}</span>
                    @else
                        <span class="big-time num">--:--</span>
                    @endif
                </div>
                <div class="stack">
                    @if($nextSession)
                        <span style="font-weight:600">{{ $nextSession->titFil }}</span>
                        <span class="muted" style="font-size:15px">{{ $nextSession->nomCin }} ・ {{ $nextSession->nomSal }} ・ {{ \Illuminate\Support\Carbon::parse($nextSession->datSea)->locale('fr')->isoFormat('ddd D MMM') }}</span>
                    @else
                        <span style="font-weight:600">Aucune seance disponible</span>
                        <span class="muted" style="font-size:15px">Importez les seances du jeu de donnees SQL.</span>
                    @endif
                </div>
            </div>
        </div>

        <div class="card stack" style="gap:8px">
            <div class="between" style="align-items:center">
                <span class="kicker">Cinemas proches</span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11Z"/><circle cx="12" cy="10" r="2.7"/></svg>
            </div>
            <div class="stack">
                @forelse($nearCinemas as $cinema)
                    <a class="li" href="{{ url('/cinemas') }}">
                        <span class="li-t" style="font-weight:500">{{ $cinema->nomCin }}</span>
                        <span class="muted num" style="font-size:15px">{{ $cinema->vilCin }}</span>
                    </a>
                @empty
                    <p class="empty-note">Aucun cinema en base.</p>
                @endforelse
            </div>
        </div>

        <a class="card stack" href="{{ url('/films') }}" style="gap:18px;justify-content:space-between">
            <span class="kicker">Les films du moment</span>
            <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">
                @foreach($topFilms as $film)
                    @php $poster = $img($film->affFil, $film->titFil); @endphp
                    <div class="poster-img" style="aspect-ratio:2/3;border-radius:10px;overflow:hidden;background:var(--surface-2);">
                        @if($poster)
                            <img src="{{ $poster }}" alt="" loading="lazy" decoding="async">
                        @else
                            <div class="poster-ph" style="min-height:100%;font-size:12px;padding:8px"><div>{{ $film->titFil }}</div></div>
                        @endif
                    </div>
                @endforeach
            </div>
            <span style="display:flex;align-items:center;gap:8px;font-weight:500">
                {{ $topFilms->first()->titFil ?? 'Decouvrir les films' }}
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>
            </span>
        </a>
    </div>
</section>

<section class="section" aria-labelledby="cin">
    <div class="wrap reveal in">
        <div class="between">
            <div class="stack" style="gap:8px">
                <p class="kicker">Auvergne-Rhone-Alpes</p>
                <h2 id="cin" class="h2">Les salles</h2>
            </div>
            <a href="{{ url('/cinemas') }}" class="btn ghost sm">Voir la carte</a>
        </div>

        <div class="rail" style="grid-auto-columns:clamp(240px,24vw,340px)">
            @forelse($cinemas as $cinema)
                @php $photo = $img($cinema->phoCin, $cinema->nomCin); @endphp
                <a href="{{ url('/cinemas') }}" class="poster">
                    <div class="cine-photo">
                        @if($photo)
                            <img src="{{ $photo }}" alt="Photo du cinema {{ $cinema->nomCin }}" loading="lazy" decoding="async" width="1280" height="960">
                        @else
                            <div class="poster-ph" style="height:100%;min-height:220px">
                                <div>{{ $cinema->nomCin }}<small>{{ $cinema->vilCin }}</small></div>
                            </div>
                        @endif
                    </div>
                    <span class="poster-t">{{ $cinema->nomCin }}</span>
                    <span class="poster-m">{{ $cinema->vilCin }}{{ $cinema->libTci ? ' ・ '.$cinema->libTci : '' }}</span>
                </a>
            @empty
                <p class="empty-note">Aucun cinema trouve en base. Importez le jeu de donnees SQL.</p>
            @endforelse
        </div>
    </div>
</section>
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
        <span>Projet BTS SIO ・ donnees issues de la base CineForAll</span>
    </div>
</footer>

<script>
    // Header opaque au scroll (meme comportement que le front)
    const topbar = document.getElementById('top');
    const onScroll = () => topbar.classList.toggle('solid', scrollY > 40);
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Menu mobile
    const menuBtn = document.getElementById('menuBtn');
    const mainNav = document.getElementById('mainNav');
    menuBtn?.addEventListener('click', () => {
        const open = topbar.classList.toggle('open');
        menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        menuBtn.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    });

    // Rail fleches
    const rail = document.getElementById('railFilms');
    document.getElementById('railPrev')?.addEventListener('click', () => rail?.scrollBy({ left: -rail.clientWidth * 0.8, behavior: 'smooth' }));
    document.getElementById('railNext')?.addEventListener('click', () => rail?.scrollBy({ left: rail.clientWidth * 0.8, behavior: 'smooth' }));

    // Effet hero (leger)
    const v = document.getElementById('heroVideo');
    const txt = document.getElementById('heroText');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (v && txt && !reduced) {
        let ticking = false;
        addEventListener('scroll', () => {
            if (ticking) return; ticking = true;
            requestAnimationFrame(() => {
                const p = Math.min(scrollY / innerHeight, 1);
                v.style.transform = `scale(${1 + p * 0.12})`;
                txt.style.transform = `translateY(${p * -60}px)`;
                txt.style.opacity = String(1 - p * 1.4);
                ticking = false;
            });
        }, { passive: true });
    }
</script>
</body>
</html>
