# SEO Implementation Report — Ayush Verma Portfolio

Date: 2026-12-23  
Scope: `E:\Portfolio\frontend` (React 19, Vite 6, Tailwind CSS 4, GSAP)  
Preferred origin: `https://www.ayushverma.me`  
Status: implemented, built, and validated locally; **not committed, pushed, or deployed**.

---

## 1. Executive summary

The portfolio now has a complete frontend SEO layer: route-specific metadata, canonical URLs, Open Graph/Twitter cards, verified JSON-LD structured data, `robots.txt`, a generated sitemap, build-time prerendered HTML for every indexable route and the 404 page, responsive AVIF/WebP images, self-hosted fonts, semantic/accessible markup, SEO-safe GSAP behavior, and Vercel cache/MIME configuration.

Final measured results:

| Check | Result |
| --- | --- |
| `npm test` | Pass — API, navigation, WhatsApp, SEO checks |
| `npm run build` | Pass — client build, SSR build, prerender (`/`, `/projects`, 404, sitemap) |
| Local production preview HTTP | Pass — statuses, redirects, 404, MIME types verified |
| Headless Chrome (desktop/mobile, routes/interactions) | Pass — metadata, headings, images, reduced motion, dialogs, contact validation verified |
| Lighthouse mobile `/` (final run) | **88** Performance, **100** Accessibility, **100** Best Practices, **100** SEO |
| Lighthouse desktop `/` (final run) | **99** Performance, **100** Accessibility, **100** Best Practices, **100** SEO |
| Lighthouse mobile `/projects` (final run) | **96** Performance, **100** Accessibility, **100** Best Practices, **100** SEO |

All Lighthouse categories met or exceeded targets (Accessibility 95+, Best Practices 95+, SEO 100) except the local mobile home Performance score (88 vs the 90+ target). See section 9 for details and limitations.

---

## 2. Findings before implementation

Code inspection of the original frontend found:

- `index.html` hardcoded `<title>Ayush_Verma_Portfolio</title>` and had no description, canonical, robots meta, Open Graph, Twitter card, or structured data in the initial HTML.
- Metadata was set from client-side React (`src/metadata.js`), so non-JS crawlers and social scrapers received no route-specific metadata or body content.
- No `robots.txt`, sitemap, or dedicated social preview image existed.
- No structured data exposed the person, site, profile page, breadcrumbs, or projects.
- Single-page navigation had no per-route head synchronization or canonical updates.
- The HTML shell had no prerendered content; crawlers had to execute JavaScript to see headings, projects, or links.
- Raw PNG project/certificate/portrait images were large and not responsive; fonts loaded from Google Fonts CSS at runtime; the logo was a single 1624px PNG.
- Heading hierarchy and semantic landmarks were incomplete in places; several interactive controls relied on ARIA labels that did not include visible badge counts, and two text color combinations failed WCAG AA contrast (hero/intro subtle text `#82766f` on `#f6f1eb` at 3.92:1; white on `#d84b1e` at 4.24:1).
- `frontend/scripts/check-api.mjs` had drifted from the implemented contact contract: it expected `POST /api/contact` with `{ id, status: 'received' }` while the app calls `POST /api/send-email` and expects `{ message }`. This unrelated pre-existing test failure was corrected so `npm test` reflects actual behavior.

---

## 3. Changes implemented

### 3.1 Metadata and per-route SEO

- Created `src/config/seoConfig.js` with:
  - `SITE_URL = 'https://www.ayushverma.me'`
  - `HOME_SEO`: title `Ayush Verma | Software Engineer & Java Developer`; description covering Java, Spring Boot, React, REST APIs, AWS, DevOps, projects, skills, training, and certifications; index/follow robots directives
  - `PROJECTS_SEO`: title `Software Development Projects | Ayush Verma`; description mentioning TrackMyFin, TechMart, JournalApp, Student API, Java, Spring Boot, React, REST APIs
  - `NOT_FOUND_SEO`: title `Page Not Found | Ayush Verma`, `noindex, follow`
  - `OG_IMAGE`, `INDEXABLE_ROUTES`, `PRERENDER_ROUTES`, `SECTION_TITLE_SUGGESTIONS`, `normalizePath`, `absoluteUrl`, `getSeoForPath`
