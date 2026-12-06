import tailwind from '@tailwindcss/vite';
import { defineConfig, sharpImageService } from 'astro/config';

const publicSite = process.env.PUBLIC_SITE_URL ? new URL(process.env.PUBLIC_SITE_URL) : undefined;
const base = publicSite?.pathname ?? process.env.OBSIDIAN_BASE_PATH ?? '/';

export default defineConfig({
  output: 'static',
  site: publicSite?.origin,
  base,
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  image: { service: sharpImageService({ webp: { effort: 5 }, jpeg: { mozjpeg: true } }) },
  vite: { plugins: [tailwind()] },
});
