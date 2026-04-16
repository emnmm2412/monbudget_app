<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Transaction extends Model
{
    /**
     * Les champs que l'on peut remplir via le formulaire (sécurité Mass Assignment)
     */
    protected $fillable = [
        'user_id',
        'description',
        'amount',
        'type',
        'category'
    ];

    /**
     * 🔗 RELATION : Chaque transaction appartient à un utilisateur unique
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
