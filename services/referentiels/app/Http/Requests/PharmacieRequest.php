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
        $rules = [
            'nom'       => 'required|string|max:255',
            'adresse'   => 'required|string|max:500',
            'telephone' => 'required|string|max:20',
            'email'     => 'nullable|email|max:255',
            'lat'       => 'required|numeric|between:-90,90',
            'lng'       => 'required|numeric|between:-180,180',
            'horaires'  => 'nullable|array',
            'actif'     => 'nullable|boolean',
        ];

        // Pour les mises à jour, tous les champs sont optionnels
        if ($this->isMethod('PUT') || $this->isMethod('PATCH')) {
            foreach ($rules as $key => $rule) {
                $rules[$key] = str_replace('required|', 'sometimes|', $rule);
            }
        }

        return $rules;
    }

    /**
     * Normaliser les horaires au format attendu (objet simple ou tableau).
     */
    protected function prepareForValidation(): void
    {
        if ($this->has('horaires') && is_array($this->horaires)) {
            // Si c'est un objet {"lundi": "08:00-20:00"}, on le garde tel quel
            // Si c'est un tableau [{jour, ouverture, fermeture}], on le transforme en objet
            $horaires = $this->horaires;

            // Si c'est un tableau numérique (format [{jour, ouverture, fermeture}])
            if (isset($horaires[0]) && is_array($horaires[0])) {
                $normalized = [];
                foreach ($horaires as $item) {
                    if (isset($item['jour'])) {
                        $normalized[$item['jour']] = ($item['ouverture'] ?? '00:00') . '-' . ($item['fermeture'] ?? '00:00');
                    }
                }
                $this->merge(['horaires' => $normalized]);
            }
        }
    }

    public function messages(): array
    {
        return [
            'nom.required'       => 'Le nom de la pharmacie est obligatoire.',
            'adresse.required'   => 'L\'adresse est obligatoire.',
            'telephone.required' => 'Le numéro de téléphone est obligatoire.',
            'lat.required'       => 'La latitude est obligatoire.',
            'lat.between'        => 'La latitude doit être entre -90 et 90.',
            'lng.required'       => 'La longitude est obligatoire.',
            'lng.between'        => 'La longitude doit être entre -180 et 180.',
        ];
    }
}
