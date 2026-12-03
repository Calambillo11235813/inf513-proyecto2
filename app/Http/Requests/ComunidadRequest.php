<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Validación de la ficha de Comunidad Beneficiaria (CU-04, RF-05).
 * Se utiliza tanto para el registro como para la edición.
 */
class ComunidadRequest extends FormRequest
{
    /**
     * El control de acceso se aplica mediante el middleware de roles.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Reglas alineadas a feder.comunidad (nombre 100, ubicacion 255, estado 20).
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'nombre'          => ['required', 'string', 'max:100'],
            'descripcion'     => ['nullable', 'string', 'max:2000'],
            'ubicacion'       => ['required', 'string', 'max:255'],
            'mapa_url'        => ['nullable', 'string', 'max:500'],
            'estado'          => ['required', 'in:Activa,Inactiva'],
            'imagen_archivo'  => ['nullable', 'file', 'image', 'mimes:jpeg,png,jpg,webp', 'max:5120'],
            'imagen_url'      => ['nullable', 'string', 'max:1000'],
            'eliminar_imagen' => ['nullable', 'boolean'],
        ];
    }

    /**
     * Mensajes de validación en español.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'nombre.required'        => 'El nombre de la comunidad es obligatorio.',
            'nombre.max'             => 'El nombre no puede superar los 100 caracteres.',
            'ubicacion.required'     => 'La ubicación (municipio/provincia) es obligatoria.',
            'estado.in'              => 'El estado debe ser Activa o Inactiva.',
            'imagen_archivo.image'   => 'El archivo seleccionado debe ser una imagen válida.',
            'imagen_archivo.mimes'   => 'La imagen debe estar en formato JPG, PNG o WebP.',
            'imagen_archivo.max'     => 'La imagen no puede superar los 5 MB.',
            'imagen_url.max'         => 'El enlace de imagen no puede superar los 1000 caracteres.',
        ];
    }
}

