<x-guest-layout>
    <x-slot name="title">Connexion</x-slot>

    <div class="wrap stack" style="gap:32px;padding-top:calc(var(--header) + clamp(32px,6vw,80px));max-width:560px">
        <div class="stack" style="gap:8px">
            <p class="kicker">Mon compte</p>
            <h1 class="h1">Connexion</h1>
            <p class="muted">Connecte-toi pour retrouver tes billets et gerer ton compte.</p>
        </div>

        <div class="chips" role="tablist" aria-label="Connexion ou inscription">
            <a href="{{ route('login') }}" class="chip" role="tab" aria-selected="true" style="text-decoration:none;display:inline-flex;align-items:center;">Connexion</a>
            <a href="{{ route('register') }}" class="chip" role="tab" aria-selected="false" style="text-decoration:none;display:inline-flex;align-items:center;">Creer un compte</a>
        </div>

        @if (session('status'))
            <div class="alert-status" role="status">{{ session('status') }}</div>
        @endif

        <form class="card stack" style="gap:20px" method="POST" action="{{ route('login') }}" novalidate>
            @csrf

            <div class="field">
                <label for="email">Adresse e-mail <span class="req" aria-hidden="true">*</span></label>
                <input id="email"
                       class="input @error('email') is-invalid @enderror"
                       type="email"
                       name="email"
                       value="{{ old('email') }}"
                       required
                       autofocus
                       autocomplete="username"
                       autocapitalize="none"
                       inputmode="email"
                       placeholder="prenom.nom@mail.fr">
                @error('email')
                    <p class="err" role="alert">{{ $message }}</p>
                @enderror
            </div>

            <div class="field">
                <label for="password">Mot de passe <span class="req" aria-hidden="true">*</span></label>
                <div class="pw">
                    <input id="password"
                           class="input @error('password') is-invalid @enderror"
                           type="password"
                           name="password"
                           required
                           autocomplete="current-password">
                    <button type="button" class="pw-toggle" data-toggle-password="password" aria-label="Afficher le mot de passe">
                        <svg class="eye-open" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.7"/>
                        </svg>
                        <svg class="eye-off" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:none">
                            <path d="M3 3l18 18"/><path d="M10.6 10.7a2 2 0 1 0 2.8 2.8"/><path d="M9.5 5.1A11.4 11.4 0 0 1 12 4.8c6.5 0 10 7.2 10 7.2a15.6 15.6 0 0 1-3.8 4.7M6.2 6.3C2.8 8.2 2 12 2 12s3.5 7.2 10 7.2c1.7 0 3.2-.5 4.5-1.1"/>
                        </svg>
                    </button>
                </div>
                @error('password')
                    <p class="err" role="alert">{{ $message }}</p>
                @enderror
            </div>

            <div class="auth-actions">
                @if (Route::has('password.request'))
                    <a class="link-muted" href="{{ route('password.request') }}">Mot de passe oublie ?</a>
                @else
                    <span></span>
                @endif
            </div>

            <button class="btn full" type="submit">Se connecter</button>
        </form>

        <p class="muted" style="text-align:center;">
            Pas encore de compte ?
            <a class="link-muted" href="{{ route('register') }}">Creer un compte</a>
        </p>
    </div>
</x-guest-layout>
