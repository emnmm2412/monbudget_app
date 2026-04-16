<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\TransactionController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

// 1. ACCUEIL : Redirige vers le dashboard si déjà connecté
Route::get('/', function () {
    return Auth::check() ? redirect()->route('dashboard') : Inertia::render('Welcome');
});

// 2. GROUPE AUTHENTIFIÉ (Utilisateurs connectés)
Route::middleware(['auth', 'verified'])->group(function () {

    // --- DASHBOARD & FINANCES ---
    Route::get('/dashboard', [TransactionController::class, 'index'])->name('dashboard');
    Route::post('/transactions', [TransactionController::class, 'store'])->name('transactions.store');

    // --- PROFIL ---
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    // --- 👑 ESPACE ADMIN (Utilise ton nouveau middleware 'admin') ---
    Route::middleware('admin')->group(function () {
        Route::get('/admin/users/create', [UserController::class, 'create'])->name('users.create');
        Route::post('/admin/users', [UserController::class, 'store'])->name('users.store');
    });
});

require __DIR__.'/auth.php';
