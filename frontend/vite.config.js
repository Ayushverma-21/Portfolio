import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { metadataTags, pageTitle } from './src/metadata.js';
import { contactDevPlugin } from './scripts/contact-dev-plugin.js';

export default defineConfig({
  plugins: [contactDevPlugin(), react(), tailwindcss(), {
    name: 'portfolio-metadata',
    transformIndexHtml(html) {
      const escapedTitle = pageTitle.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
      return { html: html.replace(/<title>.*?<\/title>/, `<title>${escapedTitle}</title>`), tags: metadataTags() };
    },
  }],
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': 'http://localhost:8080',
    },
  },
});
