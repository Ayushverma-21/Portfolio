# SEO Guide — Ayush Verma Portfolio

Production origin: **https://www.ayushverma.me**  
Frontend: React 19 + Vite 6 + Tailwind CSS 4 + GSAP, hosted on Vercel as a static build with existing `/api` functions.

This guide explains how SEO is implemented, how to maintain it, and the manual steps required after an authorized deployment. Nothing in this task was committed, pushed, or deployed.

---

## 1. Architecture and single sources of truth

SEO data is centralized so the Vite build, prerender script, runtime route changes, and tests all use the same values.

| Concern | Source |
| --- | --- |
| Canonical origin, route metadata, robots, OG image | `src/config/seoConfig.js` |
| JSON-LD graph (Person, WebSite, ProfilePage, BreadcrumbList, CreativeWork) | `src/utils/structuredData.js` |
| Head tag descriptors, HTML rendering, runtime reconciliation | `src/utils/seoHead.js` |
| Sitemap XML builder | `src/utils/sitemap.js` |
| Responsive image manifest and preload helper | `src/utils/imageSources.js` |
| Runtime head manager (`<SEO />`) | `src/components/SEO.jsx` |
| Initial HTML head injection | `index.html` markers + plugin in `vite.config.js` |
| SSR/prerender entry | `src/entry-server.jsx`, `scripts/prerender.mjs` |
| Route definitions and lazy page loading | `src/routes.jsx`, `src/utils/lazyRoute.jsx` |
| Hosting headers and functions | `vercel.json` |
| Automated assertions | `scripts/check-seo.mjs` (run by `npm test`) |

`src/config/seoConfig.js` has no DOM or browser dependencies, so it is imported by Vite config, Node scripts, and client code unchanged.

---

## 2. Indexable routes and metadata

Only two URLs are canonical, indexable, prerendered, and listed in the sitemap:

| Route | Title | Description focus | Robots | Canonical |
| --- | --- | --- | --- | --- |
| `/` | `Ayush Verma \| Software Engineer & Java Developer` | Java, Spring Boot, React, REST APIs, AWS, DevOps, projects, skills, training, certifications | `index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1` | `https://www.ayushverma.me/` |
| `/projects` | `Software Development Projects \| Ayush Verma` | TrackMyFin, TechMart, JournalApp, Student API; Java, Spring Boot, React, REST APIs | `index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1` | `https://www.ayushverma.me/projects` |

Scroll sections (`#about`, `#skills`, `#work`, `#training-certifications`, `#contact`) are **not** separate routes, do not have canonicals, and are not included in the sitemap. Suggested section titles remain exported in `SECTION_TITLE_SUGGESTIONS` for future real pages. URLs are normalized by stripping query strings and hashes and removing trailing slashes (except `/`), so `/#about` and `/projects#work` resolve to the same metadata as their base paths.

### Unknown paths / 404

Any path not present in `PAGE_SEO` receives `NOT_FOUND_SEO`:

- Title: `Page Not Found | Ayush Verma`
- Robots: `noindex, follow`
- No canonical, no `og:url`, and no JSON-LD graph
- Served by the host with an actual HTTP `404` using `dist/404.html`

### Section metadata reference

The requested section title suggestions are stored in `seoConfig.js`:

- About: `About Ayush Verma | Software Engineer`
- Skills: `Technical Skills | Java, Spring Boot, React & AWS`
- Projects: `Software Development Projects | Ayush Verma`
- Training: `Training & Certifications | Ayush Verma`
- Contact: `Contact Ayush Verma | Software Engineer`

They are not injected as duplicate titles because those sections live on the homepage.

---

## 3. Canonicals, trailing slashes, and domain redirects

- Every canonical, Open Graph URL, JSON-LD `@id`, sitemap URL, and `robots.txt` sitemap reference uses `https://www.ayushverma.me` (HTTPS, `www`).
- `vercel.json` sets `cleanUrls: true` and `trailingSlash: false`. `/projects/` and `/projects.html` redirect (308) to `/projects`; `/index.html` redirects (308) to `/`.
- The existing apex-to-www redirect (`ayushverma.me` → 308 → `www.ayushverma.me`) is preserved outside this repository's `vercel.json` (Vercel domain/DNS configuration). No redirect rule was added to `vercel.json` to avoid conflicting with or looping that redirect. Verify it after deployment (see section 12).
- Deep links to `/projects` are served from prerendered `projects.html` so direct loads and refreshes work; client-side navigation uses the existing SPA transition logic.

