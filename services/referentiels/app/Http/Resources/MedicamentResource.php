<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MedicamentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'             => $this->id,
            'dci'            => $this->dci,
            'nom_commercial' => $this->nom_commercial,
            'dosage'         => $this->dosage,
            'forme'          => $this->forme,
            'categorie'      => $this->categorie,
            'code_cip'       => $this->code_cip,
            'description'    => $this->description,
            'actif'          => $this->actif,
            'created_at'     => $this->created_at?->toIso8601String(),
            'updated_at'     => $this->updated_at?->toIso8601String(),
        ];
    }
}
