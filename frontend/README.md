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
# Contact email on Vercel

The deployable Vite package is `frontend/`. There is no checked-in Vercel project
link or root setting; in Vercel Project Settings, set **Root Directory** to
`frontend`, framework to **Vite**, build command to `npm run build`, and output
directory to `dist`. `api/send-email.js` at that root provides
`POST /api/send-email`. Do not deploy just the `dist` directory: Vercel must also
build the function from this package. No separate backend server is needed.

In Resend, add your sending domain and add the DNS records Resend supplies at
your DNS provider. Wait for verification, then create a sending API key. Use an
address on that verified domain as the sender. Production sending requires a
Resend-verified sender domain; the default onboarding sender is limited to
Resend's testing restrictions.

Set these server environment variables in Vercel for Production (and Preview
or Development if needed), then redeploy:

| Variable | Value to supply |
| --- | --- |
| `RESEND_API_KEY` | Your private Resend sending key |
| `RESEND_FROM_EMAIL` | Sender address on your verified domain |
| `CONTACT_TO_EMAIL` | Your inbox that receives every contact submission |

Never prefix these with `VITE_` or put them in React code. The recipient is fixed
on the server; the visitor's email is used only as `replyTo`. Rotate any key
shared in chat or committed to source control.

For local development, copy `frontend/.env.example` to `frontend/.env.local`
and fill in the three values. Existing Git ignore rules exclude `.env.local`.
Run `npm run dev` from `frontend/` and open http://localhost:5173. A development-only
Vite middleware runs the same `api/send-email.js` handler in Node and loads only
the three server variables from local environment files. Restart Vite after
changing those values. The middleware handles `/api/send-email` before the
legacy `/api` proxy; other API routes retain their existing behavior. Production
uses Vercel Functions directly. You can alternatively use `npx vercel dev` from
`frontend/` to run through Vercel's local environment.

After deploying, submit the contact form with your own email and a message of
10–2000 characters. Confirm the sending indicator, success feedback, and cleared
fields. Check your recipient inbox (and spam), then reply and confirm the reply
addresses the visitor. Check Resend's email logs if delivery is delayed. Invalid
fields should show errors; failed sends should retain the entered text. Also
check the form on mobile and with keyboard navigation. No automated tests were
added or run for this integration.

