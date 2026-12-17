<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

#[Fillable(['nomUti', 'preUti', 'emaUti', 'telUti', 'mdpUti', 'staUti', 'dinUti', 'notUti', 'idTar', 'idCin'])]
#[Hidden(['mdpUti'])]
class User extends Authenticatable
{
    use Notifiable;

    protected $table = 'utilisateur';
    protected $primaryKey = 'idUti';

    /**
     * Nom de la colonne mot de passe (la table utilise mdpUti, pas password).
     */
    protected $authPasswordName = 'mdpUti';

    /**
     * La table utilisateur n'a pas de colonne remember_token.
     */
    protected $rememberTokenName = '';

    // Retire cette ligne si ta table a created_at et updated_at
    public $timestamps = false;

    protected function casts(): array
    {
        return [
            'mdpUti' => 'hashed',
        ];
    }

    // Indique à Laravel où est le mot de passe
    public function getAuthPassword()
    {
        return $this->mdpUti;
    }

    // Pour l'envoi des mails (réinitialisation de mot de passe)
    public function getEmailForPasswordReset()
    {
        return $this->emaUti;
    }

    public function routeNotificationForMail($notification = null)
    {
        return $this->emaUti;
    }

    /**
     * Affichage prenom + nom pour les tables
     */
    public function getNameAttribute(): string
    {
        return trim(($this->preUti ?? '') . ' ' . ($this->nomUti ?? ''));
    }

    public function isAdmin(): bool
    {
        return (bool) $this->staUti;
    }
}
