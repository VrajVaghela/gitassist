import path from "path"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

// Separate config for content script - must be IIFE format
export default defineConfig({
  base: './',
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  define: {
    'process.env.NODE_ENV': JSON.stringify('production'),
    'process.env': JSON.stringify({ NODE_ENV: 'production' }),
    'process': JSON.stringify({}),
  },
  build: {
    outDir: 'dist',
    emptyOutDir: false, // Don't clear - main build runs first
    lib: {
      entry: path.resolve(__dirname, 'src/content/content-script.tsx'),
      name: 'ContentScript',
      formats: ['iife'],
      fileName: () => 'content.js',
    },
    rollupOptions: {
      output: {
        // Inline all dependencies into content.js
        inlineDynamicImports: true,
        // Don't use external dependencies
        extend: true,
      }
    }
  },
});
