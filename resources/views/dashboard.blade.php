<x-guest-layout>
    <x-slot name="title">Mon compte</x-slot>

    @php
        $user = auth()->user();
    @endphp

    <div class="wrap stack" style="gap:32px;padding-top:calc(var(--header) + clamp(24px,5vw,56px));max-width:860px">
        <div class="stack" style="gap:8px">
            <p class="kicker">Mon compte</p>
            <h1 class="h1">Bonjour {{ $user->preUti ?: ($user->name ?? 'vous') }}</h1>
            <p class="muted">Gerez vos informations personnelles et la securite de votre compte.</p>
        </div>

        @if($user->isAdmin())
            <section class="card stack" style="gap:12px">
                <div class="stack" style="gap:6px">
                    <h2 class="h3">Administration</h2>
                    <p class="muted">Vous êtes administrateur. Vous pouvez gérer les comptes utilisateurs.</p>
                </div>
                <div>
                    <a class="btn" href="{{ route('admin.users.index') }}">Gérer les utilisateurs</a>
                </div>
            </section>
        @endif

        @if (session('status') === 'profile-updated')
            <div class="alert-status" role="status">Vos informations ont ete enregistrees.</div>
        @endif
        @if (session('status') === 'password-updated')
            <div class="alert-status" role="status">Votre mot de passe a ete mis a jour.</div>
        @endif

        <section class="card stack" style="gap:20px">
            <div class="stack" style="gap:6px">
                <h2 class="h3">Informations du compte</h2>
                <p class="muted">Mettez a jour votre nom, prenom, adresse e-mail et telephone.</p>
            </div>

            <form method="post" action="{{ route('profile.update') }}" class="stack" style="gap:16px">
                @csrf
                @method('patch')

                <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px">
                    <div class="field">
                        <label for="preUti">Prenom <span class="req" aria-hidden="true">*</span></label>
                        <input id="preUti" name="preUti" class="input @error('preUti') is-invalid @enderror" type="text" value="{{ old('preUti', $user->preUti) }}" required autocomplete="given-name">
                        @error('preUti')<p class="err" role="alert">{{ $message }}</p>@enderror
                    </div>

                    <div class="field">
                        <label for="nomUti">Nom <span class="req" aria-hidden="true">*</span></label>
                        <input id="nomUti" name="nomUti" class="input @error('nomUti') is-invalid @enderror" type="text" value="{{ old('nomUti', $user->nomUti) }}" required autocomplete="family-name">
                        @error('nomUti')<p class="err" role="alert">{{ $message }}</p>@enderror
                    </div>
                </div>

                <div class="field">
                    <label for="emaUti">Adresse e-mail <span class="req" aria-hidden="true">*</span></label>
                    <input id="emaUti" name="emaUti" class="input @error('emaUti') is-invalid @enderror" type="email" value="{{ old('emaUti', $user->emaUti) }}" required autocomplete="username" autocapitalize="none">
                    @error('emaUti')<p class="err" role="alert">{{ $message }}</p>@enderror
                </div>

                <div class="field">
                    <label for="telUti">Telephone <span class="muted" style="font-weight:400">(optionnel)</span></label>
                    <input id="telUti" name="telUti" class="input @error('telUti') is-invalid @enderror" type="tel" value="{{ old('telUti', $user->telUti) }}" autocomplete="tel" inputmode="tel" placeholder="06 12 34 56 78">
                    @error('telUti')<p class="err" role="alert">{{ $message }}</p>@enderror
                </div>

                <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap">
                    <button class="btn" type="submit">Enregistrer</button>
                </div>
            </form>
        </section>

        <section class="card stack" style="gap:20px">
            <div class="stack" style="gap:6px">
                <h2 class="h3">Changer le mot de passe</h2>
                <p class="muted">Utilisez un mot de passe suffisamment long pour securiser votre compte.</p>
            </div>

            <form method="post" action="{{ route('password.update') }}" class="stack" style="gap:16px">
                @csrf
                @method('put')

                <div class="field">
                    <label for="update_password_current_password">Mot de passe actuel <span class="req" aria-hidden="true">*</span></label>
                    <div class="pw">
                        <input id="update_password_current_password" name="current_password" class="input @error('current_password', 'updatePassword') is-invalid @enderror" type="password" autocomplete="current-password">
                        <button type="button" class="pw-toggle" data-toggle-password="update_password_current_password" aria-label="Afficher le mot de passe">
                            <svg class="eye-open" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.7"/></svg>
                            <svg class="eye-off" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:none"><path d="M3 3l18 18"/><path d="M10.6 10.7a2 2 0 1 0 2.8 2.8"/><path d="M9.5 5.1A11.4 11.4 0 0 1 12 4.8c6.5 0 10 7.2 10 7.2a15.6 15.6 0 0 1-3.8 4.7M6.2 6.3C2.8 8.2 2 12 2 12s3.5 7.2 10 7.2c1.7 0 3.2-.5 4.5-1.1"/></svg>
                        </button>
                    </div>
                    @error('current_password', 'updatePassword')<p class="err" role="alert">{{ $message }}</p>@enderror
                </div>

                <div class="field">
                    <label for="update_password_password">Nouveau mot de passe <span class="req" aria-hidden="true">*</span></label>
                    <div class="pw">
                        <input id="update_password_password" name="password" class="input @error('password', 'updatePassword') is-invalid @enderror" type="password" autocomplete="new-password" minlength="8">
                        <button type="button" class="pw-toggle" data-toggle-password="update_password_password" aria-label="Afficher le mot de passe">
                            <svg class="eye-open" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.7"/></svg>
                            <svg class="eye-off" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:none"><path d="M3 3l18 18"/><path d="M10.6 10.7a2 2 0 1 0 2.8 2.8"/><path d="M9.5 5.1A11.4 11.4 0 0 1 12 4.8c6.5 0 10 7.2 10 7.2a15.6 15.6 0 0 1-3.8 4.7M6.2 6.3C2.8 8.2 2 12 2 12s3.5 7.2 10 7.2c1.7 0 3.2-.5 4.5-1.1"/></svg>
                        </button>
                    </div>
                    <p class="hint">8 caracteres minimum.</p>
                    @error('password', 'updatePassword')<p class="err" role="alert">{{ $message }}</p>@enderror
                </div>

                <div class="field">
                    <label for="update_password_password_confirmation">Confirmer le nouveau mot de passe <span class="req" aria-hidden="true">*</span></label>
                    <div class="pw">
                        <input id="update_password_password_confirmation" name="password_confirmation" class="input" type="password" autocomplete="new-password" minlength="8">
                        <button type="button" class="pw-toggle" data-toggle-password="update_password_password_confirmation" aria-label="Afficher le mot de passe">
                            <svg class="eye-open" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.7"/></svg>
                            <svg class="eye-off" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:none"><path d="M3 3l18 18"/><path d="M10.6 10.7a2 2 0 1 0 2.8 2.8"/><path d="M9.5 5.1A11.4 11.4 0 0 1 12 4.8c6.5 0 10 7.2 10 7.2a15.6 15.6 0 0 1-3.8 4.7M6.2 6.3C2.8 8.2 2 12 2 12s3.5 7.2 10 7.2c1.7 0 3.2-.5 4.5-1.1"/></svg>
                        </button>
                    </div>
                </div>

                <div>
                    <button class="btn" type="submit">Mettre a jour le mot de passe</button>
                </div>
            </form>
        </section>

        <section class="card stack" style="gap:20px;border:1px solid rgba(153,25,23,.35)">
            <div class="stack" style="gap:6px">
                <h2 class="h3">Supprimer le compte</h2>
                <p class="muted">Cette action est definitive. Toutes les donnees liees a ce compte seront supprimees.</p>
            </div>

            <details>
                <summary class="btn ghost" style="width:fit-content;cursor:pointer;list-style:none">Supprimer mon compte</summary>
                <form method="post" action="{{ route('profile.destroy') }}" class="stack" style="gap:16px;margin-top:16px">
                    @csrf
                    @method('delete')

                    <div class="field">
                        <label for="delete_password">Confirmez avec votre mot de passe <span class="req" aria-hidden="true">*</span></label>
                        <div class="pw">
                            <input id="delete_password" name="password" class="input @error('password', 'userDeletion') is-invalid @enderror" type="password" autocomplete="current-password" placeholder="Mot de passe">
                            <button type="button" class="pw-toggle" data-toggle-password="delete_password" aria-label="Afficher le mot de passe">
                                <svg class="eye-open" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.7"/></svg>
                                <svg class="eye-off" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:none"><path d="M3 3l18 18"/><path d="M10.6 10.7a2 2 0 1 0 2.8 2.8"/><path d="M9.5 5.1A11.4 11.4 0 0 1 12 4.8c6.5 0 10 7.2 10 7.2a15.6 15.6 0 0 1-3.8 4.7M6.2 6.3C2.8 8.2 2 12 2 12s3.5 7.2 10 7.2c1.7 0 3.2-.5 4.5-1.1"/></svg>
                            </button>
                        </div>
                        @error('password', 'userDeletion')<p class="err" role="alert">{{ $message }}</p>@enderror
                    </div>

                    <div style="display:flex;gap:12px;flex-wrap:wrap">
                        <button class="btn" type="submit" style="background:#7E1412">Confirmer la suppression</button>
                    </div>
                </form>
            </details>
        </section>

        <div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:space-between;align-items:center">
            <a class="btn ghost" href="{{ url('/films') }}">Retour aux films</a>
            <form method="POST" action="{{ route('logout') }}">
                @csrf
                <button class="btn ghost" type="submit">Se deconnecter</button>
            </form>
        </div>
    </div>

    <style>
        @media (max-width: 767px) {
            .account-grid-2 { grid-template-columns: 1fr !important; }
        }
    </style>
</x-guest-layout>
