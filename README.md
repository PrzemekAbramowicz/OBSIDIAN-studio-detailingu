# OBSIDIAN Detailing Studio

A Polish-language portfolio site for a fictional automotive detailing studio in Warsaw. It presents paint correction, ceramic coatings, paint protection film, interior care and full detailing. The photography and contact details are marked as examples where relevant. The contact form validates locally and never transmits data.

![Desktop preview of OBSIDIAN Detailing Studio](output/playwright/obsidian-desktop.png)

[Full desktop page](output/playwright/obsidian-page.webp) · [Mobile preview](output/playwright/obsidian-mobile.png) · [Full mobile page](output/playwright/obsidian-mobile-page.webp)

## Stack and structure

- Astro statically generates the landing page and the responsive images. Tailwind CSS 4 provides the component utilities and design tokens, alongside the original layout and motion rules.
- TypeScript powers the menu, service previews, gallery, comparison slider and demo form. GSAP, ScrollTrigger and Lenis load separately from the interaction script. Astro renders the HTML and Lucide SVGs at build time.
- Playwright and axe-core cover interactions and accessibility. Astro Check, ESLint and Prettier verify the source.

| Directory         | Responsibility                                                       |
| ----------------- | -------------------------------------------------------------------- |
| `src/pages/`      | Static route and page composition                                    |
| `src/layouts/`    | HTML shell, font preload and metadata                                |
| `src/components/` | Page sections, form, lightbox and reusable UI                        |
| `src/data/`       | Site information, services, gallery, FAQ, process and image variants |
| `src/styles/`     | Tailwind theme, custom reset, layout and interaction styles          |
| `src/scripts/`    | Client interactions and scroll animations                            |
| `src/assets/`     | Original photography, crops, fonts and SVG icons                     |
| `tests/`          | TypeScript browser suite                                             |

## Local development

Use Node.js 24 LTS (24.16 or later) and npm.

```sh
npm ci
npm run dev
npm run typecheck
npm run lint
npx playwright install chromium
npm test
npm run build
npm run preview
```

Set `OBSIDIAN_BROWSER_CHANNEL=chrome` to test with an installed Chrome. Set `OBSIDIAN_TEST_PRODUCTION=1` after building to use the production preview. Set `OBSIDIAN_SCREENSHOTS=1` to include desktop and mobile captures in `output/playwright/`.

To reproduce the repository-path build, use the same environment for the build and preview tests. For example, in PowerShell:

```powershell
$env:OBSIDIAN_BASE_PATH='/obsidian-detailing/'
npm run build
$env:OBSIDIAN_TEST_PRODUCTION='1'
npm test
```

## Static hosting

Set `PUBLIC_SITE_URL` to the final site URL before running `npm run build`, then publish the contents of `dist/` to a static host. Astro derives the asset prefix and absolute Open Graph and Twitter image URLs from the site URL.

Local builds default to the root path. The page uses `noindex` because the studio is a portfolio demonstration.

See the [Astro image guide](https://docs.astro.build/en/guides/images/) and [Tailwind Astro integration](https://tailwindcss.com/docs/installation/framework-guides/astro).

## Accessibility and performance

Native HTML supports navigation, disclosure and gallery links with JavaScript disabled. Enhanced interactions include keyboard focus management, arrow keys and touch gestures for the gallery, native range input for the comparison, and inline form errors. Motion follows the system preference.

Astro's Sharp service generates responsive WebP photos with a separate mobile hero crop and a JPEG social preview. The page reserves image dimensions, prioritizes the hero, and lazy-loads the remaining photography. On smaller screens the scroll animation bundle loads as the studio section approaches view. Space Grotesk and Manrope are self-hosted variable WOFF2 fonts with Latin and Latin Extended subsets. The project makes no third-party runtime requests.

## Verification

- Clean installation from the lockfile, Astro Check, ESLint and the production build passed.
- Playwright in Chrome passed 19 checks against the development server and 21 against the production preview under `/obsidian-detailing/`, including the two screenshot captures.
- Layout checks covered 320, 375, 390, 768, 1024, 1440 and 1920 px. Browser checks covered keyboard navigation, touch gestures, reduced motion, disabled JavaScript, form validation, asset URLs and console errors.
- axe-core reported zero violations in the tested desktop, mobile, menu and lightbox states.
- The production builds before and after the migration matched across 220 element bounding boxes at seven viewport widths. The 1440 × 900 screenshot is pixel-identical. Across the final full desktop and mobile captures, respectively 0.0253% and 0.0694% of pixels differ by more than 12 of 255 levels in any RGB channel. The remaining differences are concentrated in the regenerated crops and minor browser rendering variations.
- Initial client JavaScript went from 4.91 to 3.40 kB gzipped. The separate GSAP and Lenis bundle remains lazy-loaded on mobile.

Lighthouse 12.8.2 measured the local production preview in Chrome.

| Profile | Performance | Accessibility | Best practices | SEO |
| ------- | ----------: | ------------: | -------------: | --: |
| Mobile  |          98 |           100 |            100 |  63 |
| Desktop |         100 |           100 |            100 |  63 |

Mobile LCP was 2.4 s and desktop LCP was 0.7 s in those runs. The scores are from the repository-path preview. The deliberate `noindex` directive affects the SEO score.

## License

The original project code is MIT-licensed. The font and icon licenses are included in [public/fonts/](public/fonts/) and [public/licenses/](public/licenses/). The supplied photography came without specified license terms. [Project license](LICENSE)
