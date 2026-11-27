import { defineConfig } from 'astro/config';

// GitHub Pages project site: https://nvg-games.github.io/iron-crusader/
// With a custom domain later: set SITE_URL to the domain and SITE_BASE to "/".
const site = process.env.SITE_URL ?? 'https://nvg-games.github.io';
const base = process.env.SITE_BASE ?? '/iron-crusader';

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
});
