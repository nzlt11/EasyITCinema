<?php

namespace App\Http\Requests;

use App\Models\User;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProfileUpdateRequest extends FormRequest
{
    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $userId = $this->user()?->idUti ?? $this->user()?->getKey();

        return [
            'preUti' => ['required', 'string', 'max:50'],
            'nomUti' => ['required', 'string', 'max:50'],
            'emaUti' => [
                'required',
                'string',
                'lowercase',
                'email',
                'max:255',
                Rule::unique('utilisateur', 'emaUti')->ignore($userId, 'idUti'),
            ],
            'telUti' => ['nullable', 'string', 'max:20'],
        ];
    }

    public function messages(): array
    {
        return [
            'preUti.required' => 'Le prenom est obligatoire.',
            'nomUti.required' => 'Le nom est obligatoire.',
            'emaUti.required' => "L'adresse e-mail est obligatoire.",
            'emaUti.email' => "L'adresse e-mail n'est pas valide.",
            'emaUti.unique' => 'Cette adresse e-mail est deja utilisee.',
        ];
    }
}
