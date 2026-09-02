import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import dotenv from 'dotenv';
import { visualizer } from 'rollup-plugin-visualizer';

// Load environment variables for build time injection
// In Vercel, these come from platform environment variables
// In local development, these come from .env.production or NODE_ENV-specific .env files
dotenv.config({ path: `.env.${process.env.NODE_ENV}` });
dotenv.config({ path: `.env.production` });
dotenv.config({ path: `.env` });

// Workaround for recharts@2.15.4 packaging bug: the npm package is missing
// the entire es6/util/cursor/ directory while es6/component/Cursor.js imports from it.
function rechartsCursorFix(): Plugin {
  const cursorModuleNames = ['getCursorRectangle', 'getCursorPoints', 'getRadialCursorPoints'];
  return {
    name: 'recharts-cursor-fix',
    enforce: 'pre',
    resolveId(id, importer) {
      if (!importer?.includes('recharts/es6/component/Cursor.js')) {
        return null;
      }
      const name = cursorModuleNames.find((n) => id.includes(`util/cursor/${n}`) || id.endsWith(n));
      if (name) {
        return path.resolve(
          import.meta.dirname,
          'client',
          'src',
          'lib',
          'recharts-cursor',
          `${name}.ts`,
        );
      }
      return null;
    },
  };
}

// Inject environment variables from process.env (set by Vercel) into Vite client
function getDefineConfig() {
  const define: Record<string, string> = {};

  const rawApiUrl = process.env.VITE_API_URL;
  if (!rawApiUrl) {
    console.warn(
      '[Vite Build] VITE_API_URL tanımlı değil. Üretim fallback değerine dönülüyor: ' +
        'https://financialcalcpro.vercel.app/api',
    );
  }
  define['import.meta.env.VITE_API_URL'] = JSON.stringify(
    rawApiUrl || 'https://financialcalcpro.vercel.app/api',
  );

  if (process.env.NODE_ENV !== 'production') {
    console.log('[Vite Build] Environment variables loaded:');
    console.log('  VITE_API_URL:', rawApiUrl || '(fallback)');
    console.log('  SUPABASE_URL:', process.env.SUPABASE_URL);
    console.log('[Vite Build] Define config:', define);
  }

  return define;
}

