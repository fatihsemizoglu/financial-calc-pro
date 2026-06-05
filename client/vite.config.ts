import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],

  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
    // Optimize dependency resolution
    extensions: ['.mjs', '.js', '.ts', '.jsx', '.tsx', '.json'],
  },

  // SSR-specific configuration to prevent React duplicates
  ssr: {
    // Disable SSR for this client-side app
    noExternal: true,
  },

  // Build optimization configuration
  build: {
    // Target modern browsers for smaller bundles
    target: 'es2020',

    // Output directory
    outDir: 'dist',

    // Source map for production
    sourcemap: false,

    // Minification options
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

    // CSS minification
    cssMinify: true,

    // Rollup-specific options
    rollupOptions: {
      // External dependencies that shouldn't be bundled
      external: [],

      // Output configuration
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

        manualChunks: {
          vendor: ['react', 'react-dom', 'wouter'],
          ui: ['framer-motion', 'lucide-react'],
          charts: ['recharts'],
          editor: ['@tiptap/react', '@tiptap/starter-kit'],
          utils: ['zod', 'date-fns'],
        },
      },

      // Treeshaking configuration
      treeshake: {
        moduleSideEffects: false,
        propertyReadSideEffects: false,
        tryCatchDeoptimization: false,
      },
    },

    // Chunk size warning threshold (in KB)
    chunkSizeWarningLimit: 500,
  },

  // Development server optimization
  server: {
    port: 5173,
    host: true,

    // ✅ HMR Configuration - Enable Hot Module Replacement for faster dev
    hmr: {
      protocol: process.env.HMR_PROTOCOL || 'ws',
      host: process.env.HMR_HOST || 'localhost',
      port: process.env.HMR_PORT ? parseInt(process.env.HMR_PORT) : 5173,
    },

    // WebSocket configuration for HMR
    middlewareMode: false,

    // Proxy API requests to backend server
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:5555',
        changeOrigin: true,
        secure: false,
        ws: true, // Enable WebSocket proxying
      },
      '/auth': {
        target: 'http://127.0.0.1:5555',
        changeOrigin: true,
        secure: false,
      },
      '/ws': {
        target: 'ws://127.0.0.1:5555',
        changeOrigin: true,
        ws: true, // Enable WebSocket
      },
    },
  },

  // Optimize dependencies - prevent React duplicates
  optimizeDeps: {
    include: ['react', 'react-dom'],
    exclude: ['react-router-dom', 'react-helmet-async'],
  },

  // CSS configuration
  css: {
    postcss: './postcss.config.js',
  },

  // ESBuild options
  esbuild: {
    // JSX transformation
    jsx: 'automatic',
    // Drop console in production
    drop: process.env.NODE_ENV === 'production' ? ['console', 'debugger'] : [],
    // Legal comments handling
    legalComments: 'none',
  },
});
