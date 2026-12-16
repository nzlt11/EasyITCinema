<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Illuminate\Validation\ValidationException;
use Illuminate\View\View;

class RegisteredUserController extends Controller
{
    /**
     * Display the registration view.
     */
    public function create(): View
    {
        return view('auth.register');
    }

    /**
     * Handle an incoming registration request.
     *
     * @throws ValidationException
     */
    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'nomUti' => ['required', 'string', 'max:50'],
            'preUti' => ['required', 'string', 'max:50'],
            'emaUti' => ['required', 'string', 'lowercase', 'email', 'max:255', 'unique:utilisateur,emaUti'],
            'telUti' => ['nullable', 'string', 'max:20'],
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
        ], [
            'nomUti.required' => 'Le nom est obligatoire.',
            'preUti.required' => 'Le prénom est obligatoire.',
            'emaUti.required' => 'L\'adresse e-mail est obligatoire.',
            'emaUti.email' => 'L\'adresse e-mail n\'est pas valide.',
            'emaUti.unique' => 'Un compte existe déjà avec cette adresse e-mail.',
            'password.required' => 'Le mot de passe est obligatoire.',
            'password.confirmed' => 'La confirmation du mot de passe ne correspond pas.',
            'password.min' => 'Le mot de passe doit contenir au moins :min caractères.',
        ]);

        $user = User::create([
            'nomUti' => $request->nomUti,
            'preUti' => $request->preUti,
            'emaUti' => $request->emaUti,
            'telUti' => $request->telUti,
            'mdpUti' => Hash::make($request->password),
            'staUti' => 0, // compte standard (pas admin) par défaut
        ]);

        event(new Registered($user));

        Auth::login($user);

        return redirect(route('films', absolute: false));
    }
}
