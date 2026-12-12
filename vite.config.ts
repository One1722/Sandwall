import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { CONFIG } from './src/config.ts'

// Fills %SITE_URL% in index.html from CONFIG so there is one place to set the domain.
const siteUrl = {
  name: 'site-url',
  transformIndexHtml: (html: string) => html.replaceAll('%SITE_URL%', CONFIG.SITE_URL.replace(/\/$/, '')),
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), siteUrl],
  test: {
    include: ['src/**/*.test.ts'],
  },
})
