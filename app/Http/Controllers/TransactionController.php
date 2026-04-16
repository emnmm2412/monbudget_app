<?php

namespace App\Http\Controllers;

use App\Models\Transaction;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB; // ✅ Indispensable pour selectRaw
use Inertia\Inertia;
use Carbon\Carbon;

class TransactionController extends Controller
{
    public function index(Request $request)
    {
        $user = Auth::user();
        $period = $request->get('period', 'all');

        // 1. Query filtrée pour l'historique
        $query = $user->transactions()->latest();
        switch ($period) {
            case 'jour': $query->whereDate('created_at', Carbon::today()); break;
            case 'semaine': $query->where('created_at', '>=', Carbon::now()->startOfWeek()); break;
            case 'mois': $query->whereMonth('created_at', Carbon::now()->month)->whereYear('created_at', Carbon::now()->year); break;
            case 'annee': $query->whereYear('created_at', Carbon::now()->year); break;
        }

        $transactions = $query->get();

        // 2. Stats pour les cartes du haut
        $stats = [
            'revenus'  => $transactions->where('type', 'income')->sum('amount'),
            'depenses' => $transactions->where('type', 'expense')->sum('amount'),
            'solde'    => $transactions->where('type', 'income')->sum('amount') - $transactions->where('type', 'expense')->sum('amount')
        ];

        // 3. Données Camembert (Répartition)
        $categorieDepenses = $transactions->where('type', 'expense')
            ->groupBy('category')
            ->map(fn($group) => $group->sum('amount'))
            ->toArray();

        // 4. Données Bar Chart (Évolution mensuelle - Correction pour MySQL/Docker)
        $revenusMensuels = $user->transactions()->where('type', 'income')
            ->selectRaw("DATE_FORMAT(created_at, '%Y-%m') as mois, SUM(amount) as total")
            ->groupBy('mois')
            ->pluck('total', 'mois')
            ->toArray();

        $depensesMensuels = $user->transactions()->where('type', 'expense')
            ->selectRaw("DATE_FORMAT(created_at, '%Y-%m') as mois, SUM(amount) as total")
            ->groupBy('mois')
            ->pluck('total', 'mois')
            ->toArray();

        return Inertia::render('Dashboard', [
            'auth' => ['user' => $user],
            'transactions' => $transactions,
            'period' => $period,
            'currentPeriodStats' => $stats,
            'categorieDepenses' => $categorieDepenses,
            'revenusMensuels' => $revenusMensuels,
            'depensesMensuels' => $depensesMensuels,
            'allUsers' => $user->role === 'admin' ? User::select('id', 'name', 'email', 'role')->get() : []
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'description' => 'required|string|max:255',
            'amount'      => 'required|numeric|min:0.01',
            'type'        => 'required|in:income,expense',
            'category'    => 'required|string|max:255',
        ]);

        $user = Auth::user();

        // 🚨 ALERTE si Dépense > Solde TOTAL
        if ($validated['type'] === 'expense') {
            $revenus_total = $user->transactions()
                ->where('type', 'income')
                ->sum('amount');

            $depenses_total = $user->transactions()
                ->where('type', 'expense')
                ->sum('amount');

            $solde_total = $revenus_total - $depenses_total;

            if ($solde_total < $validated['amount']) {
                return redirect()->back()->with('error',
                    '❌ SOLDE INSUFFISANT ! ' .
                    number_format($solde_total, 0, ',', ' ') .
                    ' FCFA disponibles au total');
            }
        }

        // ✅ Enregistrement
        $user->transactions()->create($validated);

        return redirect()->back()->with('success', '✅ Transaction enregistrée !');
    }
}
