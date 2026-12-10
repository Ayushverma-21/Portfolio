# Ayush Verma portfolio frontend

React, Vite, JavaScript, and CSS. Requires Node.js 22 and npm.

```powershell
cd frontend
npm ci
npm run dev
```

Open http://localhost:5173. The port is fixed. Requests to `/api` are forwarded to http://localhost:8080 for the Spring Boot backend. The project gallery loads `/api/projects`; start the backend to view projects.

```powershell
npm run build
npm run preview
```

Production output goes to `dist/`. Production hosting and production preview need their own same-origin /api routing; the Vite proxy is development-only. Preview normally uses port 4173. See the root README for full startup and handoff details.

## Configure content

Edit `src/content.js`:

- `profile.portrait`: image URL or `/portrait.jpg`. A missing or failed image falls back to the text-only hero.
- `profile.resume`, `profile.linkedin`: valid HTTP(S) URLs or root-relative file paths. Empty or invalid values hide their actions.
- `profile.github`: a valid HTTP(S) URL or an array of URLs. Empty or invalid values hide their actions.
- `profile.email`: one contact email address or an array of addresses. Until configured, no mailto links are shown.
- `projects`: configure optional `screenshot`, `liveUrl`, and `sourceUrl` strings by matching backend project IDs. The backend now supplies project text, technologies, features, and order. Editing local project descriptions no longer changes the live gallery. New backend features and content remain pending confirmation.

Place local assets in `frontend/public/` (create the folder when adding assets); use `/filename.ext` paths. Verify configured files exist and external links resolve. Project screenshots are optional; absent or failed screenshots show clearly labeled typographic project covers. No app screenshots or additional project details have been invented.

`src/App.jsx` defines sections and the mobile navigation. The menu uses native button keyboard behavior, expanded state, Escape-to-close with focus return, and closes when focus leaves or a section is selected. `src/styles.css` defines responsive layouts, visible focus indicators, and reduced-motion behavior. Google Fonts is optional; Arial is the fallback.

## Verification and pending inputs

- Dependencies installed; `package-lock.json` records resolved versions.
- JSX syntax parsing passed for App and entry point.
- Content configuration and URL validation checks passed, including rejecting script URLs and protocol-relative URLs.
- `npm run build` now succeeds with Vite 6.4.6 and produces `dist/`.
- GSAP page transitions and scroll reveals were checked in headless Chrome at 320–1920 px, including Back/Forward, direct route loads, rapid clicks, reduced motion, the mobile drawer, and hover cleanup. See `../VERIFICATION.md`.
- Backend-dependent résumé availability and API states still need the Spring Boot application running; the animation checks did not exercise them.
- Pending: any remaining content or assets for the portfolio; see the root task files.

The Phase 2 checklist in `../task.md` tracks implementation separately from missing inputs. The backend and API integration are implemented; see `../backend/README.md` and `../VERIFICATION.md`.

## API behavior

The gallery fetches the read-only catalog on mount. It displays loading, success/empty, and failure states, with a retry button. Responses are validated before rendering; malformed responses use the same failure state. Requests time out after 10 seconds and are cancelled on cleanup. Optional configured assets are merged by project ID. There is no contact form or new backend write functionality.

Run `npm test` for API contract, failure, cancellation, and URL checks. These are logic checks, not browser interaction tests. See `../VERIFICATION.md` for current verification results.
