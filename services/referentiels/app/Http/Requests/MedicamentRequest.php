<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class MedicamentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $rules = [
            'dci'            => 'required|string|max:255',
            'nom_commercial' => 'nullable|string|max:255',
            'dosage'         => 'nullable|string|max:100',
            'forme'          => 'nullable|string|max:100',
            'categorie'      => 'nullable|string|max:100',
            'code_cip'       => 'nullable|string|max:50',
            'description'    => 'nullable|string|max:1000',
            'actif'          => 'nullable|boolean',
        ];

        // Pour les mises à jour, tous les champs sont optionnels
        if ($this->isMethod('PUT') || $this->isMethod('PATCH')) {
            foreach ($rules as $key => $rule) {
                $rules[$key] = str_replace('required|', 'sometimes|', $rule);
            }
        }

        return $rules;
    }

    public function messages(): array
    {
        return [
            'dci.required'     => 'La dénomination commune internationale (DCI) est obligatoire.',
            'dci.max'          => 'La DCI ne peut pas dépasser 255 caractères.',
            'code_cip.unique'  => 'Ce code CIP existe déjà.',
        ];
    }
}
