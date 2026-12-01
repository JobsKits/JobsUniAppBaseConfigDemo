import { defineConfig } from 'vite'
import uni from '@dcloudio/vite-plugin-uni'

export default defineConfig({
  plugins: [uni()],
  optimizeDeps: {
    // Vite serves the linked Demo package as source, but JsBarcode ships CommonJS.
    include: ['@jobs-uni/demos > jsbarcode'],
  },
})
