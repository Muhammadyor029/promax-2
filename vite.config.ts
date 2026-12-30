import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';

import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    appType: 'mpa',
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'vesna-interactive-shell',
        generateBundle(_, bundle) {
          const files = Object.keys(bundle).filter(name => !name.startsWith('assets/index-') && /^assets\/.*\.(js|css)$/.test(name));
          this.emitFile({ type: 'asset', fileName: 'offline-assets.json', source: JSON.stringify(files.map(name => '/' + name)) });
        },
        transformIndexHtml: {
          order: 'pre',
          handler(html) {
            const marker = '<!--VESNA_INTERACTIVE_SHELL-->';
            if (!html.includes(marker)) return html;
            const shell = readFileSync(resolve(import.meta.dirname, 'src/alif/scene-shell.html'), 'utf8');
            return html.replace(marker, () => shell);
          },
        },
      },
    ],
    resolve: {
      alias: {
        '@': import.meta.dirname,
      },
    },
    build: {
      rolldownOptions: {
        input: ['', 'harflar', 'matematika', 'oyinlar', 'sfera', 'yoriqnoma'].map((page) =>
          resolve(import.meta.dirname, page, 'index.html')
        ),
        output: {
          codeSplitting: {
            groups: [
              { name: 'three', test: /[\\/]node_modules[\\/]three[\\/]/ },
              { name: 'gsap', test: /[\\/]node_modules[\\/]gsap[\\/]/ },
            ],
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
