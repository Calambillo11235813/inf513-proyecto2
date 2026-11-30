import React from 'react';

/**
 * Límite de error global en React (ErrorBoundary).
 * Evita pantallas en blanco si ocurre un fallo inesperado al renderizar una vista.
 */
export default class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError() {
        return { hasError: true };
    }

    componentDidCatch(error, info) {
        if (import.meta.env.DEV) {
            console.error('ErrorBoundary capturó un error de renderizado:', error, info);
        }
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 flex items-center justify-center p-6">
                    <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden text-center border border-slate-100">
                        <div className="bg-gradient-to-r from-emerald-800 to-slate-900 p-6 text-white">
                            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-white/15 border border-white/20 text-2xl mb-2">
                                ⚠️
                            </div>
                            <p className="font-extrabold text-base tracking-tight">Fundación FEDER</p>
                            <p className="text-[11px] uppercase tracking-widest text-emerald-200 mt-0.5">
                                Portal Institucional
                            </p>
                        </div>

                        <div className="p-7 space-y-4">
                            <span className="inline-block px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold">
                                Inconveniente en la interfaz
                            </span>
                            <h1 className="text-xl font-bold text-slate-900">
                                Algo salió mal al mostrar esta pantalla
                            </h1>
                            <p className="text-sm text-slate-600 leading-relaxed">
                                Ocurrió un problema inesperado en tu navegador. Tus datos están a salvo; recarga la página o vuelve al inicio para continuar.
                            </p>

                            <div className="pt-2 flex flex-wrap justify-center gap-3">
                                <button
                                    type="button"
                                    onClick={() => window.location.reload()}
                                    className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow transition"
                                >
                                    ↻ Recargar página
                                </button>
                                <a
                                    href={typeof route === 'function' ? route('home') : '/'}
                                    className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold border border-slate-200 transition"
                                >
                                    ← Ir al inicio
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}
