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
        return [
            'dci'             => 'required|string|max:200',
            'nom_commercial'  => 'nullable|string|max:200',
            'dosage'          => 'required|string|max:100',
            'forme'           => 'required|string|max:100',
            'categorie'       => 'nullable|string|max:100',
            'code_cip'        => 'nullable|string|max:20|unique:medicaments,code_cip,' . ($this->id ?? 'NULL'),
            'description'     => 'nullable|string',
        ];
    }

    public function messages(): array
    {
        return [
            'dci.required'    => 'La DCI est requise.',
            'dosage.required' => 'Le dosage est requis.',
            'forme.required'  => 'La forme est requise.',
        ];
    }
}
