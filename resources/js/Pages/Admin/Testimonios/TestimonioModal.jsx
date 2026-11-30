import React, { useEffect, useRef, useState } from 'react';
import { useForm } from '@inertiajs/react';

/**
 * Modal para Registrar / Editar Testimonio de Artesano o Beneficiario (CU-03, RF-08).
 */
export default function TestimonioModal({ testimonio, comunidades, isOpen, onClose }) {
    const fileInputRef = useRef(null);

    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        _method: 'POST',
        titulo: '',
        texto: '',
        comunidad_id: '',
        fotografia: '',
        fotografia_archivo: null,
        eliminar_fotografia: false,
        enlace_audiovisual: '',
        estado: 'Publicado',
    });

    const [modoFoto, setModoFoto] = useState('archivo'); // 'archivo' | 'url'
    const [previewFoto, setPreviewFoto] = useState('');

    useEffect(() => {
        clearErrors();
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }

        if (testimonio) {
            const esUrlExterna = Boolean(
                testimonio.fotografia &&
                /^https?:\/\//i.test(testimonio.fotografia) &&
                !testimonio.fotografia.includes('/media/testimonios/')
            );
            setData({
                _method: 'PUT',
                titulo: testimonio.titulo || '',
                texto: testimonio.texto || '',
                comunidad_id: testimonio.comunidad_id || '',
                fotografia: esUrlExterna ? testimonio.fotografia : '',
                fotografia_archivo: null,
                eliminar_fotografia: false,
                enlace_audiovisual: testimonio.enlace_audiovisual || '',
                estado: testimonio.estado || 'Publicado',
            });
            setModoFoto('archivo');
            setPreviewFoto(testimonio.fotografia || '');
        } else {
            reset();
            setData({
                _method: 'POST',
                titulo: '',
                texto: '',
                comunidad_id: comunidades?.[0]?.id_comunidad || '',
                fotografia: '',
                fotografia_archivo: null,
                eliminar_fotografia: false,
                enlace_audiovisual: '',
                estado: 'Publicado',
            });
            setModoFoto('archivo');
            setPreviewFoto('');
        }
    }, [testimonio, isOpen]);

    if (!isOpen) return null;

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setData((prev) => ({
                ...prev,
                fotografia_archivo: file,
                fotografia: '',
                eliminar_fotografia: false,
            }));
            setPreviewFoto(URL.createObjectURL(file));
        }
    };

    const handleUrlFotoChange = (e) => {
        const url = e.target.value;
        setData((prev) => ({
            ...prev,
            fotografia: url,
            fotografia_archivo: null,
            eliminar_fotografia: false,
        }));
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
        setPreviewFoto(url.trim() || (testimonio?.fotografia || ''));
    };

    const handleQuitarFoto = () => {
        setData((prev) => ({
            ...prev,
            fotografia: '',
            fotografia_archivo: null,
            eliminar_fotografia: true,
        }));
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
        setPreviewFoto('');
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (testimonio) {
            post(route('admin.testimonios.update', testimonio.id_testimonio), {
                forceFormData: true,
                onSuccess: () => { onClose(); reset(); },
            });
        } else {
            post(route('admin.testimonios.store'), {
                forceFormData: true,
                onSuccess: () => { onClose(); reset(); },
            });
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-100 text-xs my-auto">
                <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-100">
                    <h3 className="font-bold text-slate-800 text-sm flex items-center space-x-2">
                        <span>💬</span>
                        <span>{testimonio ? 'Modificar Testimonio' : 'Nuevo Testimonio Comunitario'}</span>
                    </h3>
                    <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-600">✕</button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block font-semibold text-slate-700 uppercase mb-1">Título o Protagonista *</label>
                        <input
                            type="text"
                            value={data.titulo}
                            onChange={(e) => setData('titulo', e.target.value)}
                            placeholder="ej. Doña Rosa - Asociación de Hilanderas de San José"
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-emerald-500 focus:border-emerald-500 font-medium"
                            required
                        />
                        {errors.titulo && <p className="text-red-600 mt-1">{errors.titulo}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block font-semibold text-slate-700 uppercase mb-1">Comunidad Beneficiaria *</label>
                            <select
                                value={data.comunidad_id}
                                onChange={(e) => setData('comunidad_id', e.target.value)}
                                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-emerald-500 focus:border-emerald-500"
                                required
                            >
                                <option value="">Seleccionar Comunidad...</option>
                                {comunidades?.map((c) => (
                                    <option key={c.id_comunidad} value={c.id_comunidad}>
                                        {c.nombre} ({c.ubicacion})
                                    </option>
                                ))}
                            </select>
                            {errors.comunidad_id && <p className="text-red-600 mt-1">{errors.comunidad_id}</p>}
                        </div>

                        <div>
                            <label className="block font-semibold text-slate-700 uppercase mb-1">Estado</label>
                            <select
                                value={data.estado}
                                onChange={(e) => setData('estado', e.target.value)}
                                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-emerald-500 focus:border-emerald-500"
                            >
                                <option value="Publicado">Publicado</option>
                                <option value="Borrador">Borrador</option>
                                <option value="Inactivo">Inactivo</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block font-semibold text-slate-700 uppercase mb-1">Relato / Experiencia *</label>
                        <textarea
                            rows={4}
                            value={data.texto}
                            onChange={(e) => setData('texto', e.target.value)}
                            placeholder="Describe cómo el programa o taller de FEDER impactó en su producción artesanal..."
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-emerald-500 focus:border-emerald-500 leading-relaxed font-normal"
                            required
                        />
                        {errors.texto && <p className="text-red-600 mt-1">{errors.texto}</p>}
                    </div>

                    {/* Fotografía del Artesano (Archivo o URL) */}
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                            <label className="font-semibold text-slate-700 uppercase">Fotografía del Artesano (Opcional)</label>
                            <div className="inline-flex rounded-lg bg-slate-200/70 p-0.5 text-[11px]">
                                <button
                                    type="button"
                                    onClick={() => setModoFoto('archivo')}
                                    className={`px-2 py-0.5 rounded-md font-semibold transition ${modoFoto === 'archivo' ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-600 hover:text-slate-800'}`}
                                >
                                    Subir archivo
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setModoFoto('url')}
                                    className={`px-2 py-0.5 rounded-md font-semibold transition ${modoFoto === 'url' ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-600 hover:text-slate-800'}`}
                                >
                                    Pegar URL
                                </button>
                            </div>
                        </div>

                        {modoFoto === 'archivo' ? (
                            <div>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={handleFileChange}
                                    className="w-full file:mr-2 file:py-1 file:px-2.5 file:rounded-md file:border-0 file:text-[11px] file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 cursor-pointer"
                                />
                                <p className="text-[10px] text-slate-500 mt-1">JPG, PNG o WebP (máx. 5 MB).</p>
                                {errors.fotografia_archivo && <p className="text-red-600 mt-1 font-medium">{errors.fotografia_archivo}</p>}
                            </div>
                        ) : (
                            <div>
                                <input
                                    type="url"
                                    value={data.fotografia}
                                    onChange={handleUrlFotoChange}
                                    placeholder="https://ejemplo.com/foto-artesano.jpg"
                                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 font-mono text-[11px] bg-white focus:ring-emerald-500 focus:border-emerald-500"
                                />
                                {errors.fotografia && <p className="text-red-600 mt-1 font-medium">{errors.fotografia}</p>}
                            </div>
                        )}

                        {(previewFoto || data.eliminar_fotografia) && (
                            <div className="flex items-center justify-between pt-1">
                                <div className="flex items-center space-x-2.5">
                                    {previewFoto ? (
                                        <img
                                            src={previewFoto}
                                            alt="Preview"
                                            className="w-11 h-11 object-cover rounded-full border border-slate-300 bg-white"
                                        />
                                    ) : null}
                                    <span className="text-[11px] text-slate-500">
                                        {data.eliminar_fotografia
                                            ? 'Se usará la fotografía predeterminada al guardar'
                                            : data.fotografia_archivo
                                                ? 'Nueva imagen lista para subir'
                                                : 'Vista previa de fotografía'}
                                    </span>
                                </div>
                                {previewFoto && !data.eliminar_fotografia && (
                                    <button
                                        type="button"
                                        onClick={handleQuitarFoto}
                                        className="px-2 py-1 rounded-md text-[11px] font-semibold text-red-600 bg-white border border-red-200 hover:bg-red-50 transition"
                                    >
                                        Quitar foto
                                    </button>
                                )}
                            </div>
                        )}
                    </div>

                    <div>
                        <label className="block font-semibold text-slate-700 uppercase mb-1">Enlace de Video (Opcional)</label>
                        <input
                            type="url"
                            value={data.enlace_audiovisual}
                            onChange={(e) => setData('enlace_audiovisual', e.target.value)}
                            placeholder="https://youtube.com/watch?v=..."
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono text-[11px]"
                        />
                        {errors.enlace_audiovisual && <p className="text-red-600 mt-1">{errors.enlace_audiovisual}</p>}
                    </div>

                    <div className="flex justify-end space-x-2 pt-3 border-t border-slate-100">
                        <button type="button" onClick={onClose} className="px-3.5 py-1.5 rounded-lg text-slate-600 hover:bg-slate-100 font-semibold">
                            Cancelar
                        </button>
                        <button type="submit" disabled={processing} className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold disabled:opacity-50">
                            {processing ? 'Guardando...' : 'Guardar Testimonio'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

