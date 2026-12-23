# Ayush Verma — Developer Portfolio Tasks

## Objective

Build and verify a developer portfolio for recruiters hiring entry-level Java Backend and Java Full Stack Developers. Work in this workspace, complete phases in order, and briefly report progress after each phase.

**Current status:** Phase 5 documentation and handoff are complete; see README.md. Phase 4 API integration implemented and verified through the live Vite proxy. Frontend API checks and 6 backend tests passed, including file-based H2 restart persistence; backend packaged successfully. Frontend dependencies are installed; npm ls and npm test pass. The production build now succeeds, and GSAP page transitions and scroll reveals passed headless-Chrome checks at 320–1920 px. Java 21 runtime, PostgreSQL testing, and non-animation browser states remain unverified; see VERIFICATION.md. Missing backend brief and link/asset configuration remain pending.

**Completion meaning:** Checked implementation items mean code is present; browser verification is tracked separately in Phase 4. Phase 5 is complete as documentation only. The overall portfolio is not yet fully verified. See [remaining-tasks.md](remaining-tasks.md) for open items, reasons, and completion criteria.

**Requirements gap:** The original request ends at “JournalApp: Spring Boot and MongoDB journal app de”. Phases 1–2 below capture the received requirements. Phases 3–5 are a proposed completion plan based on the requested stack and verification goal, not recovered text from the missing portion. Confirm any additional requirements when the rest of the request is available.

## Stack and local development

- Frontend: React, Vite, JavaScript, CSS; separate `frontend/` folder.
- Backend: Java 21, Spring Boot, Maven, Spring Web, Bean Validation, Spring Data JPA; separate `backend/` folder.
- Database: file-based H2 by default; separate PostgreSQL profile.
- Vite: port `5173`; Spring Boot: port `8080`.
- Forward frontend `/api` requests to Spring Boot through the Vite proxy.
- Environment finding: Node, npm, Maven, and Java 24 are installed. Java 21 availability still needs to be resolved for verification on the requested runtime.

## Phase 1 — Inspect the starter and establish the visual direction