- Created `src/utils/seoHead.js`:
  - unique serializable head-tag descriptors with `data-seo-key`
  - title, description, author, robots, canonical
  - Open Graph (`og:type`, `og:site_name`, `og:locale`, `og:title`, `og:description`, `og:url`, `og:image`, `og:image:secure_url`, `og:image:type`, `og:image:width`, `og:image:height`, `og:image:alt`)
  - Twitter/X card (`summary_large_image`, title, description, image, image alt, creator)
  - homepage-only AVIF portrait preload matching the hero `<picture>` `imagesrcset`/`imagesizes`
  - JSON-LD script with `<` escaped
  - runtime reconciliation that adopts prerendered tags by key, updates in place, inserts new elements only after all attributes are set, and removes stale keys without duplicates
- Added `src/components/SEO.jsx` and wired it into route rendering so SPA navigation keeps head tags in sync.
- Updated `src/metadata.js`, `index.html`, and `vite.config.js` (build/dev head injection via `<!--seo-head-start/end-->` markers).

### 3.2 Structured data

- Created `src/utils/structuredData.js` generating a `@graph` from verified visible data (`profile.js`, `education.js`):
  - `WebSite`, `Person`, `BreadcrumbList` on indexable routes
  - `ProfilePage` on `/` only
  - `CreativeWork` for each of the four projects (TrackMyFin, TechMart, JournalApp, Student API)
- `Person` includes name, `Software Engineer` job title, existing portrait, verified social URLs only (`safeUrl` filtered), education (`Axis Institute of Technology and Management`, Kanpur; AKTU), degree credential, and skills drawn from visible content.
- Unknown/404 paths emit no JSON-LD and no canonical/`og:url`.

### 3.3 robots.txt and sitemap

- Added `public/robots.txt`:
  - `User-agent: *`, `Allow: /`, `Disallow: /api/`
  - `Sitemap: https://www.ayushverma.me/sitemap.xml`
- Added `src/utils/sitemap.js` and build-time generation of `dist/sitemap.xml` with exactly:
  - `https://www.ayushverma.me/`
  - `https://www.ayushverma.me/projects`
- No hashes, redirects, query strings, duplicates, or guessed `lastmod`.

### 3.4 Build-time prerendering and hydration

- Added `src/entry-server.jsx`, `src/routes.jsx`, `src/utils/lazyRoute.jsx`, `src/pages/HomePage.jsx`, `src/pages/NotFoundPage.jsx`.
- `scripts/prerender.mjs` renders `/`, `/projects`, and the 404 page through React SSR, injects route metadata + JSON-LD, and writes:
  - `dist/index.html` (130,762 B)
  - `dist/projects.html` (54,450 B)
  - `dist/404.html` (9,743 B)
  - `dist/sitemap.xml` (236 B)
- Lazy `/projects` route is prerender-safe and hydrates synchronously; client SPA navigation continues to use GSAP page transitions.
- `index.html` now contains prerendered semantic content and metadata in the initial response.

### 3.5 Social preview image

- Added `public/og-image.png`: 1200×630 PNG, 356,957 B, minimal branded layout using the existing burnt-orange/paper palette, Ayush Verma, Software Engineer, portrait, and `www.ayushverma.me`.
- Generator: `scripts/generate-og-image.py` (`npm run generate:og`).
- OG/Twitter metadata uses absolute `https://www.ayushverma.me/og-image.png`.
- Added `public/apple-touch-icon.png` (180×180, generated from the existing favicon).

### 3.6 Images and Core Web Vitals

- Added `scripts/generate-optimized-images.py` and generated 62 responsive AVIF/WebP files in `public/images/` (2,263,643 B total) for logo, logo-ink, portrait, project screenshots, certificates, and resume preview; originals retained as fallback.
- Added `src/utils/imageSources.js` manifest and `src/components/ResponsiveImage.jsx` (`<picture>` + fallback).
- Hero portrait: explicit 1254×1254 dimensions, `loading="eager"`, `decoding="async"`, `fetchpriority="high"`, and a single AVIF preload only on `/`.
- Logo: responsive variants (160/320/480), explicit aspect dimensions, `fetchpriority="low"`, lazy in footer/menu and eager on navbar/404.
- Project/certificate/resume images: responsive sources, `loading="lazy"` below the fold, `decoding="async"`, explicit dimensions, descriptive alt text.
- Replaced runtime Google Fonts imports with self-hosted `public/fonts/` files:
  - Charis SIL latin 400/700 normal/italic WOFF2
  - Subset Material Symbols Outlined WOFF2
  - `fonts.css` inlined into HTML via Vite plugin (`<style data-font-faces>`) to remove a render-blocking request
  - Preloads for primary Charis 700 normal and Material Symbols
  - Regeneration script: `scripts/fetch-fonts.mjs` (`npm run generate:fonts`)
