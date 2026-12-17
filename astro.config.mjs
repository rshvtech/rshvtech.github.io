import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import { mdxComponents } from './src/components/mdx-components';

export default defineConfig({
  site: 'https://pynotes.example.in',
  integrations: [
    tailwind(),
    mdx({
      components: mdxComponents,
    }),
    react(),
  ],
  markdown: {
    shikiConfig: {
      theme: 'github-dark',
      wrap: true,
    },
  },
  outDir: 'dist',
});
