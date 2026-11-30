<?php

namespace App\Services;

use Illuminate\Support\Facades\Storage;

/**
 * Resuelve URLs públicas y rutas internas de archivos subidos al disco "public"
 * (noticias, galerías, testimonios y códigos QR), garantizando compatibilidad en
 * despliegues por subdirectorio en Linux sin depender de symlinks de Apache.
 */
class MediaPublicoService
{
    /**
     * Convierte una ruta local "/storage/..." a la URL pública servida por Laravel (/media/...).
     * Mantiene intactas las URLs externas (https://...).
     */
    public static function urlPublica(?string $valor): ?string
    {
        if ($valor === null || trim($valor) === '') {
            return $valor;
        }

        if (str_starts_with($valor, '/storage/')) {
            $relativa = ltrim(substr($valor, strlen('/storage/')), '/');

            return route('public.media', ['path' => $relativa]);
        }

        return $valor;
    }

    /**
     * Extrae la ruta relativa dentro de Storage::disk('public') desde "/storage/..." o ".../media/...".
     */
    public static function rutaRelativa(?string $valor): ?string
    {
        if ($valor === null || trim($valor) === '') {
            return null;
        }

        if (str_starts_with($valor, '/storage/')) {
            return ltrim(substr($valor, strlen('/storage/')), '/');
        }

        $ruta = (string) (parse_url($valor, PHP_URL_PATH) ?: $valor);
        $posMedia = strpos($ruta, '/media/');
        if ($posMedia !== false) {
            return ltrim(substr($ruta, $posMedia + strlen('/media/')), '/');
        }

        $posStorage = strpos($ruta, '/storage/');
        if ($posStorage !== false) {
            return ltrim(substr($ruta, $posStorage + strlen('/storage/')), '/');
        }

        return null;
    }

    /**
     * Elimina el archivo del disco "public" si corresponde a un recurso local subido.
     */
    public static function eliminar(?string $valor): void
    {
        $relativa = self::rutaRelativa($valor);
        if ($relativa !== null && $relativa !== '') {
            Storage::disk('public')->delete($relativa);
        }
    }
}
