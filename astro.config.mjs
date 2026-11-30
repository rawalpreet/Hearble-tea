// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://rawalpreet.github.io',
  base: '/Hearble-tea/',
  integrations: [],
  vite: {
    plugins: [tailwindcss()],
  },
});
