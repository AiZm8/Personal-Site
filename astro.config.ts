import { defineConfig, fontProviders } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  // The site's public address.
  site: 'https://aizm.dev',
  // Every page lives at a path that ends in a slash, in dev and in production.
  trailingSlash: 'always',
  integrations: [mdx(), sitemap()],
  fonts: [
    {
      // Lora, under the name its subset carries. Its licence reserves the name
      // "Lora" for unmodified copies (design-language.md, section 3.5).
      provider: fontProviders.local(),
      name: 'Reading Serif',
      cssVariable: '--font-reading',
      fallbacks: ['Georgia', 'serif'],
      options: {
        variants: [{ weight: '400 700', style: 'normal', src: ['./src/assets/fonts/lora-subset.woff2'] }],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'Anybody',
      cssVariable: '--font-anybody',
      fallbacks: ['Arial Black', 'sans-serif'],
      options: {
        variants: [{ weight: '400 900', style: 'normal', stretch: '75% 150%', src: ['./src/assets/fonts/anybody-subset.woff2'] }],
      },
    },
  ],
});
