<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

class Pharmacie extends Model
{
    protected $fillable = [
        'nom', 'adresse', 'telephone', 'email', 'horaires', 'statut_verification', 'user_id', 'actif',
    ];

    protected $hidden = [];

    protected function casts(): array
    {
        return [
            'horaires' => 'array',
            'actif'    => 'boolean',
        ];
    }

    /**
     * Définir le point géographique (latitude, longitude).
     * @param float $lat
     * @param float $lng
     */
    public function setPoint(float $lat, float $lng): void
    {
        DB::statement(
            "UPDATE pharmacies SET point = ST_SetSRID(ST_MakePoint(?, ?), 4326) WHERE id = ?",
            [$lng, $lat, $this->id]
        );
    }

    /**
     * Récupérer les coordonnées [lat, lng].
     * @return array{lat: float, lng: float}|null
     */
    public function getPointAttribute(): ?array
    {
        $result = DB::selectOne(
            "SELECT ST_Y(point) as lat, ST_X(point) as lng FROM pharmacies WHERE id = ?",
            [$this->id]
        );

        if (!$result || !$result->lat || !$result->lng) {
            return null;
        }

        return [
            'lat' => (float) $result->lat,
            'lng' => (float) $result->lng,
        ];
    }
}
