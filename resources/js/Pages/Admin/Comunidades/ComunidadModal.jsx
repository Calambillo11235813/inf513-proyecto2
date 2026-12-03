import React, { useEffect, useRef, useState } from 'react';
import { useForm } from '@inertiajs/react';

/**
 * Modal de registro / edición de ficha comunitaria (CU-04, RF-05).
 */
export default function ComunidadModal({ comunidad, isOpen, onClose }) {
    const fileInputRef = useRef(null);

    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        _method: 'POST',
        nombre: '',
        descripcion: '',
        ubicacion: '',
        mapa_url: '',
        estado: 'Activa',
        imagen_archivo: null,
        imagen_url: '',
        eliminar_imagen: false,
    });

    const [modoImagen, setModoImagen] = useState('archivo'); // 'archivo' | 'url'
    const [previewImagen, setPreviewImagen] = useState('');

    // Carga los datos de la comunidad al editar o limpia el formulario al crear
    useEffect(() => {
        clearErrors();
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }

        if (comunidad) {
            const esUrlExterna = Boolean(
                comunidad.imagen_url &&
                /^https?:\/\//i.test(comunidad.imagen_url) &&
                !comunidad.imagen_url.includes('/media/comunidades/')
            );
            setData({
                _method: 'PUT',
                nombre: comunidad.nombre || '',
                descripcion: comunidad.descripcion || '',
                ubicacion: comunidad.ubicacion || '',
                mapa_url: comunidad.mapa_url || '',
                estado: comunidad.estado || 'Activa',
                imagen_archivo: null,
                imagen_url: esUrlExterna ? comunidad.imagen_url : '',
                eliminar_imagen: false,
            });
            setModoImagen(esUrlExterna ? 'url' : 'archivo');
            setPreviewImagen(comunidad.imagen_url || '');
        } else {
            reset();
            setData({
                _method: 'POST',
                nombre: '',
                descripcion: '',
                ubicacion: '',
                mapa_url: '',
                estado: 'Activa',
                imagen_archivo: null,
                imagen_url: '',
                eliminar_imagen: false,
            });
            setModoImagen('archivo');
            setPreviewImagen('');
        }
    }, [comunidad, isOpen]);

    if (!isOpen) return null;

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setData((prev) => ({
                ...prev,
                imagen_archivo: file,
                imagen_url: '',
                eliminar_imagen: false,
            }));
            setPreviewImagen(URL.createObjectURL(file));
        }
    };

    const handleUrlImagenChange = (e) => {
        const url = e.target.value;
        setData((prev) => ({
            ...prev,
            imagen_url: url,
            imagen_archivo: null,
            eliminar_imagen: false,
        }));
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
        setPreviewImagen(url.trim() || (comunidad?.imagen_url || ''));
    };

    const handleCancelarNuevaImagen = () => {
        setData((prev) => ({
            ...prev,
            imagen_archivo: null,
            imagen_url: '',
            eliminar_imagen: false,
        }));
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
        setPreviewImagen(comunidad?.imagen_url || '');
    };

    const handleQuitarImagen = () => {
        setData((prev) => ({
            ...prev,
            imagen_archivo: null,
            imagen_url: '',
            eliminar_imagen: true,
        }));
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
        setPreviewImagen('');
    };

    const handleDeshacerQuitar = () => {
        setData((prev) => ({
            ...prev,
            eliminar_imagen: false,
        }));
        setPreviewImagen(comunidad?.imagen_url || '');
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const opciones = {
            forceFormData: true,
            onSuccess: () => { onClose(); reset(); },
        };
        if (comunidad) {
            post(route('admin.comunidades.update', comunidad.id_comunidad), opciones);
        } else {
            post(route('admin.comunidades.store'), opciones);
        }
    };

    const inputClass = 'w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-green-600 focus:border-green-600';

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-100 text-xs my-auto">
                <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-100">
                    <h3 className="font-bold text-slate-800 text-sm">
                        🌾 {comunidad ? 'Editar Ficha Comunitaria' : 'Registrar Nueva Comunidad'}
                    </h3>
                    <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-600">✕</button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block font-semibold text-slate-700 uppercase mb-1">Nombre de la Comunidad *</label>
                        <input
                            type="text"
                            value={data.nombre}
                            onChange={(e) => setData('nombre', e.target.value)}
                            placeholder="ej. San Rafael de Velasco"
                            className={`${inputClass} font-medium`}
                            required
                        />
                        {errors.nombre && <p className="text-red-600 text-xs mt-1">{errors.nombre}</p>}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="sm:col-span-2">
                            <label className="block font-semibold text-slate-700 uppercase mb-1">Ubicación *</label>
                            <input
                                type="text"
                                value={data.ubicacion}
                                onChange={(e) => setData('ubicacion', e.target.value)}
                                placeholder="ej. Chiquitania, Santa Cruz"
                                className={inputClass}
                                required
                            />
                            {errors.ubicacion && <p className="text-red-600 text-xs mt-1">{errors.ubicacion}</p>}
                        </div>
                        <div>
                            <label className="block font-semibold text-slate-700 uppercase mb-1">Estado</label>
                            <select
                                value={data.estado}
                                onChange={(e) => setData('estado', e.target.value)}
                                className={inputClass}
                            >
                                <option value="Activa">Activa</option>
                                <option value="Inactiva">Inactiva</option>
                            </select>
                        </div>
                    </div>

                    {/* Imagen de la Comunidad (Archivo o URL) */}
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                            <label className="font-semibold text-slate-700 uppercase">
                                🖼️ Imagen de la Comunidad (Opcional)
                            </label>
                            <div className="inline-flex rounded-lg bg-slate-200/70 p-0.5 text-[11px]">
                                <button
                                    type="button"
                                    onClick={() => setModoImagen('archivo')}
                                    className={`px-2 py-0.5 rounded-md font-semibold transition ${modoImagen === 'archivo' ? 'bg-white text-green-800 shadow-xs' : 'text-slate-600 hover:text-slate-800'}`}
                                >
                                    Subir archivo
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setModoImagen('url')}
                                    className={`px-2 py-0.5 rounded-md font-semibold transition ${modoImagen === 'url' ? 'bg-white text-green-800 shadow-xs' : 'text-slate-600 hover:text-slate-800'}`}
                                >
                                    Pegar URL
                                </button>
                            </div>
                        </div>

                        {modoImagen === 'archivo' ? (
                            <div>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={handleFileChange}
                                    className="w-full file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-[11px] file:font-semibold file:bg-green-50 file:text-green-800 hover:file:bg-green-100 cursor-pointer"
                                />
                                <p className="text-[10px] text-slate-500 mt-1">Formatos permitidos: JPG, PNG o WebP (máx. 5 MB).</p>
                                {errors.imagen_archivo && <p className="text-red-600 text-[11px] font-medium mt-1">{errors.imagen_archivo}</p>}
                            </div>
                        ) : (
                            <div>
                                <input
                                    type="url"
                                    value={data.imagen_url}
                                    onChange={handleUrlImagenChange}
                                    placeholder="https://ejemplo.com/comunidad.jpg"
                                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 font-mono text-[11px] bg-white focus:ring-green-600 focus:border-green-600"
                                />
                                {errors.imagen_url && <p className="text-red-600 text-[11px] font-medium mt-1">{errors.imagen_url}</p>}
                            </div>
                        )}

                        {(previewImagen || data.eliminar_imagen) && (
                            <div className="flex items-center justify-between gap-3 pt-1">
                                <div className="flex items-center gap-3 min-w-0">
                                    {previewImagen && (
                                        <img
                                            src={previewImagen}
                                            alt="Vista previa comunidad"
                                            className="w-20 h-14 object-cover rounded-lg border border-slate-200 bg-white shrink-0"
                                        />
                                    )}
                                    <span className="text-[11px] text-slate-500">
                                        {data.imagen_archivo
                                            ? 'Nueva imagen lista para guardar'
                                            : data.eliminar_imagen
                                                ? 'La imagen se quitará al guardar'
                                                : 'Imagen actual de la comunidad'}
                                    </span>
                                </div>
                                {data.imagen_archivo ? (
                                    <button
                                        type="button"
                                        onClick={handleCancelarNuevaImagen}
                                        className="px-2.5 py-1 rounded-md text-[11px] font-semibold text-slate-600 bg-white border border-slate-300 hover:bg-slate-100 transition shrink-0"
                                    >
                                        Cancelar
                                    </button>
                                ) : data.eliminar_imagen ? (
                                    <button
                                        type="button"
                                        onClick={handleDeshacerQuitar}
                                        className="px-2.5 py-1 rounded-md text-[11px] font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 transition shrink-0"
                                    >
                                        Deshacer
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={handleQuitarImagen}
                                        className="px-2.5 py-1 rounded-md text-[11px] font-semibold text-red-600 bg-white border border-red-200 hover:bg-red-50 transition shrink-0"
                                    >
                                        Quitar imagen
                                    </button>
                                )}
                            </div>
                        )}
                    </div>

                    <div>
                        <div className="flex items-center justify-between mb-1">
                            <label className="block font-semibold text-slate-700 uppercase">
                                🗺️ Enlace de Google Maps o Coordenadas (Opcional)
                            </label>
                            {data.mapa_url && (
                                <a
                                    href={
                                        /^https?:\/\//i.test(data.mapa_url.trim())
                                            ? data.mapa_url.trim()
                                            : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(data.mapa_url.trim())}`
                                    }
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-[11px] text-green-700 hover:underline font-semibold"
                                >
                                    Probar mapa ↗
                                </a>
                            )}
                        </div>
                        <input
                            type="text"
                            value={data.mapa_url}
                            onChange={(e) => setData('mapa_url', e.target.value)}
                            placeholder="Ej: -17.8456, -60.7421 o https://maps.app.goo.gl/..."
                            className={`${inputClass} font-mono text-[11px]`}
                        />
                        <p className="text-[10px] text-slate-400 mt-1">
                            Si lo dejas vacío, la ficha pública mostrará automáticamente el mapa según el nombre y la ubicación ingresados.
                        </p>
                        {errors.mapa_url && <p className="text-red-600 text-xs mt-1">{errors.mapa_url}</p>}
                    </div>

                    <div>
                        <label className="block font-semibold text-slate-700 uppercase mb-1">Descripción de la Comunidad</label>
                        <textarea
                            rows={4}
                            value={data.descripcion}
                            onChange={(e) => setData('descripcion', e.target.value)}
                            placeholder="Características productivas, población, potencial artesanal..."
                            className={`${inputClass} leading-relaxed`}
                        />
                        {errors.descripcion && <p className="text-red-600 text-xs mt-1">{errors.descripcion}</p>}
                    </div>

                    <div className="flex justify-end space-x-2 pt-3 border-t border-slate-100">
                        <button type="button" onClick={onClose} className="px-3.5 py-1.5 rounded-lg text-slate-600 hover:bg-slate-100 font-semibold">
                            Cancelar
                        </button>
                        <button type="submit" disabled={processing} className="px-4 py-1.5 rounded-lg bg-green-700 hover:bg-green-800 text-white font-bold disabled:opacity-50">
                            {processing ? 'Guardando...' : 'Publicar Ficha'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