---

## 4. Structured data (JSON-LD)

`buildStructuredData(pathname)` emits a single `@graph` per indexable route:

| Type | Pages | Notes |
| --- | --- | --- |
| `WebSite` | `/`, `/projects` | Name, alternate name, URL, description, language, publisher |
| `Person` | `/`, `/projects` | Name, `jobTitle: Software Engineer`, portrait image, verified `sameAs` social URLs, `alumniOf` from education data, credential, `knowsAbout` list |
| `BreadcrumbList` | `/`, `/projects` | Home only on `/`; Home → Projects on `/projects` |
| `ProfilePage` | `/` only | Main entity and about point to the Person node |
| `CreativeWork` | `/`, `/projects` | One per project from `profile.js` (title, description, category, stack keywords) |

Data comes only from the existing verified sources in `src/profile.js` and `src/education.js`:

- Name and role: Ayush Verma, Software Engineer
- Education: B.Tech in Computer Science and Engineering, Axis Institute of Technology and Management, Kanpur, 2022–2026
- Social profiles: only URLs already configured in `profile.js` via `safeUrl`
- Skills: only technologies present in the visible Skills/training/project content
- No fake ratings, review counts, employers, salaries, certificates, or performance metrics are emitted.

JSON-LD is serialized with `<` escaped to `\u003c` to prevent script-tag breakout. Unknown/404 routes return `null` and publish no structured data.

---

## 5. Social preview image

- File: `public/og-image.png`
- Dimensions: 1200×630, PNG, 356,957 bytes
- Generated by: `npm run generate:og` (`scripts/generate-og-image.py`, requires Python with Pillow)
- Content: minimal branded layout using existing burnt-orange/paper palette, Ayush Verma, Software Engineer, existing portrait, and `www.ayushverma.me`
- Absolute URL used in `og:image`, `og:image:secure_url`, and `twitter:image`: `https://www.ayushverma.me/og-image.png`
- Also emits `og:image:width=1200`, `og:image:height=630`, `og:image:type=image/png`, `og:image:alt`, `twitter:card=summary_large_image`, `twitter:title`, `twitter:description`, `twitter:image:alt`, `twitter:creator=@AyushVerma7084`

When branding or the portrait changes, rerun `npm run generate:og` and redeploy. After deployment, validate with the LinkedIn Post Inspector, X Card Validator, and Facebook Sharing Debugger (or equivalent preview tools) to refresh caches.

---

## 6. robots.txt and sitemap.xml

### robots.txt (`public/robots.txt`)

```txt
User-agent: *
Allow: /
Disallow: /api/

Sitemap: https://www.ayushverma.me/sitemap.xml
```

`/api/` is disallowed because those endpoints are not public pages and do not return HTML. `robots.txt` is served with `text/plain; charset=utf-8` by `vercel.json`.

### sitemap.xml

- Built by `buildSitemapXml()` in `src/utils/sitemap.js` from `PRERENDER_ROUTES` / `INDEXABLE_ROUTES`.
- Written to `dist/sitemap.xml` during `npm run build` by `scripts/prerender.mjs`.
- Contains only `https://www.ayushverma.me/` and `https://www.ayushverma.me/projects` with trailing-slash-free canonical URLs.
- No fragments, localhost URLs, redirect URLs, duplicates, or guessed `lastmod` values. No reliable per-route modification date is tracked, so `lastmod` is intentionally omitted.
- `vercel.json` serves `/sitemap.xml` as `application/xml; charset=utf-8`.
- `public/sitemap.xml` mirrors the generated output for local/static inspection; the build overwrites `dist/sitemap.xml` from the shared builder.

When adding a new indexable route, update `PAGE_SEO` and `INDEXABLE_ROUTES` in `src/config/seoConfig.js`; the sitemap and prerender list update automatically.

---

