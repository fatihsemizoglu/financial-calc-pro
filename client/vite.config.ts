import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src/service-worker',
      filename: 'sw.ts',
      injectManifest: {
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
      },
      manifest: false,
      devOptions: {
        enabled: false,
      },
      pwaAssets: {
        disabled: true,
      },
    }),
  ],

  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
    extensions: ['.mjs', '.js', '.ts', '.jsx', '.tsx', '.json'],
  },

  ssr: {
    noExternal: true,
  },

  build: {
    target: 'es2020',
    outDir: 'dist',
    sourcemap: false,
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
        passes: 2,
      },
      mangle: {
        safari10: true,
      },
      format: {
        comments: false,
      },
    },
    cssMinify: true,
    rollupOptions: {
      external: [],
      output: {
        chunkFileNames: 'js/[name]-[hash].js',
        entryFileNames: 'js/[name]-[hash].js',
        assetFileNames: (assetInfo: { name?: string }) => {
          const name = assetInfo.name || 'asset';
          const info = name.split('.');
          const ext = info[info.length - 1] || 'bin';
          const baseName = info.slice(0, -1).join('.') || 'asset';

          if (/\.(png|jpe?g|gif|svg|webp|ico)$/i.test(name)) {
            return `images/[name]-[hash].${ext}`;
          }
          if (/\.(css)$/i.test(name)) {
            return `css/[name]-[hash].${ext}`;
          }
          if (/\.(woff2?|eot|ttf|otf)$/i.test(name)) {
            return `fonts/[name]-[hash].${ext}`;
          }
          return `[name]-[hash].${ext}`;
        },

        manualChunks(id: string) {
          if (id.includes('/node_modules/')) {
            if (
              id.includes('/react/') ||
              id.includes('/react-dom/') ||
              id.includes('/wouter/') ||
              id.includes('/scheduler/')
            ) {
              return 'vendor';
            }
            if (id.includes('/framer-motion/') || id.includes('/lucide-react/')) {
              return 'ui';
            }
            if (id.includes('/recharts/')) {
              return 'charts';
            }
            if (id.includes('/@tiptap/')) {
              return 'editor';
            }
            if (id.includes('/zod/') || id.includes('/date-fns/')) {
              return 'utils';
            }
          }
        },
      },

      treeshake: {
        moduleSideEffects: true,
        propertyReadSideEffects: false,
        tryCatchDeoptimization: false,
      },
    },

    chunkSizeWarningLimit: 500,
  },

  server: {
    port: 5173,
    host: true,

    hmr: {
      protocol: process.env.HMR_PROTOCOL || 'ws',
      host: process.env.HMR_HOST || 'localhost',
      port: process.env.HMR_PORT ? parseInt(process.env.HMR_PORT) : 5173,
    },

    middlewareMode: false,

    proxy: {
      '/api': {
        target: 'http://127.0.0.1:5555',
        changeOrigin: true,
        secure: false,
        ws: true,
      },
      '/auth': {
        target: 'http://127.0.0.1:5555',
        changeOrigin: true,
        secure: false,
      },
      '/ws': {
        target: 'ws://127.0.0.1:5555',
        changeOrigin: true,
        ws: true,
      },
    },
  },

  optimizeDeps: {
    include: ['react', 'react-dom'],
    exclude: ['react-router-dom', 'react-helmet-async'],
  },

  css: {
    postcss: './postcss.config.js',
  },

  esbuild: {
    jsx: 'automatic',
    drop: process.env.NODE_ENV === 'production' ? ['console', 'debugger'] : [],
    legalComments: 'none',
  },
});
