import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';

export default defineConfig({
    resolve: {
        extensions: ['.ts', '.mts', '.mjs', '.js', '.jsx', '.tsx', '.json'],
    },
    build: {
        lib: {
            entry: fileURLToPath(new URL('./index.ts', import.meta.url)),
            formats: ['es'],
            fileName: () => 'index.js',
        },
        outDir: 'dist',
        emptyOutDir: true,
        sourcemap: true,
        rolldownOptions: {
            external: ['events'],
        },
    },
});
