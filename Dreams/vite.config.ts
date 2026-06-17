import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

import { cloudflare } from "@cloudflare/vite-plugin";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react({
    // Optimize JSX runtime
    jsxRuntime: 'automatic',
  }), tailwindcss(), cloudflare()],
  build: {
    // Optimize build output
    minify: 'esbuild',
    cssMinify: 'esbuild',
    target: 'es2015',
    // Increase chunk size warning limit
    chunkSizeWarningLimit: 1000,
    // Enable CSS code splitting
    cssCodeSplit: true,
    // Optimize assets
    assetsInlineLimit: 4096,
    rollupOptions: {
      output: {
        // Optimize chunk splitting
        manualChunks(id) {
          if (id.includes('node_modules')) {
            // React core
            if (id.includes('react') || id.includes('react-dom')) {
              return 'vendor-react';
            }
            // React Router
            if (id.includes('react-router')) {
              return 'vendor-router';
            }
            // Animation libraries
            if (id.includes('gsap') || id.includes('framer-motion')) {
              return 'vendor-animation';
            }
            // UI libraries
            if (id.includes('lucide-react') || id.includes('react-hot-toast')) {
              return 'vendor-ui';
            }
            // Other vendors
            return 'vendor';
          }
        },
        // Optimize asset file names
        assetFileNames: (assetInfo) => {
          const info = assetInfo.name?.split('.') || [];
          const ext = info[info.length - 1];
          if (/png|jpe?g|svg|gif|tiff|bmp|ico|webp/i.test(ext)) {
            return `assets/images/[name]-[hash][extname]`;
          } else if (/woff2?|ttf|otf|eot/i.test(ext)) {
            return `assets/fonts/[name]-[hash][extname]`;
          }
          return `assets/[name]-[hash][extname]`;
        },
        chunkFileNames: 'assets/js/[name]-[hash].js',
        entryFileNames: 'assets/js/[name]-[hash].js',
      }
    },
    // Enable source maps for production debugging (optional)
    sourcemap: false,
  },
  esbuild: {
    // Remove console and debugger in production
    drop: ['console', 'debugger'],
    // Optimize pure annotations
    pure: ['console.log', 'console.info', 'console.debug'],
    // Enable legal comments
    legalComments: 'none',
  },
  // Optimize dependencies
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-router-dom',
      'framer-motion',
      'gsap',
      'axios',
    ],
    exclude: ['@tanstack/react-query'],
  },
  // Server configuration
  server: {
    // Enable HMR
    hmr: true,
    // Optimize file watching
    watch: {
      usePolling: false,
    },
  },
  // Preview configuration
  preview: {
    port: 4173,
    strictPort: false,
  },
})