## 7. Build-time prerendering and hydration

`npm run build` runs three steps:

1. Client build (`vite build`) → `dist/`
2. SSR build (`vite build --ssr src/entry-server.jsx --outDir dist-ssr`) → `dist-ssr/entry-server.js`
3. Prerender (`node scripts/prerender.mjs`):
   - Renders every route in `PRERENDER_ROUTES` with React `renderToString`
   - Injects route-specific title, meta, canonical, OG/Twitter tags, JSON-LD, and the rendered `#root` markup into the HTML template
   - Writes `dist/index.html` (`/`), `dist/projects.html` (`/projects`), `dist/404.html`, and `dist/sitemap.xml`

At runtime, React hydrates the prerendered markup. `<SEO />` reconciles the existing head elements by `data-seo-key` during SPA navigation, so tags are updated in place instead of duplicated. New elements are configured before insertion to avoid React 19/browser preload warnings. `PageNotFound` renders the error UI for unknown paths, and the host returns a real 404 status via `404.html` (not a soft 404).

`dist-ssr/` and `.browser-check/` are ignored by git and excluded from Vercel deploys.

---

## 8. Images, fonts, and Core Web Vitals measures

### Images

- `scripts/generate-optimized-images.py` (Pillow) generates responsive AVIF and WebP variants into `public/images/` for:
  - `logo.png` and `logo-ink.png`: 160/320/480 px widths
  - `portrait.png`: 48/96/480/768/1024/1254 px widths
  - `trackmyfin.png`, `techmart.png`: project preview widths
  - Certificate previews and resume preview pages
  - Total: 62 generated files (2,263,643 bytes); originals stay in `public/` as `<img>` fallbacks
- `src/components/ResponsiveImage.jsx` renders `<picture>` with AVIF, WebP, and original fallback when the asset is listed in `src/utils/imageSources.js`; `className="contents"` preserves existing layout selectors.
- Hero portrait: explicit `width`/`height` (1254×1254), `loading="eager"`, `decoding="async"`, `fetchpriority="high"`, and a single homepage-only AVIF preload (`portrait-768.avif` with matching `imagesrcset`/`imagesizes`).
- Logo: responsive variants, explicit dimensions (1624×272 aspect), `fetchpriority="low"`; navbar/404 eager, footer and mobile menu lazy.
- All content images have meaningful `alt` text or empty `alt` when decorative/redundant; dimensions are set to prevent layout shift.

Regenerate variants after replacing raster assets:

```bash
npm run generate:images
```

Then keep `TARGETS` in the script and the manifest in `src/utils/imageSources.js` in sync (widths, dimensions, `sizes`).

### Fonts

Google Fonts runtime requests were removed and replaced with self-hosted files in `public/fonts/`:

- `material-symbols-outlined.woff2` (Apache License 2.0; subset to the icon names used by the app)
- `charis-sil-latin-{400,700}-{normal,italic}.woff2` (SIL Open Font License 1.1; latin subset)
- `fonts.css` contains the `@font-face` rules and `.material-symbols-outlined` class

`vite.config.js` inlines `fonts.css` into `<style data-font-faces>` at build/dev time so there is no render-blocking font-CSS request. `index.html` preloads the primary Charis 700 normal and Material Symbols font files. Regenerate with `npm run generate:fonts` (see `ICON_NAMES` in `scripts/fetch-fonts.mjs`).

### JavaScript and motion

- Vendor chunks split React and GSAP/motion code for caching (`manualChunks` in `vite.config.js`).
- `/projects` is a lazy route with a prerender-safe loader and Suspense fallback; initial homepage HTML is fully rendered without waiting for client JS.
- GSAP animations/timings are unchanged. Content is visible by default in CSS/SSR and reveal hooks create IntersectionObserver/ScrollTrigger effects progressively; `prefers-reduced-motion` disables motion and leaves content visible.
- Reveal hooks clean up their GSAP/ScrollTrigger instances on unmount to avoid leaks or duplicate triggers.

---

## 9. Semantic HTML, accessibility, and GSAP-safe structure