- Split vendor bundles (`react-vendor`, `motion-vendor`, page chunks) and kept GSAP timings/animations unchanged.

### 3.7 Semantic HTML, accessibility, and GSAP safety

- Ensured one H1 per page (`AYUSH`/`VERMA` spans inside one H1 on `/`; `SELECTED WORKS` H1 on `/projects`) with ordered H2/H3/H4 headings.
- Added/updated semantic landmarks (`header`, `nav` labelled, `main`, `section aria-labelledby`, `footer`) and accessible modal/dialog behavior.
- Hid decorative icons/watermarks from assistive tech, preserved descriptive alt text, and added explicit labels where needed.
- Improved contrast without changing layout:
  - `--color-ink-subtle`: `#82766f` → `#6f645d` (meets 4.5:1 on both paper tones)
  - Resume section "Preview Resume" button background: `#d84b1e` → `#b33813` (`burnt-deep`), hover to `#9c2f0e` (white text ≥ 6:1)
- Removed redundant `aria-label` on desktop nav links so visible text plus project count badge forms the accessible name.
- Kept content visible without JS/GSAP; reveal animations become progressive and respect `prefers-reduced-motion`; ScrollTriggers and observers clean up on unmount.

### 3.8 Hosting and build configuration

- `vercel.json`:
  - kept existing `functions` config (`api/resume-download.js`)
  - `cleanUrls: true`, `trailingSlash: false`
  - no catch-all rewrite; hard 404 through `404.html`
  - immutable 1-year cache only for `/assets/(.*)`
  - 1-day SWR cache for images
  - 7-day SWR cache for `/fonts/*`
  - explicit `text/plain` for `robots.txt`, `application/xml` for `sitemap.xml`
  - `max-age=0, must-revalidate` for `/` and `/projects` HTML
- `vite.config.js`:
  - SEO head injection
  - font CSS inlining
  - production preview routing matching clean URLs, 308s for `/projects/` and `/projects.html` and `/index.html`, hard 404 for unknown paths/extensions
  - vendor chunk separation
- `.gitignore` / `.vercelignore`: exclude `dist-ssr/` and local browser-check artifacts.
- `package.json`: build pipeline updated (`vite build` → SSR build → prerender), plus `build:client`, `build:ssr`, `prerender`, `generate:images`, `generate:og`, `generate:resume-preview`, `generate:fonts`.

### 3.9 Tests and documentation

- Added `scripts/check-seo.mjs` and included it in `npm test`:
  - asserts canonical config, route list, exact titles/descriptions, required keywords, section title suggestions
  - asserts tag uniqueness, canonical/OG/Twitter values, preload correctness
  - asserts JSON-LD node types and page presence, and absence on 404
  - asserts robots.txt, sitemap XML, image/logo variants and manifest consistency, font assets/inlining, `index.html` constraints, and `vercel.json` cache headers/redirects/preservation of existing functions
- Fixed stale contact endpoint assertions in `scripts/check-api.mjs` (`/api/send-email`, `{ message }`, HTTP 200).
- Added `SEO_GUIDE.md` and this report; appended the SEO task to `E:\Portfolio\task.md` without altering existing content.

---

## 4. Files added and modified

**Added**

- `frontend/src/config/seoConfig.js`
- `frontend/src/utils/seoHead.js`
- `frontend/src/utils/structuredData.js`
- `frontend/src/utils/sitemap.js`
- `frontend/src/utils/imageSources.js`
- `frontend/src/utils/lazyRoute.jsx`
- `frontend/src/components/SEO.jsx`
- `frontend/src/components/ResponsiveImage.jsx`
- `frontend/src/pages/HomePage.jsx`
- `frontend/src/pages/NotFoundPage.jsx`
- `frontend/src/routes.jsx`
- `frontend/src/entry-server.jsx`
- `frontend/scripts/prerender.mjs`
- `frontend/scripts/check-seo.mjs`
- `frontend/scripts/fetch-fonts.mjs`
- `frontend/scripts/generate-og-image.py`
- `frontend/scripts/generate-optimized-images.py`
- `frontend/public/robots.txt`, `frontend/public/sitemap.xml`, `frontend/public/og-image.png`, `frontend/public/apple-touch-icon.png`
- `frontend/public/fonts/*` (fonts.css + 5 WOFF2 files)
- `frontend/public/images/*` (62 responsive AVIF/WebP variants)
- `frontend/SEO_GUIDE.md`, `frontend/SEO_REPORT.md`

