import React, { useEffect, useState } from 'react';

/**
 * Contenedor de imagen adaptable que evita recortes agresivos o pixelado
 * cuando se usan imágenes pequeñas o de enlaces externos (ej. Google).
 * Muestra un fondo difuminado sutil y centra la imagen nítida sin deformarla.
 */
export default function MediaFrame({
    src,
    alt = '',
    fallbackSrc = null,
    className = 'h-64',
    imgClassName = '',
}) {
    const [currentSrc, setCurrentSrc] = useState(src || fallbackSrc || '');

    useEffect(() => {
        setCurrentSrc(src || fallbackSrc || '');
    }, [src, fallbackSrc]);

    if (!currentSrc) {
        return null;
    }

    const handleError = () => {
        if (fallbackSrc && currentSrc !== fallbackSrc) {
            setCurrentSrc(fallbackSrc);
        }
    };

    return (
        <div className={`relative w-full overflow-hidden bg-slate-100 flex items-center justify-center ${className}`}>
            {/* Fondo ambiental difuminado para evitar bordes vacíos */}
            <img
                src={currentSrc}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-30 pointer-events-none select-none"
                onError={handleError}
            />
            {/* Imagen principal nítida, contenida sin estirar ni recortar */}
            <img
                src={currentSrc}
                alt={alt}
                className={`relative z-10 max-h-full max-w-full w-auto h-auto object-contain ${imgClassName}`}
                onError={handleError}
            />
        </div>
    );
}
