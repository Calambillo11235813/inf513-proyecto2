import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react';

export default defineConfig(({ command }) => ({
    // Ruta relativa en build para que los chunks dinámicos de React funcionen en cualquier subdirectorio
    base: command === 'build' ? './' : '',
    plugins: [
        laravel({
            input: 'resources/js/app.jsx',
            refresh: true,
        }),
        react(),
    ],
}));