- One `<h1>` per page: `AYUSH VERMA` on `/` (spans inside the single H1) and `SELECTED WORKS` on `/projects`.
- Hierarchical headings: section titles are `<h2>`; project cards use `<h2>` on `/projects` and `<h3>` inside homepage sections as appropriate; cards/subheadings use `<h3>`/`<h4>` in order.
- Semantic `<header>`, `<nav aria-label>`, `<main id="main">`, `<section aria-labelledby>`, `<footer>`, and `<dialog>`/modal landmarks with labelled controls.
- Decorative icons and watermark text are `aria-hidden="true"`; external links open safely; links are real anchors with descriptive text/hrefs.
- Keyboard navigation: visible focus-visible rings, skip link, mobile menu dialog focus trap/Escape/restore, owner download password dialog, certificate preview and resume preview dialogs.
- Contrast fixes: `--color-ink-subtle` changed from `#82766f` to `#6f645d`; the Resume section's primary "Preview Resume" button uses `--color-burnt-deep` (`#b33813`) with a darker hover (`#9c2f0e`) so white text meets WCAG AA at small sizes. Redundant `aria-label` on desktop nav links was removed so visible text and badge count form the accessible name.
- No hidden keyword text, cloaking, or text/background tricks were added.

---

## 10. Vercel configuration (`vercel.json`)

- `cleanUrls: true`, `trailingSlash: false`.
- No catch-all rewrite to `index.html`; `/projects` resolves via clean URLs to `projects.html`, and unknown paths hit `404.html` with status 404. Existing `functions` config for `api/resume-download.js` is preserved.
- Cache headers:
  - `/assets/(.*)`: `public, max-age=31536000, immutable` (Vite fingerprinted assets only)
  - Images/favicons/svg: `public, max-age=86400, stale-while-revalidate=604800`
  - `/fonts/(.*)\.(woff2|css)`: `public, max-age=604800, stale-while-revalidate=86400`
  - `/robots.txt`: `text/plain; charset=utf-8`, `public, max-age=3600`
  - `/sitemap.xml`: `application/xml; charset=utf-8`, `public, max-age=3600`
  - `/` and `/projects` HTML: `public, max-age=0, must-revalidate`
- Vite preview mirrors clean URLs, 308 redirects for trailing slashes and `.html` paths, hard 404s for unknown routes, and correct file serving for local verification. Vercel applies the actual headers above in production.

---

## 11. Local verification commands

From `frontend/`:

```bash
npm test          # API, navigation, WhatsApp, and SEO contract checks
npm run build     # client + SSR + prerender + sitemap
npx vite preview --host 127.0.0.1 --port 4173 --strictPort
```

In another terminal/program, check routes and metadata:

```bash
curl -I http://127.0.0.1:4173/
curl -I http://127.0.0.1:4173/projects
curl -I http://127.0.0.1:4173/projects/          # expect 308 -> /projects
curl -I http://127.0.0.1:4173/projects.html      # expect 308 -> /projects
curl -I http://127.0.0.1:4173/does-not-exist     # expect 404
curl -I http://127.0.0.1:4173/robots.txt         # expect 200 text/plain
curl -I http://127.0.0.1:4173/sitemap.xml        # expect 200 application/xml
curl -I http://127.0.0.1:4173/og-image.png       # expect 200 image/png
```

For Lighthouse locally (Chrome installed; uses a temporary npx download):

```powershell
$env:CHROME_PATH = "C:\Program Files\Google\Chrome\Application\chrome.exe"
npx --yes lighthouse http://127.0.0.1:4173/ --output=json --output-path=lh-mobile.json --chrome-flags="--headless=new --no-sandbox --disable-gpu" --quiet
npx --yes lighthouse http://127.0.0.1:4173/ --preset=desktop --output=json --output-path=lh-desktop.json --chrome-flags="--headless=new --no-sandbox --disable-gpu" --quiet
npx --yes lighthouse http://127.0.0.1:4173/projects --output=json --output-path=lh-projects.json --chrome-flags="--headless=new --no-sandbox --disable-gpu" --quiet
```

`scripts/check-seo.mjs` asserts titles/descriptions, metadata uniqueness, canonical URLs, OG/Twitter tags, JSON-LD types and absence on 404, robots.txt, sitemap entries, responsive image assets, font files/inline font styles, hero preload, `vercel.json` headers/redirect assumptions, and `index.html` constraints. If you intentionally change these, update the corresponding assertions.

