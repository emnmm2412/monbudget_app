<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Inertia\Inertia;

class UserController extends Controller
{
    // ✅ AJOUTE CETTE MÉTHODE POUR RÉPARER L'ERREUR 500
    public function create()
    {
        // On affiche le formulaire de création situé dans Pages/Admin/UsersCreate.jsx
        return Inertia::render('Admin/UserCreate');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'role' => 'required|in:admin,user'
        ]);

        // ✅ MOT DE PASSE SIMPLE (4 premières lettres + 1234)
        $password = strtolower(substr($validated['name'], 0, 4) . '1234');

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'role' => $validated['role'],
            'password' => Hash::make($password),
            'email_verified_at' => now()
        ]);

        return redirect()->route('dashboard')->with('success',
            "Utilisateur {$user->name} créé ! Login: {$user->email} / Mot de passe: {$password}"
        );
    }
}