export default defineConfig({
  plugins: [
    react(),
    rechartsCursorFix(),
    ...(process.env.NODE_ENV !== 'production' && process.env.REPL_ID !== undefined
      ? [
          await import('@replit/vite-plugin-cartographer').then((m) => m.cartographer()),
          await import('@replit/vite-plugin-dev-banner').then((m) => m.devBanner()),
        ]
      : []),
  ],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, 'client', 'src'),
      '@shared': path.resolve(import.meta.dirname, 'shared'),
      '@assets': path.resolve(import.meta.dirname, 'attached_assets'),
      // Force single React instance to avoid hook errors
      react: path.resolve(import.meta.dirname, 'node_modules', 'react'),
      'react-dom': path.resolve(import.meta.dirname, 'node_modules', 'react-dom'),
      'react/jsx-runtime': path.resolve(
        import.meta.dirname,
        'node_modules',
        'react',
        'jsx-runtime.js',
      ),
      'react/jsx-dev-runtime': path.resolve(
        import.meta.dirname,
        'node_modules',
        'react',
        'jsx-dev-runtime.js',
      ),
    },
    dedupe: ['react', 'react-dom', 'react/jsx-runtime', 'react/jsx-dev-runtime'],
  },
  // Inject environment variables at build time
  define: getDefineConfig(),

  root: path.resolve(import.meta.dirname, 'client'),
  cacheDir: path.resolve(import.meta.dirname, 'node_modules/.vite'),
  server: {
    port: 5555,
    host: '127.0.0.1',

    // ✅ HMR Configuration - Enable for faster development
    hmr: {
      protocol: process.env.HMR_PROTOCOL || 'ws',
      host: process.env.HMR_HOST || 'localhost',
      port: process.env.HMR_PORT ? parseInt(process.env.HMR_PORT) : 5555,
    },

    fs: {
      strict: true,
      deny: ['**/.*'],
    },

    watch: {
      usePolling: false,
      interval: 500,
      ignored: ['**/node_modules/**', '**/dist/**', '**/.git/**'],
    },

    proxy: {
      '/api': {
        target: 'http://127.0.0.1:5555',
        changeOrigin: true,
        secure: false,
      },
      '/auth': {
        target: 'http://127.0.0.1:5555',
        changeOrigin: true,
        secure: false,
      },
      '/ws': {
        target: 'ws://127.0.0.1:5555',
        ws: true,
      },
    },
  },
  optimizeDeps: {
    include: ['react', 'react-dom', 'react/jsx-runtime', 'react/jsx-dev-runtime'],
  },
  // Strip noisy console calls from production bundles (tree-shaken as pure).
  // console.warn / console.error are kept for runtime diagnostics.
  esbuild:
    process.env.NODE_ENV === 'production'
      ? { pure: ['console.log', 'console.debug', 'console.info'] }
      : undefined,
  build: {
    outDir: path.resolve(import.meta.dirname, 'dist/public'),
    emptyOutDir: true,
    // Performance optimizations
    target: 'esnext',
    minify: 'esbuild',
    cssMinify: true,
    sourcemap: process.env.NODE_ENV === 'development',
    rollupOptions: {
      // Two entry points: the full SPA (index.html) and the lightweight
      // embeddable widget (embed.html → embed-main.tsx) used by /embed/:slug
      // iframes. The embed entry skips Sentry/GA/fonts/SW and the App provider
      // tree, so third-party sites embedding a calculator get a tiny bundle.
      input: {
        main: path.resolve(import.meta.dirname, 'client', 'index.html'),
        embed: path.resolve(import.meta.dirname, 'client', 'embed.html'),
      },
      plugins: [
        visualizer({
          open: false,
          filename: 'dist/stats.html', // Analiz dosyası
          gzipSize: true, // Gzip boyutunu hesaplar
          brotliSize: true, // Brotli boyutunu hesaplar
        }),
      ],
      output: {
        // Manual chunk splitting for better caching
        manualChunks: (id) => {
          if (!id.includes('node_modules')) return undefined;

          // Vendor chunks
          if (
            id.includes('node_modules/react/') ||
            id.includes('node_modules/react-dom/') ||
            id.includes('node_modules/scheduler/')
          ) {
            return 'react-vendor';
          }
          if (id.includes('node_modules/@tanstack/react-query')) {
            return 'react-query-vendor';
          }
          if (id.includes('node_modules/lucide-react')) {
            return 'ui-icons';
          }
          if (id.includes('node_modules/framer-motion')) {
            return 'animation-vendor';
          }
          if (id.includes('node_modules/wouter')) {
            return 'router-vendor';
          }
          if (id.includes('node_modules/@tiptap')) {
            return 'tiptap-vendor';
          }
          if (id.includes('node_modules/recharts')) {
            return 'charts-vendor';
          }
          // clsx / class-variance-authority are shared by the entry chunk (via
          // cva in shadcn components) AND by recharts. Without this split,
          // Rollup hoists the shared clsx module into charts-vendor, so the
          // entry statically imports it from there — which force-preloads the
          // whole ~370KB recharts chunk on every page load just for clsx.
          // Giving clsx its own tiny chunk keeps recharts out of the first paint.
          if (
            id.includes('node_modules/clsx') ||
            id.includes('node_modules/class-variance-authority')
          ) {
            return 'ui-utils';
          }
          if (id.includes('node_modules/dompurify')) {
            return 'sanitize-vendor';
          }

          // Component chunks
          if (id.includes('client/src/pages/admin/Dashboard.tsx')) {
            return 'admin-dashboard';
          }
          if (id.includes('client/src/pages/admin/BlogManagement.tsx')) {
            return 'admin-blog';
          }
          if (id.includes('client/src/pages/admin/Calculations.tsx')) {
            return 'admin-calculations';
          }
          if (id.includes('client/src/pages/admin/Categories.tsx')) {
            return 'admin-categories';
          }
          if (id.includes('client/src/pages/admin/Settings.tsx')) {
            return 'admin-settings';
          }

          return undefined;
        },
        // Optimize chunk names for better caching
        chunkFileNames: 'assets/js/[name]-[hash].js',
        entryFileNames: 'assets/js/[name]-[hash].js',
        assetFileNames: (assetInfo) => {
          if (assetInfo.name?.endsWith('.css')) {
            return 'assets/css/[name]-[hash][extname]';
          }
          if (assetInfo.name?.match(/\.(png|jpe?g|svg|gif|webp|ico)$/)) {
            return 'assets/images/[name]-[hash][extname]';
          }
          if (assetInfo.name?.match(/\.(woff2?|ttf|eot)$/)) {
            return 'assets/fonts/[name]-[hash][extname]';
          }
          return 'assets/[name]-[hash][extname]';
        },
      },
      // External dependencies - don't bundle CDN resources
      external:
        process.env.NODE_ENV === 'production'
          ? [
              // Add any CDN externals here if needed
            ]
          : [],
    },
    // Chunk size warnings
    chunkSizeWarningLimit: 1000,
    // Asset handling
    assetsDir: 'assets',
    // Disable inlining — JS modules as data URIs trigger strict MIME type
    // enforcement in browsers (Failed to load module script: MIME type of
    // 'application/octet-stream'). Inline only assets under 100 bytes.
    assetsInlineLimit: 100,
    // CSS code splitting - disabled to prevent [vite:html-inline-proxy] error
    cssCodeSplit: false,
    // Compression
    reportCompressedSize: true,
  },
});
