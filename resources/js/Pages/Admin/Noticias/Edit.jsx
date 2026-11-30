import React, { useEffect, useRef, useState } from 'react';
import { Head, Link, useForm, router } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import GaleriaModal from './GaleriaModal';
import GaleriaLista from './GaleriaLista';

/**
 * Edición de Noticia y Gestión de Galería Multimedia (CU-03, RF-01, RF-02).
 */
export default function Edit({ noticia, imagenPredeterminada }) {
    const fileInputRef = useRef(null);

    const { data, setData, post, processing, errors } = useForm({
        _method: 'PUT',
        titulo: noticia.titulo || '',
        contenido: noticia.contenido || '',
        etiquetas: noticia.etiquetas || '',
        estado: noticia.estado || 'Publicado',
        fecha_publicacion: noticia.fecha_publicacion ? noticia.fecha_publicacion.split('T')[0] : '',
        imagen_archivo: null,
        eliminar_imagen: false,
    });

    const [modalGaleriaOpen, setModalGaleriaOpen] = useState(false);
    const [previewUrl, setPreviewUrl] = useState(noticia.imagen_principal);

    const esPredeterminadaActual =
        !noticia.imagen_principal || noticia.imagen_principal === imagenPredeterminada;

    useEffect(() => {
        if (!data.imagen_archivo && !data.eliminar_imagen) {
            setPreviewUrl(noticia.imagen_principal);
        }
    }, [noticia.imagen_principal]);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setData((prev) => ({
                ...prev,
                imagen_archivo: file,
                eliminar_imagen: false,
            }));
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const handleCancelarNuevaImagen = () => {
        setData((prev) => ({
            ...prev,
            imagen_archivo: null,
            eliminar_imagen: false,
        }));
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
        setPreviewUrl(noticia.imagen_principal);
    };

    const handleQuitarPortada = () => {
        setData((prev) => ({
            ...prev,
            imagen_archivo: null,
            eliminar_imagen: true,
        }));
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
        setPreviewUrl(imagenPredeterminada);
    };

    const handleDeshacerQuitar = () => {
        setData((prev) => ({
            ...prev,
            eliminar_imagen: false,
        }));
        setPreviewUrl(noticia.imagen_principal);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('admin.noticias.update', noticia.id_noticia), {
            forceFormData: true,
            onSuccess: () => {
                setData((prev) => ({
                    ...prev,
                    imagen_archivo: null,
                    eliminar_imagen: false,
                }));
                if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                }
            },
        });
    };

    const handleEliminarMultimedia = (item) => {
        if (confirm(`¿Eliminar el elemento multimedia "${item.titulo}" de la galería?`)) {
            router.delete(route('admin.galeria.destroy', item.id_multimedia));
        }
    };

    return (
        <AdminLayout title={`Editar: ${noticia.titulo}`}>
            <Head title={`Editar Noticia #${noticia.id_noticia} - Portal FEDER`} />

            <div className="max-w-5xl mx-auto space-y-8">
                {/* Cabecera */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                        <h2 className="text-xl font-bold text-slate-800">Modificar Noticia #{noticia.id_noticia}</h2>
                        <p className="text-xs text-slate-500">Autor: {noticia.usuario?.nombre_completo || 'Personal FEDER'}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                        <Link
                            href={route('admin.noticias.index')}
                            className="px-3.5 py-1.5 rounded-lg bg-slate-800 text-xs font-semibold text-white hover:bg-slate-900 transition"
                        >
                            ← Volver al Listado
                        </Link>
                    </div>
                </div>

                {/* Formulario Principal de la Noticia */}
                <form onSubmit={handleSubmit} className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-5 text-xs">
                    <div>
                        <label className="block font-semibold text-slate-700 uppercase mb-1">Título de la Publicación *</label>
                        <input
                            type="text"
                            value={data.titulo}
                            onChange={(e) => setData('titulo', e.target.value)}
                            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:ring-emerald-500 focus:border-emerald-500 font-medium"
                            required
                        />
                        {errors.titulo && <p className="text-red-600 mt-1">{errors.titulo}</p>}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                            <label className="block font-semibold text-slate-700 uppercase mb-1">Estado</label>
                            <select
                                value={data.estado}
                                onChange={(e) => setData('estado', e.target.value)}
                                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-emerald-500 focus:border-emerald-500 font-medium"
                            >
                                <option value="Publicado">Publicado</option>
                                <option value="Borrador">Borrador</option>
                                <option value="Archivado">Archivado</option>
                            </select>
                        </div>

                        <div>
                            <label className="block font-semibold text-slate-700 uppercase mb-1">Fecha</label>
                            <input
                                type="date"
                                value={data.fecha_publicacion}
                                onChange={(e) => setData('fecha_publicacion', e.target.value)}
                                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-emerald-500 focus:border-emerald-500"
                            />
                        </div>

                        <div>
                            <label className="block font-semibold text-slate-700 uppercase mb-1">Etiquetas</label>
                            <input
                                type="text"
                                value={data.etiquetas}
                                onChange={(e) => setData('etiquetas', e.target.value)}
                                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-emerald-500 focus:border-emerald-500"
                            />
                        </div>
                    </div>

                    {/* Imagen Principal */}
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                        <div className="space-y-1.5">
                            <label className="block font-semibold text-slate-700 uppercase">Actualizar Portada (Opcional)</label>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                onChange={handleFileChange}
                                className="w-full file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 cursor-pointer"
                            />
                            <p className="text-[11px] text-slate-500">
                                Formatos permitidos: JPG, PNG o WebP (máx. 5 MB).
                            </p>
                            {errors.imagen_archivo && (
                                <p className="text-red-600 text-[11px] font-medium">{errors.imagen_archivo}</p>
                            )}
                        </div>

                        {previewUrl && (
                            <div className="flex items-center gap-3">
                                <img
                                    src={previewUrl}
                                    alt="Portada"
                                    className="h-20 w-32 object-cover rounded-lg border border-slate-200 shadow-xs shrink-0 bg-white"
                                />
                                <div className="flex flex-col items-start gap-1.5 min-w-0">
                                    {data.imagen_archivo ? (
                                        <>
                                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-700">
                                                Nueva portada lista para guardar
                                            </span>
                                            <button
                                                type="button"
                                                onClick={handleCancelarNuevaImagen}
                                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold text-slate-600 bg-white border border-slate-300 hover:bg-slate-100 transition"
                                            >
                                                Cancelar selección
                                            </button>
                                        </>
                                    ) : data.eliminar_imagen ? (
                                        <>
                                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-100 text-amber-800">
                                                Se restaurará la predeterminada al guardar
                                            </span>
                                            <button
                                                type="button"
                                                onClick={handleDeshacerQuitar}
                                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 transition"
                                            >
                                                Deshacer
                                            </button>
                                        </>
                                    ) : esPredeterminadaActual ? (
                                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-200 text-slate-600">
                                            Portada predeterminada
                                        </span>
                                    ) : (
                                        <>
                                            <span className="text-[11px] font-medium text-slate-500">
                                                Portada activa
                                            </span>
                                            <button
                                                type="button"
                                                onClick={handleQuitarPortada}
                                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold text-red-600 bg-white border border-red-200 hover:bg-red-50 hover:border-red-300 transition"
                                            >
                                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                                Quitar y usar predeterminada
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    <div>
                        <label className="block font-semibold text-slate-700 uppercase mb-1">Contenido de la Noticia *</label>
                        <textarea
                            rows={8}
                            value={data.contenido}
                            onChange={(e) => setData('contenido', e.target.value)}
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-emerald-500 focus:border-emerald-500 leading-relaxed font-normal"
                            required
                        />
                    </div>

                    <div className="flex justify-end pt-3 border-t border-slate-100">
                        <button
                            type="submit"
                            disabled={processing}
                            className="px-6 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow transition disabled:opacity-50"
                        >
                            {processing ? 'Guardando...' : 'Actualizar Publicación'}
                        </button>
                    </div>
                </form>

                {/* Galería Multimedia de la Noticia */}
                <GaleriaLista
                    galerias={noticia.galerias}
                    onAddClick={() => setModalGaleriaOpen(true)}
                    onDeleteClick={handleEliminarMultimedia}
                />
            </div>

            <GaleriaModal
                noticiaId={noticia.id_noticia}
                isOpen={modalGaleriaOpen}
                onClose={() => setModalGaleriaOpen(false)}
            />
        </AdminLayout>
    );
}