**Modified**

- `frontend/index.html`, `frontend/package.json`, `frontend/vite.config.js`, `frontend/vercel.json`, `frontend/.gitignore`, `frontend/.vercelignore`
- `frontend/src/main.jsx`, `src/App.jsx`, `src/metadata.js`, `src/styles.css`
- `frontend/src/components/Hero.jsx`, `ContactCard.jsx`, `PortfolioNavbar.jsx`, `NavigationMenu.jsx`, `SiteLogo.jsx`, `FooterBranding.jsx`, `SelectedWorkSection.jsx`, `AboutSection.jsx`, `CertificationCard.jsx`, `TrainingCard.jsx`, `CertificateThumbnail.jsx`, `CertificatePreviewModal.jsx`, `ResumePreviewModal.jsx`, `ResumeSection.jsx`, `SkillBadge.jsx`, `SkillIcon.jsx`, `Reveal.jsx`
- `frontend/src/pages/ProjectsPage.jsx`
- `frontend/scripts/check-api.mjs`
- `E:\Portfolio\task.md`

**Preserved unrelated work**

- Existing uncommitted changes in `frontend/src/animations/useNavbarEntrance.js` were left untouched.
- No commit, push, or deploy was performed.

---

## 5. Dependencies and tooling

- **No new npm runtime or build dependencies** were added (`package.json` dependencies/devDependencies unchanged in package list; only scripts added).
- Fonts are self-hosted (Charis SIL — SIL OFL 1.1; Material Symbols Outlined — Apache 2.0) and generated by `scripts/fetch-fonts.mjs` using Node's built-in `fetch`; no runtime request to Google Fonts remains.
- Image generation uses Python + Pillow via existing Python environment (`scripts/generate-optimized-images.py`, `scripts/generate-og-image.py`).
- Lighthouse 12.8.2 was downloaded temporarily with `npx --yes lighthouse` for local measurements; it is not added to the repository.
- Temporary validation scripts/profiles live under `C:\Users\Lenovo\AppData\Local\Temp\opencode` and `frontend/.browser-check/` (ignored), not in the app.

---

## 6. Build output and asset sizes

Final `npm run build` output:

| Asset | Size (raw) | Gzip |
| --- | --- | --- |
| `dist/index.html` (after prerender) | 130,762 B | — |
| `dist/projects.html` | 54,450 B | — |
| `dist/404.html` | 9,743 B | — |
| `dist/sitemap.xml` | 236 B | — |
| `assets/index-*.css` | 68.81 kB | 12.50 kB |
| `assets/index-*.js` | 49.67 kB | 18.39 kB |
| `assets/ProjectsPage-*.js` | 2.43 kB | 1.17 kB |
| `assets/HomePage-*.js` | 74.72 kB | 19.72 kB |
| `assets/Footer-*.js` | 45.77 kB | 13.49 kB |
| `assets/motion-vendor-*.js` | 127.97 kB | 50.75 kB |
| `assets/react-vendor-*.js` | 262.03 kB | 83.16 kB |

Other assets: `og-image.png` 356,957 B; 62 responsive image variants 2,263,643 B total; fonts 127,584 B total (`material-symbols-outlined.woff2` 34,744 B; Charis latin files 22,344–24,144 B each).

---

## 7. Automated test results

`npm test` (final run, exit 0):

```text
> ayush-portfolio@0.1.0 test
> node scripts/check-api.mjs && node scripts/check-navigation.mjs && node scripts/check-whatsapp.mjs && node scripts/check-seo.mjs

API checks passed: projects, contact, protected resume upload validation/submission, and download availability.
Navigation checks passed: activation boundaries in both directions, fast skips, and bottom section.
WhatsApp checks passed: click-to-chat URL, number normalization, encoded message, centralized config.
SEO checks passed: metadata, JSON-LD, robots, sitemap, images, 404 rules, and deployment config.
```