- [x] Inspect the workspace for an existing React/Spring Boot starter, dependencies, API contracts, and assets.
- [x] Establish that the workspace is empty and separate frontend/backend folders are needed.
- [x] Open the [Dribbble reference](https://dribbble.com/shots/27497608-Personal-Portfolio-Framer-Website).
- [ ] Review the attached screen recording if it becomes available. The recording was unavailable, and the linked page did not provide a playable reference during inspection.
- [x] Establish the visual direction from the supplied description:
  - Full-width burnt-orange hero, oversized white name typography, and a large portrait when configured.
  - Warm-white editorial sections, bold black headings, and generous whitespace.
  - Asymmetric project gallery with a strong featured project.
  - Near-black achievements section and warm-white contact section.
- [ ] Apply only the portfolio design from the recording; exclude player frame, browser chrome, and playback controls.
- [x] Use the supplied Ayush content; omit sample pricing, testimonials, fictitious statistics, and reference designer branding. Missing assets are handled with fallbacks.

## Phase 2 — Build the React frontend

### Setup, navigation, and hero

- [x] Create the React/Vite frontend using JavaScript and CSS.
- [x] Configure port `5173` and the `/api` proxy to `http://localhost:8080`.
- [x] Add Work, About, and Contact navigation links.
- [x] Implement an accessible mobile menu, including keyboard operation and appropriate expanded state.
- [x] Use “AYUSH VERMA” as the main heading.
- [x] Show “Java Backend & Full Stack Developer” as the role.
- [x] Use the introduction: “I build REST APIs with Java and Spring Boot, and full-stack applications with React.”
- [x] Add a “View Projects” action.
- [x] Show résumé, GitHub, and LinkedIn actions only when their files or URLs are configured.
- [x] Build around Ayush’s portrait when available, with natural text stacking on mobile.
- [x] Use a balanced text-only hero when the portrait is missing.

### About and technical skills

- [x] Include B.Tech in Computer Science and Engineering, Axis Institute of Technology and Management, Kanpur, 2022–2026, CGPA 8.32.
- [x] Include project-based Java full-stack training at JSpiders, March–September 2025.
- [x] Present skills in editorial rows:
  - Backend: Java, Spring Boot, REST APIs, Go.
  - Frontend: React, JavaScript, TypeScript.
  - Databases: MySQL, PostgreSQL, MongoDB.
  - Deployment: Docker, Kubernetes, Git.

### Selected work

- [x] Give TrackMyFin the largest preview.
- [x] Arrange TrackMyFin, TechMart, JournalApp, and Student API in the staggered desktop gallery; stack projects in reading order on mobile.
- [x] Stack projects in reading order on mobile.
- [x] Include TrackMyFin: personal finance tracker using Spring Boot, React, TypeScript, MySQL, and JWT.
- [x] Highlight TrackMyFin’s income and expense tracking, monthly budgets, and category charts.
- [x] Include JournalApp: a Spring Boot journal app using MongoDB, Redis, Kafka, Docker, and a local Kubernetes deployment.
- [x] Add TechMart and Student API entries with stacks, features, and local/fallback previews; configure their live/source links when available.
- [x] Use supplied screenshots where available; do not present invented previews as real application screenshots.

### Achievements and contact

- [x] Build the near-black achievements section using only confirmed accomplishments.
- [x] Build the warm-white contact section.
- [ ] Obtain any missing achievement content and contact details.
- [ ] Confirm any additional frontend requirements from the truncated request.

## Phase 3 — Build the Spring Boot backend (proposed)

- [x] Create the Maven application targeting Java 21.
- [x] Add Spring Web, Bean Validation, and Spring Data JPA.
- [x] Configure Spring Boot to run on port `8080`.
- [x] Configure file-based H2 as the default database.
- [x] Add a separate PostgreSQL profile with environment-based connection configuration.
- [x] Define and document the API contracts needed by the completed requirements.
- [x] Implement the required persistence entities, repositories, services, and controllers.
- [x] Validate incoming data and return clear, consistent error responses.
- [x] Keep database credentials and runtime data out of version control.
- [ ] Confirm backend functionality specified in the missing portion before adding features beyond the received brief.

Implementation scope: read-only project catalog. The frontend renders four entries from `profile.js`; the backend seed contains only the two originally confirmed projects. Adding the remaining two to the API is tracked as open work. API contract and setup are in `backend/README.md`. No contact submission or admin functionality has been added.

## Phase 4 — Integrate and verify (proposed)

- [x] Integrate required frontend interactions with the real backend through `/api`.
- [x] Implement loading, success, validation, and failure states for API-backed interactions.
- [x] Restore frontend dependencies; npm ls and npm test pass. Recovery used cached packages with install scripts skipped.
- [x] Run the production frontend build successfully. Vite 6.4.6 produces `dist/`.
- [x] Run appropriate backend tests and package the application. Maven verify passed: 6 tests, including file-based H2 application restart; Java 24 runtime, Java 21 compiler target.
- [x] Document the Java runtime limitation: tests ran on Java 24 targeting Java 21.
- [ ] Verify the application on a Java 21 runtime; no Java 21 JDK was available in the inspected environment.
- [x] Start both applications and verify the Vite proxy reaches Spring Boot.
- [x] Verify database-backed behavior and persistence across restarts where applicable.
- [x] Document the PostgreSQL limitation: no instance or credentials were available.
- [ ] Verify the PostgreSQL profile against a test instance, including restart persistence.
- [ ] Check desktop and mobile layouts, reading order, overflow, and portrait fallback. Animation/overflow checks passed at 320–1920 px; portrait and non-animation states remain.
- [x] Check navigation, keyboard focus, mobile menu behavior, accessible labels, and contrast. Headless-Chrome checks passed for navigation, Back/Forward, drawer focus/Escape/scroll lock, reduced motion, and active states.
- [ ] Check all configured project, résumé, GitHub, LinkedIn, and contact links.
- [ ] Verify that missing optional assets and URLs do not produce broken images or dead actions.
- [x] Fix observed animation failures and rerun the relevant checks. `revertOnUpdate` fixed the stuck delayed project-card reveal; the final animation regression passed 26/26. Backend/runtime and non-animation browser checks remain separate.

Phase 4 evidence: [VERIFICATION.md](VERIFICATION.md). Actual Java 21 and PostgreSQL execution are separate unchecked tasks from documenting limitations. API states are implemented and fetch/validation logic is tested; animation-focused browser checks passed, and non-animation browser states remain open. Reasons and completion criteria: [remaining-tasks.md](remaining-tasks.md).

## Phase 5 — Documentation and handoff (proposed)

- [x] Write a README with prerequisites and frontend/backend startup commands.
- [x] Document ports, API routes, H2 data location, and PostgreSQL profile setup.
- [x] Document how to configure the portrait, résumé, social links, projects, and contact details.
- [x] Provide example environment configuration without secrets.
- [x] Record verification results and any unresolved content or environment blockers.
- [x] Provide a concise final handoff with local preview details and outstanding requirements.

## Phase 6 — Task 19: Navbar transition speed optimization

- [x] Inspect the existing navbar animation and transition logic. The fixed navbar never scroll-hides; `useNavbarEntrance` ran a one-way WAAPI fade/slide-in (180ms, `ease-in-out`) when leaving Home — the only navbar show/hide transition in the app. Navbar background is a static gradient with no transition.
- [x] Increase the navbar transition duration by 500ms: 180ms → **680ms**, implemented in `frontend/src/animations/useNavbarEntrance.js` as GSAP (`power2.inOut`) with `overwrite: "auto"` so rapid scroll-direction changes cannot conflict. Duration only — no added delay; the animation starts immediately when Home is left, and returning to Home still cancels to a fully visible, stationary navbar.
- [x] Further increase by 200ms twice on request: 680ms → 880ms → **1080ms** total (`NAVBAR_ENTRANCE_DURATION_MS = 180 + 500 + 200 + 200`). Re-verified in headless Chrome: still mid-slide at 180ms, settles at ~1080–1114ms, rapid flips settle cleanly, mobile menu and reduced-motion behavior unchanged.
- [x] Preserve first-page behavior and scope: navbar design, height, width, positioning, colors, typography, link order, page/section transition durations, hover durations, SEO, and all other GSAP animations unchanged.
- [x] Verify in headless Chrome against the production preview (desktop 1440px and mobile 375px): Home load fully visible/stationary; leaving Home still mid-fade at 180ms and settled at ~680–706ms; rapid Home↔About flips settle cleanly with no residual transform; active nav item stays in sync through Skills/Projects/Training/Contact; mobile menu opens (~140ms) and closes via Escape; under `prefers-reduced-motion` the navbar is instantly stable with no animation.
- [x] Run the production frontend build successfully after the change.

## Pending inputs

- Remaining original request after the partial JournalApp description.
- Screen recording and Ayush’s portrait, if intended for use.
- Full content and assets for all four projects.
- Résumé file or URL, GitHub URL, and LinkedIn URL.
- Contact details and any additional verified achievements.

## Phase 7 — Task 20: Complete production SEO implementation

- [x] Centralize canonical origin (`https://www.ayushverma.me`), route metadata, robots directives, OG data, indexable/prerender routes, path normalization, and sitemap generation in shared frontend config/utilities (`src/config/seoConfig.js`, `src/utils/sitemap.js`, `src/utils/imageSources.js`).
- [x] Set required homepage title/description and `/projects` title/description; keep scroll sections as non-routes; return `noindex, follow` 404 metadata with no canonical/OG URL/JSON-LD for unknown paths.
- [x] Implement per-route head management for Vite dev/build, prerendered HTML, and SPA navigation without duplicate tags (`src/utils/seoHead.js`, `src/components/SEO.jsx`).
- [x] Add verified JSON-LD (`WebSite`, `Person`, `BreadcrumbList`, `ProfilePage` on `/`, `CreativeWork` per project) sourced only from visible `profile.js`/`education.js` content (`src/utils/structuredData.js`).
- [x] Add `robots.txt` with `User-agent: *`, `Allow: /`, `Disallow: /api/`, and `Sitemap: https://www.ayushverma.me/sitemap.xml`.
- [x] Generate `dist/sitemap.xml` from the shared route list with only `https://www.ayushverma.me/` and `https://www.ayushverma.me/projects`; no hashes, redirects, localhost, or guessed `lastmod`.
- [x] Create `public/og-image.png` (1200×630) matching branding with portrait, role, name, and domain; add absolute OG/Twitter metadata and favicon/apple-touch-icon.
- [x] Add semantic HTML improvements (one H1 per page, ordered headings, labelled landmarks/sections, hidden decorative icons, descriptive links/controls, dialog/keyboard accessibility) without visual regressions.
- [x] Add responsive AVIF/WebP image variants and `<picture>` component for logo, portrait, projects, certificates, and resume preview; eager/high-priority hero LCP image with matching homepage-only preload; lazy below-fold images with dimensions/alt text.
- [x] Self-host Charis SIL and subset Material Symbols fonts with inlined `@font-face` CSS and preloads; remove runtime Google Fonts requests.
- [x] Keep GSAP animations/timings intact while ensuring content is visible by default and with `prefers-reduced-motion`; clean up observers/ScrollTriggers on unmount.
- [x] Add build-time React SSR prerendering for `/`, `/projects`, `404.html`, and sitemap (`src/entry-server.jsx`, `src/routes.jsx`, `scripts/prerender.mjs`) with hydration-safe head reconciliation.
- [x] Update `vite.config.js`, `vercel.json`, `.gitignore`, and `.vercelignore` for clean URLs, 308 trailing-slash/`.html` redirects, hard 404, scoped immutable asset caching, correct robots/sitemap MIME types, and preserved existing `/api` function config.
- [x] Fix contrast issues (subtle text token, primary resume preview button) and navbar accessible-name mismatch while preserving layout/design.
- [x] Add `scripts/check-seo.mjs` to `npm test`; align stale `scripts/check-api.mjs` contact endpoint assertions with `/api/send-email`.
- [x] Verify with `npm test` (API, navigation, WhatsApp, SEO checks pass) and `npm run build` (client + SSR + prerender passes).
- [x] Verify local production preview routes/status codes/MIME types, headless Chrome metadata/headings/JSON-LD/images/responsive/theme/reduced-motion/navbar/dialogs/contact validation, and screenshots; no console errors (except expected 404 document log).
- [x] Measure Lighthouse lab scores: mobile `/` 88 Performance / 100 A11y / 100 BP / 100 SEO; desktop `/` 99 / 100 / 100 / 100; mobile `/projects` 96 / 100 / 100 / 100. Mobile home 88 vs 90 target documented as local lab variance/remaining main-thread and image-sizing work.
- [x] Document implementation, maintenance, GSC setup, verification, limitations, and post-deploy actions in `frontend/SEO_GUIDE.md` and `frontend/SEO_REPORT.md`.
- [ ] Post-deploy (requires authorization): verify apex → www 308, production Vercel headers, live sitemap/robots/OG, Rich Results/social debuggers, and Google Search Console property verification/sitemap submission/request indexing.
- [ ] Do not commit, push, or deploy without authorization.
