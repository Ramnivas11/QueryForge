import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

const DEFAULT_ALLOWED_HOSTS = [
  'localhost',
  '127.0.0.1',
  '::1',
  '.run.app',
];

export function resolveAllowedHosts(envValue?: string): string[] {
  const extraHosts = (envValue ?? '')
    .split(',')
    .map((host) => host.trim())
    .filter(Boolean);
  return Array.from(new Set([...DEFAULT_ALLOWED_HOSTS, ...extraHosts]));
}

export default defineConfig(({ command }) => {
  if (command === 'build' && process.env.NODE_ENV !== 'production') {
    process.env.NODE_ENV = 'production';
  }
  const allowedHosts = resolveAllowedHosts(process.env.VITE_ALLOWED_HOSTS);

  return {
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'prompt',
        includeAssets: [
          'favicon.ico',
          'apple-touch-icon.png',
          'icon.svg',
          'icon-maskable.svg',
          'pwa-192x192.png',
          'pwa-512x512.png',
          'pwa-maskable-512x512.png',
        ],
        manifest: {
          id: '/',
          name: 'QueryForge - Browser SQL Practice Platform',
          short_name: 'QueryForge',
          description:
            'Offline in-browser SQL practice workbench with SQLite execution and question bank.',
          theme_color: '#14110e',
          background_color: '#14110e',
          display: 'standalone',
          orientation: 'any',
          start_url: '/',
          scope: '/',
          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
            {
              src: '/icon.svg',
              sizes: 'any',
              type: 'image/svg+xml',
              purpose: 'any',
            },
          ],
        },
        workbox: {
          cleanupOutdatedCaches: true,
          globPatterns: ['**/*.{js,css,html,ico,png,svg,wasm,woff2}'],
          globIgnores: [
            '**/problems/**',
            '**/cheatsheet/**',
            '**/assets/q-*.js',
            '**/assets/searchIndex-*.js',
            '**/social-preview.png',
          ],
          runtimeCaching: [
            {
              urlPattern: /\/assets\/(?:q-\d+-[^/]+|searchIndex-[^/]+)\.js$/,
              handler: 'CacheFirst',
              options: {
                cacheName: 'queryforge-lazy-question-content-v1',
                expiration: {
                  maxEntries: 400,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
          navigateFallback: '/index.html',
          navigateFallbackDenylist: [
            /^\/sitemap\.xml$/,
            /^\/robots\.txt$/,
            /^\/manifest\.webmanifest$/,
            /^\/sw\.js$/,
            /^\/workbox-.*\.js$/,
          ],
          maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        },
        devOptions: {
          enabled: false,
          type: 'module',
        },
      }),
    ],
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              {
                name: 'react-vendor',
                test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/,
                priority: 30,
              },
              {
                name: 'db-schemas',
                test: /src[\\/]data[\\/]schemas[\\/]/,
                priority: 25,
              },
              {
                name: 'sql-engine',
                test: /src[\\/]engine[\\/](?!wasmPreload)/,
                includeDependenciesRecursively: false,
                priority: 20,
              },
              {
                name: 'ui-icons',
                test: /node_modules[\\/]lucide-react[\\/]/,
                minShareCount: 2,
                priority: 15,
              },
            ],
          },
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, 'src'),
      },
    },
    server: {
      port: 3000,
      host: '0.0.0.0',
      strictPort: true,
      allowedHosts,
      hmr: process.env.DISABLE_HMR !== 'true',
    },
    preview: {
      port: 3000,
      host: '0.0.0.0',
      allowedHosts,
    },
  };
});