`npm run build` (final run, exit 0): client 140 modules transformed; SSR 91 modules transformed; prerender wrote `/`, `/projects`, 404, and sitemap as listed above.

---

## 8. Local preview and browser validation

### 8.1 HTTP preview (`npx vite preview --host 127.0.0.1 --port 4173`)

Verified status, redirects, headers/content types:

| Request | Result |
| --- | --- |
| `/` | 200 HTML with prerendered content, title, description, canonical, OG/Twitter, JSON-LD, preload |
| `/projects` | 200 HTML with projects title/canonical and prerendered project content |
| `/projects/` | 308 → `/projects` |
| `/projects.html` | 308 → `/projects` |
| `/index.html` | 308 → `/` |
| `/404`, `/nonexistent`, `/nonexistent/deep` | 404 HTML, `noindex, follow`, no canonical/`og:url`/JSON-LD |
| `/robots.txt` | 200 `text/plain`, required rules and sitemap line |
| `/sitemap.xml` | 200 `application/xml`, two absolute HTTPS www URLs |
| `/og-image.png` | 200 `image/png`, 356,957 B |
| `/fonts/fonts.css`, `/fonts/*.woff2` | 200 text/css, `font/woff2` |
| Responsive `/images/*` variants | 200 correct `image/avif` / `image/webp` |
| `/assets/missing.js` | 404 `text/plain` |

Note: `vite preview` intentionally serves `Cache-Control: no-cache`; production caching headers are configured in `vercel.json` and asserted by `scripts/check-seo.mjs`.

### 8.2 Headless Chrome checks

Chrome 159 headless against the local preview verified:

- **Home:** zero runtime exceptions/console errors/network failures; zero broken images; all content images have `width`/`height`, `alt`, and proper loading; no above-fold lazy images on mobile; no body `link[rel=preload]` warnings; LCP portrait resolves to `portrait-1024.avif` (or `768` on mobile) with eager/async/high priority; one H1; unique title/description/robots/canonical/OG tags; JSON-LD types `WebSite, Person, BreadcrumbList, ProfilePage, CreativeWork ×4`.
- **SPA navigation `/` → `/projects` → `/`:** metadata updates in place without duplicates; canonical `/projects` then `/`; no console errors.
- **Direct `/projects`:** correct title/canonical; headings `H1: SELECTED WORKS`, `H2` project titles, `H3: My contributions`, etc.; JSON-LD types `WebSite, Person, BreadcrumbList, CreativeWork ×4`; no `ProfilePage`.
- **404 route:** status 404; title `Page Not Found | Ayush Verma`; robots `noindex, follow`; zero canonical, `og:url`, or JSON-LD; expected network console log for the 404 document only.
- **Mobile (375px) home and projects:** no horizontal overflow; layout/interaction intact; screenshots reviewed.
- **Reduced motion:** H1 and all reveal elements visible; no motion-dependent content hidden.
- **Interactions:** mobile menu opens as `role="dialog"` with focus inside and closes on Escape; resume preview opens/closes with AVIF page image; certificate preview opens/closes with AVIF certificate image; contact form validation renders `contact-name-error`, `contact-email-error`, `contact-message-error` and status `Please fix the highlighted fields.` on invalid submit.
- **Fonts:** local font faces loaded; no requests to `fonts.googleapis.com` or `fonts.gstatic.com`.
- **Logo:** responsive AVIF variants loaded at expected rendered sizes in navbar/footer.
- Screenshots captured and reviewed for desktop home, mobile home, and desktop projects; visual layout, palette, portrait, navbar, and content remain intact.
- Mobile projects title/canonical and page content correct.

---

## 9. Lighthouse results (local lab)

Environment: local `vite preview` on `http://127.0.0.1:4173`, Windows, Chrome 159 headless (`--headless=new --no-sandbox --disable-gpu`), Lighthouse 12.8.2 via `npx --yes lighthouse`, default Lighthouse mobile emulation/throttling and `--preset=desktop` for desktop. These are lab measurements against a local server, not production field data or Vercel edge results.

