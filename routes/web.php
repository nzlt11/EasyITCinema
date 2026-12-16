<?php

use App\Http\Controllers\ProfileController;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Schema;

Route::get('/test', function () {
    try {
        DB::connection()->getPdo();
        return 'Connexion réussie à ' . DB::connection()->getDatabaseName();
    } catch (\Exception $e) {
        return 'Échec de connexion a la bdd : ' . $e->getMessage();
    }
});

Route::get('/dashboard', function () {
    return view('dashboard');
})->middleware(['auth', 'verified'])->name('dashboard');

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

            // Fallback pour la démo si aucune séance future : montrer la prochaine séance du jeu de données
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
        // La page reste affichable même si la base n'est pas disponible.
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

Route::get('/menu', function () {
    return view('menu');
})->middleware(['auth', 'verified'])->name('menu');

Route::get('/films', function () {
    $selectedGenre = request('genre', 'Tous');
    $tri = request('tri', 'sortie');

    $films = collect();
    $genres = collect(['Tous']);

    try {
        if (Schema::hasTable('Film')) {
            $query = DB::table('Film')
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
                ->groupBy('Film.idFil', 'Film.titFil', 'Film.synFil', 'Film.dsrFil', 'Film.durFil', 'Film.claFil', 'Film.teaFil', 'Film.affFil');

            $films = $query->get()->map(function ($film) {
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
                'note' => $films->sortByDesc('dsrFil')->values(), // pas de note en BDD: fallback sortie
                default => $films->sortByDesc('dsrFil')->values(),
            };
        }
    } catch (\Throwable $e) {
        // Page affichable même sans BDD.
    }

    return view('films', [
        'films' => $films,
        'genres' => $genres,
        'selectedGenre' => $selectedGenre,
        'tri' => $tri,
    ]);
});

Route::get('/cinemas', function () {
    $cinemas = collect();

    try {
        if (Schema::hasTable('Cinema')) {
            $cinemas = DB::table('Cinema')
                ->leftJoin('TypeCinema', 'Cinema.idTci', '=', 'TypeCinema.idTci')
                ->select(
                    'Cinema.idCin',
                    'Cinema.nomCin',
                    'Cinema.adrCin',
                    'Cinema.cpoCin',
                    'Cinema.vilCin',
                    'Cinema.telCin',
                    'Cinema.emaCin',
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
    } catch (\Throwable $e) {
        // Page affichable même sans BDD.
    }

    return view('cinemas', [
        'cinemas' => $cinemas,
    ]);
});

Route::get('/acteurs', function () {
    return 'acteurs';
});

Route::get('/realisateurs', function () {
    return 'realisateurs';
});

require __DIR__.'/auth.php';
