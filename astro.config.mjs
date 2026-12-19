// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

/**
 * The public URL. Canonical links, absolute Open Graph image URLs and the
 * sitemap all depend on it. Set SITE_URL when deploying, for example
 * SITE_URL=https://deon-portfolio.vercel.app on Vercel.
 */
const site = process.env.SITE_URL;

export default defineConfig({
  site,
  integrations: site ? [sitemap()] : [],
});