| Page / mode | Performance | Accessibility | Best Practices | SEO | FCP | LCP | CLS | TBT | Speed Index |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `/` mobile | 88 | 100 | 100 | 100 | 2.0 s | 2.6 s | 0 | 320 ms | 2.0 s |
| `/` desktop | 99 | 100 | 100 | 100 | 0.5 s | 0.8 s | 0 | 40 ms | 0.6 s |
| `/projects` mobile | 96 | 100 | 100 | 100 | 1.9 s | 2.4 s | 0.013 | 100 ms | 1.9 s |

Observations:

- Repeated optimized mobile home runs varied around **87–90 Performance** on this machine; final measured run was 88. Desktop home 99–100 and mobile `/projects` 94–96 across runs. The variance is local lab noise tied mainly to TBT/main-thread work and LCP timing.
- Accessibility rose from 96 to 100 after the contrast and nav accessible-name fixes. Best Practices and SEO are 100 on all measured pages.
- Remaining mobile home opportunities reported by Lighthouse: `unused-javascript` for `react-vendor` (~43 KiB estimated) in a fast local environment, main-thread/render work from React/GSAP hydration and existing animations, and `image-delivery-insight`/`uses-responsive-images` on some images whose displayed size at a given DPR is smaller than the chosen candidate. `forced-reflow-insight` and `network-dependency-tree-insight` are informational insights; the render-blocking font CSS request was removed and only the main Vite CSS remains render-blocking (est. ~40 ms on desktop).
- No performance optimization was allowed to change animations/timings, layout, content visibility, or existing behavior, so the remaining main-thread cost is largely the existing React + GSAP experience.

---

## 10. Limitations and unverified items

- **No production deployment, commit, or push** was performed (per authorization constraint).
- **Apex → www redirect and Vercel headers** are configured outside this repo's local preview (domain-level redirect) or only applied by Vercel; they were not verified against production. Local preview does not apply `vercel.json` cache headers.
- **Google Search Console, Bing, Rich Results Test, and social debugger validation** against live URLs were not performed; steps are documented in `SEO_GUIDE.md`.
- **No field Core Web Vitals / CrUX data** exists yet; Lighthouse results are local lab-only. The mobile home Performance score of 88 is below the 90 target in the final local run.
- **Lighthouse desktop `/projects`** was not measured (mobile projects, mobile home, and desktop home were measured).
- **API-dependent flows** (live contact submission/email, owner-protected resume download/upload, resume file availability) require the running backend/`/api` functions and were not end-to-end tested in static preview; client validation and existing API contract checks passed.
- **Physical mobile/desktop devices and Safari/Firefox** were not tested; checks used headless Chrome 159. Layout screenshots/overflow checks were performed at desktop and 375px mobile widths.
- `SEO_GUIDE.md` font/image regeneration scripts require local Python/Pillow or network access to Google Fonts only when regenerating assets; these are not needed for normal builds.
- The existing uncommitted `useNavbarEntrance.js` modification predates this task and was intentionally preserved.

---

## 11. Manual post-deploy actions

1. Review the diff and commit/deploy only after authorization.
2. After deployment, verify the production URLs and headers listed in `SEO_GUIDE.md` section 12, including:
   - `https://ayushverma.me/` → 308 → `https://www.ayushverma.me/` (no redirect loop)
   - `/projects` direct load/refresh 200; `/projects/` and `/projects.html` 308 to `/projects`
   - unknown paths return HTTP 404 with `noindex, follow` and no canonical/JSON-LD
   - `/robots.txt`, `/sitemap.xml`, `/og-image.png`, `/fonts/*`, `/images/*`, `/assets/*` return correct content types and production cache headers
3. Add/verify the site in Google Search Console:
   - Domain property for `ayushverma.me` via DNS (preferred), or URL-prefix property for `https://www.ayushverma.me/`
   - Do not insert a placeholder verification code; only add the real Google-provided meta tag if HTML verification is chosen
   - Submit `https://www.ayushverma.me/sitemap.xml`
   - Request indexing for `/` and `/projects` after live URL inspection passes
4. Run Google Rich Results Test and Schema Markup Validator on both live URLs.
5. Test social sharing previews (LinkedIn Post Inspector, X Card Validator, Facebook Sharing Debugger) and refresh caches if needed.
6. Monitor Search Console Pages/Core Web Vitals/Enhancements and PageSpeed Insights field data; if mobile home Performance remains below target in the field, revisit main-thread work from React/GSAP hydration and hero image candidate sizing without altering the existing UX/animations.
7. Optionally submit the sitemap to Bing Webmaster Tools.
