import { jobsMobileDB } from '@jobs/mobile-db/vite';
import { defineConfig } from 'vite'
import uni from '@dcloudio/vite-plugin-uni'

declare const process: { env: { UNI_PLATFORM?: string } }

export default defineConfig({
  plugins: [uni(), ...(process.env.UNI_PLATFORM === 'h5' ? [jobsMobileDB({ demo: true })] : [])],
  optimizeDeps: {
    // Vite serves the linked Demo package as source, but JsBarcode ships CommonJS.
    include: ['@jobs-uni/demos > jsbarcode'],
  },
})
