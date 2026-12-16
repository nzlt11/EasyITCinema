<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\View\View;

class AdminUserController extends Controller
{
    public function index(Request $request): View
    {
        abort_unless($request->user()?->isAdmin(), 403);

        $users = collect();
        $error = null;

        try {
            if (Schema::hasTable('utilisateur')) {
                $users = DB::table('utilisateur')
                    ->select('idUti', 'preUti', 'nomUti', 'emaUti', 'telUti', 'staUti', 'dinUti')
                    ->orderByDesc('staUti')
                    ->orderBy('nomUti')
                    ->orderBy('preUti')
                    ->get();
            } else {
                $error = "La table utilisateur est introuvable.";
            }
        } catch (\Throwable $e) {
            $error = "Impossible de charger les utilisateurs : " . $e->getMessage();
        }

        return view('admin.users', [
            'users' => $users,
            'error' => $error,
        ]);
    }

    public function destroy(Request $request, int $idUti): RedirectResponse
    {
        abort_unless($request->user()?->isAdmin(), 403);

        $currentId = (int) ($request->user()->idUti ?? $request->user()->getAuthIdentifier());

        if ($idUti === $currentId) {
            return back()->with('admin_error', "Vous ne pouvez pas supprimer votre propre compte depuis cette page.");
        }

        try {
            $target = DB::table('utilisateur')->where('idUti', $idUti)->first();
            if (!$target) {
                return back()->with('admin_error', "Utilisateur introuvable.");
            }

            DB::transaction(function () use ($idUti) {
                // Nettoyage des dependances (contraintes FK selon le schema du projet)
                if (Schema::hasTable('Reservation')) {
                    $reservationIds = DB::table('Reservation')->where('idUti', $idUti)->pluck('idRes');
                    if ($reservationIds->isNotEmpty()) {
                        if (Schema::hasTable('Occuper')) {
                            DB::table('Occuper')->whereIn('idRes', $reservationIds)->delete();
                        }
                        DB::table('Reservation')->whereIn('idRes', $reservationIds)->delete();
                    }
                }

                if (Schema::hasTable('Avis')) {
                    DB::table('Avis')->where('idUti', $idUti)->delete();
                }

                if (Schema::hasTable('Commentaire')) {
                    DB::table('Commentaire')->where('idUti', $idUti)->delete();
                }

                DB::table('utilisateur')->where('idUti', $idUti)->delete();
            });

            return back()->with('admin_status', "Utilisateur supprimé.");
        } catch (\Throwable $e) {
            return back()->with('admin_error', "Suppression impossible : " . $e->getMessage());
        }
    }
}
