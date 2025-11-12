import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': '/src',
    },
  },
  build: {
    sourcemap: false,
    // Minimize bundle size
    minify: 'esbuild',
    rollupOptions: {
      output: {
        manualChunks: {
          // React core
          'react-vendor': ['react', 'react-dom'],
          // UI framework
          mantine: ['@mantine/core', '@mantine/hooks'],
          // Charts library
          charts: ['@nivo/core', '@nivo/line'],
          // DnD functionality
          dnd: ['@dnd-kit/core', '@dnd-kit/sortable', '@dnd-kit/utilities'],
          // Internationalization
          i18n: ['i18next', 'i18next-browser-languagedetector', 'react-i18next'],
          // Database and utilities
          utils: ['dexie', 'dexie-react-hooks', 'zustand', 'wouter'],
          // Icons
          icons: ['@tabler/icons-react'],
        },
      },
    },
  },
  server: {
    host: true,
    watch: {
      usePolling: true,
      interval: 100,
    },
    hmr: {
      overlay: true,
    },
  },
});
