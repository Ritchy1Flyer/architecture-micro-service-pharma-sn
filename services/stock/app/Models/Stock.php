<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Stock extends Model
{
    protected $fillable = ['pharmacie_id', 'medicament_id', 'quantite', 'prix_unitaire'];

    protected function casts(): array
    {
        return [
            'quantite' => 'integer',
            'prix_unitaire' => 'decimal:2',
        ];
    }

    // Global scope : un pharmacien ne voit que son stock
    // TODO: activer quand JWT sera configuré
    /*
    protected static function booted(): void
    {
        static::addGlobalScope('pharmacie', function ($query) {
            if (auth()->check() && auth()->user()->pharmacie_id) {
                $query->where('pharmacie_id', auth()->user()->pharmacie_id);
            }
        });
    }
    */
}
