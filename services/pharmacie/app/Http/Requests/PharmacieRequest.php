<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class PharmacieRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'nom'                  => 'required|string|max:200',
            'adresse'              => 'required|string',
            'telephone'            => 'nullable|string|max:20',
            'lat'                  => 'required|numeric|between:-90,90',
            'lng'                  => 'required|numeric|between:-180,180',
            'horaires'             => 'nullable|array',
            'statut_verification'  => 'nullable|in:en_attente,verifie,refuse',
            'user_id'              => 'nullable|integer',
        ];
    }

    public function messages(): array
    {
        return [
            'nom.required'     => 'Le nom de la pharmacie est requis.',
            'adresse.required' => 'L\'adresse est requise.',
            'lat.required'     => 'La latitude est requise.',
            'lng.required'     => 'La longitude est requise.',
            'lat.between'      => 'La latitude doit être entre -90 et 90.',
            'lng.between'      => 'La longitude doit être entre -180 et 180.',
        ];
    }
}
