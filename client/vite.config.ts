import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { defineConfig } from 'vitest/config'

export default defineConfig(({ mode }) => ({
    // `pnpm build:apercu` : toute l'app dans un seul fichier HTML, en mode essai.
    plugins: [
        react(),
        tailwindcss(),
        ...(mode === 'apercu' ? [viteSingleFile()] : []),
    ],
    build: { outDir: mode === 'apercu' ? 'dist-apercu' : 'dist' },
    test: {
        environment: 'jsdom',
        setupFiles: './src/setupTests.ts',
        globals: true,
        include: ['tests/**/*.test.{ts,tsx}'],
        coverage: { provider: 'v8' },
    },
}))
