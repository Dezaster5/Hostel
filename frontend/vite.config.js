// frontend/vite.config.js
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  // Set base to empty string for relative paths in build output for Django
  base: '', 
  build: {
    // Output to frontend/dist
    outDir: './dist', 
    // Place assets in dist/assets
    assetsDir: 'assets', 
    // No need to manually set entry filenames; Vite will resolve from index.html
    // rollupOptions: {
    //   output: {
    //     entryFileNames: `assets/index.js`,
    //     chunkFileNames: `assets/[name].js`,
    //     assetFileNames: `assets/[name].[ext]`
    //   }
    // },
    emptyOutDir: true,
  },
  server: {
    // Keep proxy for development
    proxy: {
      '/api': {
           target: 'http://127.0.0.1:8000',
           changeOrigin: true,
       } 
    }
  }
})
