<!DOCTYPE html>
<html lang="fr">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="csrf-token" content="{{ csrf_token() }}">

        <title>{{ $title ?? 'Mon compte' }} - CineForAll</title>
        <meta name="theme-color" content="#0C0B0B">
        <link rel="icon" href="{{ asset('front/IMG/logo.jpeg') }}">

        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=Lilita+One&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
        <link rel="stylesheet" href="{{ asset('front/css/style.css') }}">

        <style>
            /* Ajustements légers pour l'intégration Laravel */
            .auth-page { min-height: 100dvh; padding-bottom: 48px; }
            .auth-top {
                position: fixed; inset: 0 0 auto 0; z-index: 50; height: var(--header);
                display: flex; align-items: center;
                background: rgba(12, 11, 11, .86);
                backdrop-filter: blur(16px) saturate(140%);
                -webkit-backdrop-filter: blur(16px) saturate(140%);
                border-bottom: 1px solid var(--line);
            }
            .auth-top .wrap { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
            .auth-top .brand { text-decoration: none; }
            .auth-card { background: var(--surface); border-radius: var(--r-lg); padding: clamp(20px, 2.4vw, 32px); }
            .auth-card .err { display: block; }
            .auth-card .err:empty { display: none; }
            .alert-status {
                padding: 14px 16px; border-radius: var(--r); font-size: 15px;
                background: rgba(217, 178, 111, .12); border: 1px solid rgba(217, 178, 111, .35); color: var(--fg);
            }
            .input.is-invalid { border-color: var(--brand-hi); }
            .link-muted { color: var(--fg-2); text-decoration: underline; text-underline-offset: 3px; }
            .link-muted:hover { color: var(--fg); }
            .auth-actions { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; margin-top: 8px; }
            .pw-toggle {
                position: absolute; right: 5px; top: 5px; width: 44px; height: 44px; border: 0;
                background: transparent; color: var(--fg-2); border-radius: 999px;
                display: grid; place-items: center; cursor: pointer;
            }
            .pw-toggle:hover { color: var(--fg); background: rgba(244,239,234,.06); }
            .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
        </style>
    </head>
    <body class="auth-page">
        <header class="auth-top">
            <div class="wrap">
                <a class="brand" href="{{ url('/') }}" aria-label="CineForAll - Accueil">
                    <img class="brand-logo" src="{{ asset('front/IMG/logo.jpeg') }}" alt="" width="44" height="44">
                    <span class="brand-name">CineForAll</span>
                </a>
                <a class="btn ghost sm" href="{{ url('/') }}">Accueil</a>
            </div>
        </header>

        <main id="main" tabindex="-1">
            {{ $slot }}
        </main>

        <script>
            document.querySelectorAll('[data-toggle-password]').forEach(function (btn) {
                btn.addEventListener('click', function () {
                    var input = document.getElementById(btn.getAttribute('data-toggle-password'));
                    if (!input) return;
                    var show = input.type === 'password';
                    input.type = show ? 'text' : 'password';
                    btn.setAttribute('aria-label', show ? 'Masquer le mot de passe' : 'Afficher le mot de passe');
                    btn.querySelector('.eye-open').style.display = show ? 'none' : '';
                    btn.querySelector('.eye-off').style.display = show ? '' : 'none';
                });
            });
        </script>
    </body>
</html>
