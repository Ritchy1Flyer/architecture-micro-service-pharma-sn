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
            'point'                => $this->point, // {lat, lng} via accessor
            'horaires'             => $this->horaires,
            'statut_verification'  => $this->statut_verification,
            'user_id'              => $this->user_id,
            'actif'                => $this->actif,
            'created_at'           => $this->created_at,
            'updated_at'           => $this->updated_at,
        ];
    }
}
