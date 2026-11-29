import React, { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';

const MENSAJES_POR_ESTADO = {
    403: {
        titulo: 'Acceso restringido',
        detalle: 'No cuentas con permisos para realizar esta acción o ver esta sección.',
    },
    404: {
        titulo: 'Recurso no encontrado',
        detalle: 'El elemento que intentas consultar no existe o fue eliminado.',
    },
    419: {
        titulo: 'Tu sesión expiró por inactividad',
        detalle: 'Recarga la página para renovar tu sesión de forma segura y vuelve a intentarlo.',
    },
    500: {
        titulo: 'Inconveniente interno del servidor',
        detalle: 'Ocurrió un error al procesar tu solicitud. Inténtalo nuevamente en unos segundos.',
    },
    503: {
        titulo: 'Servicio o base de datos no disponible',
        detalle: 'No pudimos conectar con el servicio de datos en este momento. Espera unos segundos y reintenta.',
    },
};

/**
 * Banner global amigable ante caídas del backend, pérdida de conexión o errores HTTP en navegación Inertia.
 */
export default function NetworkErrorBanner() {
    const [alerta, setAlerta] = useState(null);

    useEffect(() => {
        // Error de red o servidor backend caído / inalcanzable
        const offException = router.on('exception', (event) => {
            event.preventDefault();
            setAlerta({
                titulo: 'Sin conexión con el servidor',
                detalle: 'No pudimos comunicarnos con el portal. Verifica tu conexión a internet o intenta nuevamente en unos segundos.',
            });
        });

        // Respuesta HTTP de error (503 BD caída, 500 backend, 419 sesión expirada, 403/404)
        const offInvalid = router.on('invalid', (event) => {
            const status = event.detail?.response?.status;
            if (status && MENSAJES_POR_ESTADO[status]) {
                event.preventDefault();
                setAlerta(MENSAJES_POR_ESTADO[status]);
            }
        });

        // Al navegar con éxito, limpia cualquier alerta previa
        const offSuccess = router.on('success', () => {
            setAlerta(null);
        });

        return () => {
            offException();
            offInvalid();
            offSuccess();
        };
    }, []);

    if (!alerta) {
        return null;
    }

    return (
        <div
            role="alert"
            className="fixed bottom-5 right-5 z-50 max-w-md w-[calc(100%-2.5rem)] bg-white border border-red-200 rounded-2xl shadow-2xl p-4 flex items-start gap-3"
        >
            <div className="w-9 h-9 rounded-xl bg-red-50 text-red-600 flex items-center justify-center text-lg shrink-0">
                ⚠️
            </div>
            <div className="flex-1 min-w-0">
                <p className="text-xs font-extrabold text-slate-900">{alerta.titulo}</p>
                <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{alerta.detalle}</p>
                <div className="mt-3 flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => window.location.reload()}
                        className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-bold transition"
                    >
                        ↻ Reintentar
                    </button>
                    <button
                        type="button"
                        onClick={() => setAlerta(null)}
                        className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 text-[11px] font-semibold transition"
                    >
                        Cerrar
                    </button>
                </div>
            </div>
        </div>
    );
}
