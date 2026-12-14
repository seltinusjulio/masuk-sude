import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';

function normalizeBasePath(rawBase?: string): string {
  if (!rawBase || rawBase === '/') return '/';
  const withLeadingSlash = rawBase.startsWith('/') ? rawBase : `/${rawBase}`;
  return withLeadingSlash.endsWith('/') ? withLeadingSlash : `${withLeadingSlash}/`;
}

export default defineConfig(() => {
  const isTauriBuild = Boolean(
    process.env.TAURI_ENV_PLATFORM || process.env.VITE_TAURI_BUILD === 'true'
  );
  const base = isTauriBuild ? '/' : normalizeBasePath(process.env.VITE_BASE_PATH);

  return {
    base,
    clearScreen: false,
    plugins: [
      react(),
      tailwindcss(),
      ...(!isTauriBuild
        ? [
            VitePWA({
              registerType: 'autoUpdate',
              injectRegister: false,
              includeAssets: [
                'icon.svg',
                'apple-touch-icon.png',
                'pwa-192x192.png',
                'pwa-512x512.png',
              ],
              manifest: {
                id: base,
                name: 'Masuk Sude - Foto Pas Rasio',
                short_name: 'Masuk Sude',
                description:
                  'Adaptasi foto ke berbagai rasio aspek tanpa letterbox atau garis hitam dengan latar belakang blur cerdas.',
                theme_color: '#0e0e0d',
                background_color: '#0e0e0d',
                display: 'standalone',
                start_url: base,
                scope: base,
                icons: [
                  {
                    src: `${base}pwa-192x192.png`,
                    sizes: '192x192',
                    type: 'image/png',
                    purpose: 'any',
                  },
                  {
                    src: `${base}pwa-512x512.png`,
                    sizes: '512x512',
                    type: 'image/png',
                    purpose: 'any',
                  },
                  {
                    src: `${base}pwa-maskable-512x512.png`,
                    sizes: '512x512',
                    type: 'image/png',
                    purpose: 'maskable',
                  },
                ],
              },
              workbox: {
                globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2,jpg,jpeg,webp}'],
              },
              devOptions: {
                enabled: false,
              },
            }),
          ]
        : []),
    ],
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              {
                name: 'vendor-react',
                test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/,
                priority: 20,
              },
              {
                name: 'vendor-icons',
                test: /node_modules[\\/]lucide-react[\\/]/,
                priority: 15,
              },
            ],
          },
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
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

