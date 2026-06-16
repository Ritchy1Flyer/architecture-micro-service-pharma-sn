<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PharmacieResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'                   => $this->id,
            'nom'                  => $this->nom,
            'adresse'              => $this->adresse,
            'telephone'            => $this->telephone,
            'email'                => $this->email,
            'horaires'             => $this->horaires,
            'statut_verification'  => $this->statut_verification,
            'actif'                => $this->actif,
            'point'                => $this->point, // {lat, lng} via l'accessor du modèle
            'created_at'           => $this->created_at?->toIso8601String(),
            'updated_at'           => $this->updated_at?->toIso8601String(),
        ];
    }
}
