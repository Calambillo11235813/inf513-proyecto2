<?php

namespace App\Http\Requests;

use App\Models\Aporte;
use App\Models\Campana;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Validación para el Registro de Aportes y Donaciones (CU-06, RF-11).
 */
class AporteRequest extends FormRequest
{
    /**
     * Determina si el usuario tiene permiso para ejecutar esta solicitud.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Normaliza el correo electrónico a minúsculas antes de validar y almacenar.
     */
    protected function prepareForValidation(): void
    {
        if ($this->has('correo_donante')) {
            $this->merge([
                'correo_donante' => mb_strtolower(trim((string) $this->input('correo_donante'))),
            ]);
        }
    }

    /**
     * Reglas de validación aplicadas a la solicitud de donación.
     */
    public function rules(): array
    {
        $montoMinimo = $this->input('modalidad') === Aporte::MODALIDAD_STRIPE
            ? Aporte::MONTO_MINIMO_STRIPE_BOB
            : 1;

        return [
            'es_anonimo'     => ['nullable', 'boolean'],
            'nombre_donante' => [
                Rule::requiredIf(! $this->boolean('es_anonimo')),
                'nullable',
                'string',
                'max:150',
            ],
            'correo_donante' => ['required', 'email', 'max:150'],
            'monto'          => ['required', 'numeric', "min:{$montoMinimo}", 'max:99999999.99'],
            'modalidad'      => ['required', 'string', Rule::in(Aporte::MODALIDADES)],
            'campana_id'     => [
                'required',
                'integer',
                Rule::exists(Campana::class, 'id_campana')->where(function ($query) {
                    $query->where('estado', 'Activa');
                }),
            ],
        ];
    }

    /**
     * Mensajes de error personalizados en español.
     */
    public function messages(): array
    {
        $minStripe = number_format(Aporte::MONTO_MINIMO_STRIPE_BOB, 2, '.', '');

        return [
            'nombre_donante.required' => 'El nombre completo del donante es obligatorio.',
            'correo_donante.required' => 'El correo electrónico es indispensable para emitir su comprobante.',
            'correo_donante.email'    => 'Ingrese un correo electrónico válido.',
            'monto.required'          => 'Debe ingresar un monto para su aporte.',
            'monto.min'               => $this->input('modalidad') === Aporte::MODALIDAD_STRIPE
                ? "El monto mínimo para donaciones con tarjeta (Stripe) es de Bs. {$minStripe}."
                : 'El monto mínimo de donación es de 1 Boliviano.',
            'modalidad.required'      => 'Seleccione una modalidad de pago.',
            'modalidad.in'            => 'La modalidad seleccionada no es válida.',
            'campana_id.required'     => 'Debe especificar la campaña de destino.',
            'campana_id.exists'       => 'La campaña seleccionada no existe o no se encuentra activa para recaudar fondos.',
        ];
    }
}

