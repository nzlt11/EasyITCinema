<!doctype html>
<html lang="fr">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
    <title>{{ $film->titFil }} - CineForAll</title>
    <meta name="theme-color" content="#0C0B0B">
    <link rel="icon" href="{{ asset('front/IMG/logo.jpeg') }}">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Lilita+One&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="{{ asset('front/css/style.css') }}">
    <style>
        .poster-img img { width:100%; height:100%; object-fit:cover; display:block; }
        .poster-ph { width:100%; height:100%; min-height:260px; display:grid; place-items:center; padding:16px; background:linear-gradient(180deg,#2a2525 0%,#1a1818 100%); color:#F4EFEA; text-align:center; font-weight:700; }
        .page-pad { padding-top: calc(var(--header) + clamp(24px,4vw,48px)); }
        .meta-row { display:flex; gap:8px 16px; flex-wrap:wrap; align-items:center; color:var(--fg-2); }
        .meta-row span { display:inline-flex; align-items:center; gap:6px; }
        .seance-list { display:flex; flex-direction:column; }
        .seance-item { display:flex; justify-content:space-between; gap:16px; align-items:center; padding:14px 0; border-bottom:1px solid var(--line); }
        .seance-item:last-child { border-bottom:0; }
        .avis-item { padding:16px 0; border-bottom:1px solid var(--line); }
        .avis-item:last-child { border-bottom:0; }
        .note-badge { color: var(--gold); font-weight:700; }
        .alert-ok { padding:14px 16px; border-radius:var(--r); background: rgba(217,178,111,.12); border:1px solid rgba(217,178,111,.35); color:var(--fg); }
        .alert-err { padding:14px 16px; border-radius:var(--r); background: rgba(153,25,23,.16); border:1px solid rgba(153,25,23,.45); color:#F4EFEA; }
        .reserve-box { background:var(--surface); border:1px solid var(--line); border-radius:var(--r-lg); padding:20px; }
        .select-input { min-height:52px; width:100%; border-radius:var(--r); background:var(--ink); color:var(--fg); border:1px solid var(--line-2); padding:0 14px; }
        @media (max-width: 900px) { .film-layout { grid-template-columns: 1fr !important; } .film-poster-col { max-width: 320px; } }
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
    $poster = $img($film->affFil);
@endphp

<div class="wrap stack page-pad" style="gap:32px">
    <a href="{{ route('films') }}" class="muted" style="display:inline-flex;align-items:center;gap:8px;text-decoration:none">← Retour aux films</a>

    @if (session('reservation_success'))
        <div class="alert-ok" role="status">{{ session('reservation_success') }}</div>
    @endif
    @if ($errors->has('reservation'))
        <div class="alert-err" role="alert">{{ $errors->first('reservation') }}</div>
    @endif

    <div class="film-layout" style="display:grid;grid-template-columns:minmax(220px,340px) minmax(0,1fr);gap:32px;align-items:start">
        <div class="film-poster-col">
            <div class="poster-img" style="aspect-ratio:2/3;border-radius:var(--r);overflow:hidden;background:var(--surface-2);">
                @if($poster)
                    <img src="{{ $poster }}" alt="Affiche de {{ $film->titFil }}" width="500" height="750">
                @else
                    <div class="poster-ph">{{ $film->titFil }}</div>
                @endif
            </div>
        </div>

        <div class="stack" style="gap:20px">
            <div class="stack" style="gap:10px">
                <p class="kicker">Film</p>
                <h1 class="h1">{{ $film->titFil }}</h1>
                <div class="meta-row">
                    @if($film->dsrFil)<span>{{ \Illuminate\Support\Carbon::parse($film->dsrFil)->locale('fr')->isoFormat('D MMMM YYYY') }}</span>@endif
                    @if($film->durFil)<span>{{ $minutes($film->durFil) }}</span>@endif
                    @if($film->claFil)<span class="tag">{{ $film->claFil }}</span>@endif
                    @if(!empty($film->genres))
                        <span>{{ implode(' ・ ', $film->genres) }}</span>
                    @endif
                </div>
            </div>

            @if($film->synFil)
                <div class="stack" style="gap:10px">
                    <h2 class="h3">Synopsis</h2>
                    <p class="muted" style="line-height:1.7;max-width:70ch">{{ $film->synFil }}</p>
                </div>
            @endif

            <div class="reserve-box stack" style="gap:16px">
                <div class="stack" style="gap:6px">
                    <h2 class="h3">Reserver une seance</h2>
                    <p class="muted">Choisissez une seance et le nombre de places.</p>
                </div>

                @if($seances->count())
                    <form method="POST" action="{{ route('reservations.store') }}" class="stack" style="gap:16px">
                        @csrf
                        <input type="hidden" name="idFil" value="{{ $film->idFil }}">
                        <div class="field">
                            <label for="idSea">Seance <span class="req" aria-hidden="true">*</span></label>
                            <select id="idSea" name="idSea" class="select-input @error('idSea') is-invalid @enderror" required>
                                <option value="">Choisir une seance…</option>
                                @foreach($seances as $seance)
                                    @php
                                        $label = \Illuminate\Support\Carbon::parse($seance->datSea)->locale('fr')->isoFormat('ddd D MMM') . ' ・ ' . \Illuminate\Support\Str::of($seance->lanSea)->substr(0,5) . ' ・ ' . $seance->nomCin . ' (' . $seance->vilCin . ') ・ ' . $seance->nomSal;
                                    @endphp
                                    <option value="{{ $seance->idSea }}" {{ (string)old('idSea') === (string)$seance->idSea ? 'selected' : '' }}>
                                        {{ $label }}
                                    </option>
                                @endforeach
                            </select>
                            @error('idSea')<p class="err" role="alert">{{ $message }}</p>@enderror
                        </div>

                        <div class="field" style="max-width:220px">
                            <label for="nbpRes">Nombre de places <span class="req" aria-hidden="true">*</span></label>
                            <input id="nbpRes" name="nbpRes" type="number" min="1" max="10" value="{{ old('nbpRes', 1) }}" class="input @error('nbpRes') is-invalid @enderror" required>
                            @error('nbpRes')<p class="err" role="alert">{{ $message }}</p>@enderror
                        </div>

                        <div>
                            <button class="btn" type="submit">Reserver</button>
                        </div>
                    </form>
                @else
                    <p class="muted">Aucune seance disponible pour ce film pour le moment.</p>
                @endif
            </div>
        </div>
    </div>

    <section class="stack" style="gap:16px" aria-labelledby="seances-title">
        <div class="between" style="align-items:end">
            <div class="stack" style="gap:6px">
                <p class="kicker">Programmation</p>
                <h2 id="seances-title" class="h2" style="font-size:clamp(28px,3vw,40px)">Seances</h2>
            </div>
        </div>
        <div class="card" style="padding:8px 20px">
            @forelse($seances as $seance)
                <div class="seance-item">
                    <div class="stack" style="gap:2px">
                        <span style="font-weight:600">{{ \Illuminate\Support\Carbon::parse($seance->datSea)->locale('fr')->isoFormat('dddd D MMMM YYYY') }} ・ {{ \Illuminate\Support\Str::of($seance->lanSea)->substr(0,5) }}</span>
                        <span class="muted" style="font-size:14px">{{ $seance->nomCin }} ({{ $seance->vilCin }}) ・ {{ $seance->nomSal }}</span>
                    </div>
                    <span class="tag">Seance #{{ $seance->idSea }}</span>
                </div>
            @empty
                <p class="muted" style="padding:16px 0">Aucune seance enregistree.</p>
            @endforelse
        </div>
    </section>

    <section class="stack" style="gap:16px" aria-labelledby="avis-title">
        <div class="stack" style="gap:6px">
            <p class="kicker">Spectateurs</p>
            <h2 id="avis-title" class="h2" style="font-size:clamp(28px,3vw,40px)">Avis</h2>
            <p class="muted">
                @if($avis->count())
                    {{ $avis->count() }} avis ・ note moyenne : <span class="note-badge">{{ number_format($avgNote, 1, ',', ' ') }}/10</span>
                @else
                    Aucun avis pour ce film pour le moment.
                @endif
            </p>
        </div>
        <div class="card" style="padding:8px 20px">
            @forelse($avis as $a)
                <article class="avis-item stack" style="gap:8px">
                    <div class="between" style="align-items:center">
                        <strong>{{ trim(($a->preUti ?? '') . ' ' . ($a->nomUti ?? '')) ?: 'Utilisateur' }}</strong>
                        <span class="note-badge">{{ $a->notAvi }}/10</span>
                    </div>
                    @if($a->comAvi)
                        <p class="muted" style="line-height:1.7">{{ $a->comAvi }}</p>
                    @endif
                    @if($a->datAvi)
                        <p class="muted" style="font-size:13px">{{ \Illuminate\Support\Carbon::parse($a->datAvi)->locale('fr')->isoFormat('D MMMM YYYY') }}</p>
                    @endif
                </article>
            @empty
                <p class="muted" style="padding:16px 0">Soyez le premier a laisser un avis (fonction d’ajout d’avis a brancher ensuite si besoin).</p>
            @endforelse
        </div>
    </section>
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
        <span>Projet BTS SIO ・ donnees issues de la base CineForAll</span>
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