---

## 12. After an authorized deployment: Google Search Console and verification

These steps require a real deployment and DNS ownership. They were **not** performed in this task.

1. Deploy the `frontend/` changes with authorization (Vercel production).
2. Verify production URLs:
   - `https://www.ayushverma.me/` → 200 with expected title/canonical
   - `https://www.ayushverma.me/projects` → 200 direct load and refresh (not a 404)
   - `https://www.ayushverma.me/projects/` → 308 to `/projects`
   - `https://ayushverma.me/` → 308 to `https://www.ayushverma.me/` (existing redirect; check no loop)
   - `/robots.txt` → 200 text/plain with the sitemap line
   - `/sitemap.xml` → 200 application/xml with exactly two URLs
   - `/og-image.png` → 200 image/png, 1200×630
   - A random path → HTTP 404 with `noindex, follow`, no canonical/JSON-LD
   - `/assets/*` response has `Cache-Control: public, max-age=31536000, immutable`; HTML has `max-age=0, must-revalidate`
3. If DNS is managed separately, do not alter Namecheap/Vercel domain records unless needed; preserve the apex → www redirect.
4. Google Search Console:
   - Add a **Domain property** for `ayushverma.me` and verify via the existing DNS TXT record/DNS provider. Alternatively add a URL-prefix property for `https://www.ayushverma.me/` if DNS access is unavailable.
   - Do **not** paste an unverified meta verification tag into the repo; only add the meta tag if using the HTML-tag verification method with the real code Google provides.
   - Submit `https://www.ayushverma.me/sitemap.xml` under Sitemaps.
   - Use URL Inspection → Test Live URL → Request Indexing for `/` and `/projects`.
   - Check Pages report for the two indexed URLs and no unintended `noindex`; check Core Web Vitals and Enhancements reports over time.
5. Validate rich results with Google's Rich Results Test and Schema Markup Validator using the live URLs.
6. Validate social previews (LinkedIn Post Inspector, X Card Validator, Facebook Sharing Debugger) and refresh caches if necessary.
7. Optionally submit the sitemap to Bing Webmaster Tools.
8. Re-run PageSpeed Insights / Lighthouse against the live production URL for field/lab data; local Lighthouse results in `SEO_REPORT.md` are lab-only from `vite preview`.

---

## 13. Maintenance playbook

### Change titles/descriptions for existing pages

Edit `HOME_SEO` / `PROJECTS_SEO` in `src/config/seoConfig.js`, then run `npm test` and `npm run build`. Prerender and sitemap pick up changes automatically. Keep descriptions unique, accurate, and keyword-relevant without stuffing.

### Add or edit a project

Add/edit the entry in `src/profile.js` (existing data contract). It automatically feeds:

- Homepage selected work and `/projects`
- JSON-LD `CreativeWork` nodes
- Sitemap only if you also add a new real route (projects themselves are not separate routes)

Keep project descriptions and stack lists factual. If a project has a new image, add it to the generator `TARGETS` and `RESPONSIVE_IMAGES`, then run `npm run generate:images`.

### Add a new real page/route

1. Add UI/page component and route wiring in `src/App.jsx` / `src/routes.jsx`.
2. Add a unique `title`, `description`, `robots`, and `path` entry in `PAGE_SEO` (`src/config/seoConfig.js`).
3. Add the path to `INDEXABLE_ROUTES`; `PRERENDER_ROUTES` derives from it.
4. Ensure one H1 and semantic section headings, plus accessible links/nav.
5. If the page needs special data, extend `buildStructuredData(pathname)` with verified content only.
6. Run `npm test` and `npm run build`; verify `dist/<route>.html` is generated and `dist/sitemap.xml` includes the absolute canonical URL.
7. Update `scripts/check-seo.mjs` expectations if the route list changes.
8. Optionally add JSON-LD breadcrumb items for the new hierarchy in `breadcrumbNode`.

Do not add routes for homepage scroll sections, hash URLs, redirects, or `/404`; they should not be in the sitemap.

