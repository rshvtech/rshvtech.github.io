import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';

export default defineConfig({
  site: 'https://pynotes.example.in',
  integrations: [
    tailwind(),
    mdx(),
    react(),
  ],
  vite: {
    worker: {
      format: 'es',
    },
  },
  markdown: {
    shikiConfig: {
      theme: 'github-dark',
      wrap: true,
    },
  },
  outDir: 'dist',
});
