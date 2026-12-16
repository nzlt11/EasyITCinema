<?php

use App\Http\Controllers\AdminUserController;
use App\Http\Controllers\ProfileController;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Schema;

Route::get('/test', function () {
    try {
        DB::connection()->getPdo();
        return 'Connexion reussie a ' . DB::connection()->getDatabaseName();
    } catch (\Exception $e) {
        return 'Echec de connexion a la bdd : ' . $e->getMessage();
    }
});

Route::get('/dashboard', function () {
    return view('dashboard');
})->middleware(['auth'])->name('dashboard');

Route::get('/', function () {
    $films = collect();
    $cinemas = collect();
    $nextSession = null;
    $todaySessionsCount = 0;

    try {
        if (Schema::hasTable('Film')) {
            $films = DB::table('Film')
                ->leftJoin('Concerne', 'Film.idFil', '=', 'Concerne.idFil')
                ->leftJoin('Genre', 'Genre.idGen', '=', 'Concerne.idGen')
                ->select(
                    'Film.idFil',
                    'Film.titFil',
                    'Film.synFil',
                    'Film.dsrFil',
                    'Film.durFil',
                    'Film.claFil',
                    'Film.teaFil',
                    'Film.affFil',
                    DB::raw("GROUP_CONCAT(DISTINCT Genre.nomGen ORDER BY Genre.nomGen SEPARATOR ', ') as genres")
                )
                ->groupBy('Film.idFil', 'Film.titFil', 'Film.synFil', 'Film.dsrFil', 'Film.durFil', 'Film.claFil', 'Film.teaFil', 'Film.affFil')
                ->orderByDesc('Film.dsrFil')
                ->get()
                ->map(function ($film) {
                    $film->genres = $film->genres ? explode(', ', $film->genres) : [];
                    return $film;
                });
        }

        if (Schema::hasTable('Cinema')) {
            $cinemas = DB::table('Cinema')
                ->leftJoin('TypeCinema', 'Cinema.idTci', '=', 'TypeCinema.idTci')
                ->select(
                    'Cinema.idCin',
                    'Cinema.nomCin',
                    'Cinema.adrCin',
                    'Cinema.cpoCin',
                    'Cinema.vilCin',
                    'Cinema.latCin',
                    'Cinema.lonCin',
                    'Cinema.phoCin',
                    'Cinema.accCin',
                    'Cinema.pmrCin',
                    'TypeCinema.libTci'
                )
                ->orderBy('Cinema.vilCin')
                ->orderBy('Cinema.nomCin')
                ->get();
        }

        if (Schema::hasTable('Seance')) {
            $today = Carbon::today()->toDateString();
            $now = Carbon::now()->format('H:i:s');

            $todaySessionsCount = DB::table('Seance')
                ->whereDate('datSea', $today)
                ->count();

            $nextSession = DB::table('Seance')
                ->join('Film', 'Film.idFil', '=', 'Seance.idFil')
                ->join('Salle', 'Salle.idSal', '=', 'Seance.idSal')
                ->join('Cinema', 'Cinema.idCin', '=', 'Salle.idCin')
                ->select(
                    'Seance.idSea',
                    'Seance.datSea',
                    'Seance.lanSea',
                    'Film.idFil',
                    'Film.titFil',
                    'Film.affFil',
                    'Film.durFil',
                    'Salle.nomSal',
                    'Cinema.idCin',
                    'Cinema.nomCin',
                    'Cinema.vilCin'
                )
                ->where(function ($q) use ($today, $now) {
                    $q->whereDate('datSea', '>', $today)
                        ->orWhere(function ($q2) use ($today, $now) {
                            $q2->whereDate('datSea', $today)->whereTime('lanSea', '>=', $now);
                        });
                })
                ->orderBy('Seance.datSea')
                ->orderBy('Seance.lanSea')
                ->first();

            if (!$nextSession) {
                $nextSession = DB::table('Seance')
                    ->join('Film', 'Film.idFil', '=', 'Seance.idFil')
                    ->join('Salle', 'Salle.idSal', '=', 'Seance.idSal')
                    ->join('Cinema', 'Cinema.idCin', '=', 'Salle.idCin')
                    ->select(
                        'Seance.idSea',
                        'Seance.datSea',
                        'Seance.lanSea',
                        'Film.idFil',
                        'Film.titFil',
                        'Film.affFil',
                        'Film.durFil',
                        'Salle.nomSal',
                        'Cinema.idCin',
                        'Cinema.nomCin',
                        'Cinema.vilCin'
                    )
                    ->orderBy('Seance.datSea')
                    ->orderBy('Seance.lanSea')
                    ->first();
            }
        }
    } catch (\Throwable $e) {
        // La page reste affichable meme si la base n'est pas disponible.
    }

    $featuredFilms = $films->take(10);
    $topFilms = $films->sortByDesc('dsrFil')->take(3)->values();
    $nearCinemas = $cinemas->take(3);

    return view('welcome', [
        'films' => $films,
        'featuredFilms' => $featuredFilms,
        'topFilms' => $topFilms,
        'cinemas' => $cinemas,
        'nearCinemas' => $nearCinemas,
        'nextSession' => $nextSession,
        'todaySessionsCount' => $todaySessionsCount,
    ]);
});

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

