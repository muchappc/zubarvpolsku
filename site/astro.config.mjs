import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://www.zubarivpolsku.cz',
  output: 'static',
  adapter: vercel(),
  trailingSlash: 'never',
  security: { checkOrigin: false },
  integrations: [sitemap({ filter: (p) => !p.includes('/dekujeme') })],
});