### Replace the portrait, logo, OG image, or resume preview

- Replace the source raster in `public/` (keep the original filename expected by `profile.js`/manifest or update both).
- Run `npm run generate:images`.
- Update `sizes`/dimensions in `src/utils/imageSources.js` and test the new dimensions.
- For social preview changes, update `OG_IMAGE` metadata if dimensions/path change, run `npm run generate:og`, and update `scripts/check-seo.mjs`.
- Certificate/resume/owner-download flows depend on the existing backend `/api`; live API submission/email/upload was not exercised in the static local preview.

### Change icons or display font

- Add/remove icon names in `ICON_NAMES` in `scripts/fetch-fonts.mjs`, or adjust font face definitions.
- Run `npm run generate:fonts`; `public/fonts/fonts.css` is regenerated and inlined at build time.
- Update preload links in `index.html` if the primary font files change.

### After any change

Run:

```bash
npm test
npm run build
```

Then spot-check canonical tags, JSON-LD, sitemap, and 404 behavior locally. Do not commit generated temporary Lighthouse JSON files or browser profiles.

---

## 14. Guardrails (do not regress)

- Keep `https://www.ayushverma.me` as the only preferred origin; never emit localhost, `vercel.app`, apex, HTTP, or hash URLs in canonicals/sitemap/schema.
- Do not index `/404` or any unknown path; unknown routes must keep returning HTTP 404 with `noindex, follow`, no canonical, no `og:url`, no JSON-LD.
- Do not add fake structured data, fake verification codes, invented metrics, reviews, or keyword-stuffed hidden text.
- Do not make scroll sections separate routes or add hashes to the sitemap.
- Do not reintroduce `rel="preload"` links inside `#root` / React-rendered body markup (React 19 warning risk); preloads belong in the head via the shared descriptor pipeline.
- Do not mark non-fingerprinted public assets as `immutable`; keep `immutable` for `/assets/*` only.
- Preserve the existing UI, layout, palette, typography, GSAP timing, navigation, contact, resume, and backend integrations except for explicitly documented accessibility/performance fixes.

---

## 15. File map

**Added**

- `src/config/seoConfig.js`
- `src/utils/seoHead.js`, `src/utils/structuredData.js`, `src/utils/sitemap.js`, `src/utils/imageSources.js`, `src/utils/lazyRoute.jsx`
- `src/components/SEO.jsx`, `src/components/ResponsiveImage.jsx`
- `src/pages/HomePage.jsx`, `src/pages/NotFoundPage.jsx`
- `src/routes.jsx`, `src/entry-server.jsx`
- `scripts/prerender.mjs`, `scripts/check-seo.mjs`, `scripts/fetch-fonts.mjs`, `scripts/generate-optimized-images.py`, `scripts/generate-og-image.py`
- `public/robots.txt`, `public/og-image.png`, `public/apple-touch-icon.png`, `public/fonts/*`, `public/images/*` generated variants
- `SEO_GUIDE.md` (this file), `SEO_REPORT.md`

**Updated**

- `index.html`, `src/main.jsx`, `src/App.jsx`, `src/metadata.js`, `src/styles.css`
- `src/components/Hero.jsx`, `ContactCard.jsx`, `PortfolioNavbar.jsx`, `NavigationMenu.jsx`, `SiteLogo.jsx`, `FooterBranding.jsx`, `SelectedWorkSection.jsx`, `AboutSection.jsx`, `ProjectsPage.jsx`, `CertificationCard.jsx`, `TrainingCard.jsx`, `CertificateThumbnail.jsx`, `CertificatePreviewModal.jsx`, `ResumePreviewModal.jsx`, `ResumeSection.jsx`, `SkillBadge.jsx`, `SkillIcon.jsx`, `Reveal.jsx`
- `vite.config.js`, `vercel.json`, `package.json`, `.gitignore`, `.vercelignore`
- `scripts/check-api.mjs` (stale contact endpoint expectation aligned with `/api/send-email`)
- `E:\Portfolio\task.md`

**Preserved unrelated work**

- `frontend/src/animations/useNavbarEntrance.js` existing uncommitted changes were left untouched.
- No commit, push, or deploy was performed.
