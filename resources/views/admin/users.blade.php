<x-guest-layout>
    <x-slot name="title">Gestion des utilisateurs</x-slot>

    <div class="wrap stack" style="gap:24px;padding-top:calc(var(--header) + clamp(24px,5vw,56px));max-width:1100px">
        <div class="between" style="align-items:flex-end;gap:16px;flex-wrap:wrap">
            <div class="stack" style="gap:8px">
                <p class="kicker">Administration</p>
                <h1 class="h1">Utilisateurs</h1>
                <p class="muted">Consultez les comptes et supprimez un utilisateur si nécessaire.</p>
            </div>
            <a class="btn ghost" href="{{ route('dashboard') }}">Retour au compte</a>
        </div>

        @if (session('admin_status'))
            <div class="alert-status" role="status">{{ session('admin_status') }}</div>
        @endif
        @if (session('admin_error'))
            <div class="alert-status" role="alert" style="border-color:rgba(153,25,23,.45);background:rgba(153,25,23,.12)">{{ session('admin_error') }}</div>
        @endif
        @if (!empty($error))
            <div class="alert-status" role="alert" style="border-color:rgba(153,25,23,.45);background:rgba(153,25,23,.12)">{{ $error }}</div>
        @endif

        <section class="card stack" style="gap:16px;overflow:auto">
            <div class="between" style="gap:12px;flex-wrap:wrap">
                <h2 class="h3" style="font-size:28px">Liste des comptes</h2>
                <span class="muted">{{ $users->count() }} utilisateur{{ $users->count() > 1 ? 's' : '' }}</span>
            </div>

            <div style="overflow:auto">
                <table style="width:100%;border-collapse:collapse;min-width:760px">
                    <thead>
                        <tr style="text-align:left;border-bottom:1px solid var(--line)">
                            <th style="padding:12px 8px">ID</th>
                            <th style="padding:12px 8px">Nom</th>
                            <th style="padding:12px 8px">E-mail</th>
                            <th style="padding:12px 8px">Téléphone</th>
                            <th style="padding:12px 8px">Rôle</th>
                            <th style="padding:12px 8px">Inscription</th>
                            <th style="padding:12px 8px">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        @forelse($users as $u)
                            @php
                                $isSelf = (int) ($u->idUti ?? 0) === (int) (auth()->user()->idUti ?? auth()->id());
                                $isAdmin = (bool) ($u->staUti ?? false);
                            @endphp
                            <tr style="border-bottom:1px solid var(--line);vertical-align:middle">
                                <td style="padding:12px 8px" class="muted">#{{ $u->idUti }}</td>
                                <td style="padding:12px 8px">
                                    <div style="font-weight:600">{{ trim(($u->preUti ?? '').' '.($u->nomUti ?? '')) ?: '—' }}</div>
                                    @if($isSelf)<div class="muted" style="font-size:13px">Votre compte</div>@endif
                                </td>
                                <td style="padding:12px 8px">{{ $u->emaUti ?? '—' }}</td>
                                <td style="padding:12px 8px" class="muted">{{ $u->telUti ?: '—' }}</td>
                                <td style="padding:12px 8px">
                                    @if($isAdmin)
                                        <span class="tag" style="display:inline-block">Administrateur</span>
                                    @else
                                        <span class="muted">Utilisateur</span>
                                    @endif
                                </td>
                                <td style="padding:12px 8px" class="muted">
                                    {{ !empty($u->dinUti) ? \Illuminate\Support\Carbon::parse($u->dinUti)->locale('fr')->isoFormat('D MMM YYYY') : '—' }}
                                </td>
                                <td style="padding:12px 8px">
                                    @if($isSelf)
                                        <span class="muted" style="font-size:14px">—</span>
                                    @else
                                        <form method="POST" action="{{ route('admin.users.destroy', $u->idUti) }}" onsubmit="return confirm('Supprimer cet utilisateur ? Cette action est définitive.');">
                                            @csrf
                                            @method('DELETE')
                                            <button type="submit" class="btn ghost sm" style="border-color:rgba(153,25,23,.45);color:#f2caca">Supprimer</button>
                                        </form>
                                    @endif
                                </td>
                            </tr>
                        @empty
                            <tr>
                                <td colspan="7" style="padding:18px 8px" class="muted">Aucun utilisateur trouvé.</td>
                            </tr>
                        @endforelse
                    </tbody>
                </table>
            </div>
        </section>
    </div>
</x-guest-layout>
