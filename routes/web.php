<?php

use App\Http\Controllers\ProfileController;
use Illuminate\Support\Facades\Route;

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
    return view('welcome');
});

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

Route::get('/menu', function () {
    return view('menu');
})->middleware(['auth', 'verified'])->name('menu');

Route::get('/cinemas', function () {
    return 'cinemas';
});

Route::get('/films', function () {
    return 'films';
});

Route::get('/acteurs', function () {
    return 'acteurs';
});

Route::get('/realisateurs', function () {
    return 'realisateurs';
});

require __DIR__.'/auth.php';