Route::middleware(['auth', 'admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/utilisateurs', [AdminUserController::class, 'index'])->name('users.index');
    Route::delete('/utilisateurs/{idUti}', [AdminUserController::class, 'destroy'])->name('users.destroy');
});

Route::get('/menu', function () {
    return view('menu');
})->middleware(['auth', 'verified'])->name('menu');

Route::middleware('auth')->group(function () {
    Route::get('/films', function () {
        $selectedGenre = request('genre', 'Tous');
        $tri = request('tri', 'sortie');

        $films = collect();
        $genres = collect(['Tous']);

        try {
            if (Schema::hasTable('Film')) {
                $films = DB::table('Film')
                    ->leftJoin('Concerne', 'Film.idFil', '=', 'Concerne.idFil')
                    ->leftJoin('Genre', 'Genre.idGen', '=', 'Concerne.idGen')
                    ->select(
                        'Film.idFil',
                        'Film.titFil',
                        'Film.synFil',
                        'Film.dsrFil',
                        'Film.durFil',
                        'Film.claFil',
                        'Film.teaFil',
                        'Film.affFil',
                        DB::raw("GROUP_CONCAT(DISTINCT Genre.nomGen ORDER BY Genre.nomGen SEPARATOR ', ') as genres")
                    )
                    ->groupBy('Film.idFil', 'Film.titFil', 'Film.synFil', 'Film.dsrFil', 'Film.durFil', 'Film.claFil', 'Film.teaFil', 'Film.affFil')
                    ->get()
                    ->map(function ($film) {
                        $film->genres = $film->genres ? explode(', ', $film->genres) : [];
                        return $film;
                    });

                $allGenres = $films->flatMap(fn ($f) => $f->genres)->filter()->unique()->sort()->values();
                $genres = collect(['Tous'])->merge($allGenres);

                if ($selectedGenre !== 'Tous') {
                    $films = $films->filter(fn ($f) => in_array($selectedGenre, $f->genres, true))->values();
                }

                $films = match ($tri) {
                    'titre' => $films->sortBy('titFil', SORT_NATURAL | SORT_FLAG_CASE)->values(),
                    'duree' => $films->sortBy('durFil')->values(),
                    'note' => $films->sortByDesc('dsrFil')->values(),
                    default => $films->sortByDesc('dsrFil')->values(),
                };
            }
        } catch (\Throwable $e) {
        }

        return view('films', [
            'films' => $films,
            'genres' => $genres,
            'selectedGenre' => $selectedGenre,
            'tri' => $tri,
        ]);
    })->name('films');

    Route::get('/films/{id}', function (int $id) {
        $film = null;
        $seances = collect();
        $avis = collect();
        $avgNote = null;

        try {
            if (Schema::hasTable('Film')) {
                $film = DB::table('Film')
                    ->leftJoin('Concerne', 'Film.idFil', '=', 'Concerne.idFil')
                    ->leftJoin('Genre', 'Genre.idGen', '=', 'Concerne.idGen')
                    ->select(
                        'Film.idFil', 'Film.titFil', 'Film.synFil', 'Film.dsrFil', 'Film.durFil', 'Film.claFil', 'Film.teaFil', 'Film.affFil',
                        DB::raw("GROUP_CONCAT(DISTINCT Genre.nomGen ORDER BY Genre.nomGen SEPARATOR ', ') as genres")
                    )
                    ->where('Film.idFil', $id)
                    ->groupBy('Film.idFil', 'Film.titFil', 'Film.synFil', 'Film.dsrFil', 'Film.durFil', 'Film.claFil', 'Film.teaFil', 'Film.affFil')
                    ->first();

                if ($film) {
                    $film->genres = $film->genres ? explode(', ', $film->genres) : [];
                }
            }

            if ($film && Schema::hasTable('Seance')) {
                $seances = DB::table('Seance')
                    ->join('Salle', 'Salle.idSal', '=', 'Seance.idSal')
                    ->join('Cinema', 'Cinema.idCin', '=', 'Salle.idCin')
                    ->select('Seance.idSea', 'Seance.datSea', 'Seance.lanSea', 'Salle.nomSal', 'Cinema.nomCin', 'Cinema.vilCin')
                    ->where('Seance.idFil', $id)
                    ->orderBy('Seance.datSea')
                    ->orderBy('Seance.lanSea')
                    ->get();
            }

            if ($film && Schema::hasTable('Avis')) {
                $avis = DB::table('Avis')
                    ->leftJoin('utilisateur', 'utilisateur.idUti', '=', 'Avis.idUti')
                    ->select('Avis.idAvi', 'Avis.notAvi', 'Avis.comAvi', 'Avis.datAvi', 'utilisateur.preUti', 'utilisateur.nomUti')
                    ->where('Avis.idFil', $id)
                    ->orderByDesc('Avis.datAvi')
                    ->get();
                $avgNote = $avis->count() ? round($avis->avg('notAvi'), 1) : null;
            }
        } catch (\Throwable $e) {
        }

        abort_if(!$film, 404);

        return view('film', [
            'film' => $film,
            'seances' => $seances,
            'avis' => $avis,
            'avgNote' => $avgNote,
        ]);
    })->name('films.show');

    Route::post('/reservations', function () {
        $data = request()->validate([
            'idSea' => ['required', 'integer'],
            'nbpRes' => ['required', 'integer', 'min:1', 'max:10'],
        ], [
            'idSea.required' => 'Veuillez choisir une seance.',
            'nbpRes.required' => 'Veuillez indiquer le nombre de places.',
            'nbpRes.min' => 'Il faut au moins 1 place.',
            'nbpRes.max' => 'Maximum 10 places par reservation.',
        ]);

        try {
            $seance = DB::table('Seance')
                ->join('Salle', 'Salle.idSal', '=', 'Seance.idSal')
                ->join('Film', 'Film.idFil', '=', 'Seance.idFil')
                ->select('Seance.idSea', 'Seance.idFil', 'Salle.capSal', 'Film.titFil')
                ->where('Seance.idSea', $data['idSea'])
                ->first();

            if (!$seance) {
                return back()->withErrors(['idSea' => 'Seance introuvable.'])->withInput();
            }

            $prixUnitaire = 10.50;
            if (Schema::hasTable('Tarif')) {
                $tarif = DB::table('Tarif')->where('idTar', 1)->value('priTar');
                if ($tarif !== null) $prixUnitaire = (float) $tarif;
            }

            $placesDejaReservees = 0;
            if (Schema::hasTable('Reservation')) {
                $placesDejaReservees = (int) DB::table('Reservation')
                    ->where('idSea', $seance->idSea)
                    ->whereIn('staRes', ['CONFIRMEE', 'EN_ATTENTE'])
                    ->sum('nbpRes');
            }

            $placesRestantes = max(0, ((int) $seance->capSal) - $placesDejaReservees);
            if ((int) $data['nbpRes'] > $placesRestantes) {
                return back()->withErrors(['nbpRes' => "Il ne reste que {$placesRestantes} place(s) pour cette seance."])->withInput();
            }

            $id = DB::table('Reservation')->insertGetId([
                'codRes' => 'CFA-' . strtoupper(substr(bin2hex(random_bytes(4)), 0, 8)),
                'datRes' => now(),
                'expRes' => now()->addMinutes(15),
                'staRes' => 'CONFIRMEE',
                'nbpRes' => (int) $data['nbpRes'],
                'priRes' => $prixUnitaire * (int) $data['nbpRes'],
                'sesRes' => (string) session()->getId(),
                'idSea' => $seance->idSea,
                'idUti' => auth()->user()->idUti ?? auth()->id(),
            ]);

            return redirect()->route('films.show', $seance->idFil)->with('reservation_success', "Reservation confirmee (n�� {$id}) pour \"{$seance->titFil}\".");
        } catch (\Throwable $e) {
            return back()->withErrors(['reservation' => "Impossible d'enregistrer la reservation : " . $e->getMessage()])->withInput();
        }
    })->name('reservations.store');

    Route::get('/cinemas', function () {
        $cinemas = collect();

        try {
            if (Schema::hasTable('Cinema')) {
                $cinemas = DB::table('Cinema')
                    ->leftJoin('TypeCinema', 'Cinema.idTci', '=', 'TypeCinema.idTci')
                    ->select(
                        'Cinema.idCin', 'Cinema.nomCin', 'Cinema.adrCin', 'Cinema.cpoCin', 'Cinema.vilCin',
                        'Cinema.telCin', 'Cinema.emaCin', 'Cinema.latCin', 'Cinema.lonCin', 'Cinema.phoCin',
                        'Cinema.accCin', 'Cinema.pmrCin', 'TypeCinema.libTci'
                    )
                    ->orderBy('Cinema.vilCin')
                    ->orderBy('Cinema.nomCin')
                    ->get();
            }
        } catch (\Throwable $e) {
        }

        return view('cinemas', [
            'cinemas' => $cinemas,
        ]);
    })->name('cinemas');
});

Route::get('/acteurs', function () {
    return 'acteurs';
});

Route::get('/realisateurs', function () {
    return 'realisateurs';
});

require __DIR__.'/auth.php';
