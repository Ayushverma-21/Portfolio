# Remaining portfolio tasks

Updated: 2026-12-10. This file tracks unfinished work and why it remains open. [task.md](task.md) is the full checklist; [VERIFICATION.md](VERIFICATION.md) contains the evidence from checks already run.

## Why the portfolio is not fully complete

Frontend implementation, the production build, and animation-focused browser verification are now in place. Some portfolio content and the original backend requirements were never supplied. Backend runtime checks (Java 21, PostgreSQL) and non-animation browser states remain open.

The earlier checklist also combined actual Java 21/PostgreSQL testing with documenting their absence. Those are now separate entries in `task.md`: documenting a limitation is complete; runtime testing remains open. Frontend implementation checkmarks describe code present; the GSAP animation and route-transition paths now also have browser evidence.

## Environment and verification work

| Open task | Why it is incomplete | Work needed to close it |
| --- | --- | --- |
| ~~Production frontend build~~ | Resolved 2026-12-10. `npm run build` succeeds (83 modules, `dist/` produced). | None for the animation work; repeat in CI if desired. |
| Remaining browser verification outside animation scope | Animation and route transitions passed headless Chrome checks. API loading/success/error/retry states, portrait fallback, and external destinations were not exercised in that pass. | Start Spring Boot, then check API states, broken/absent images, and configured links visually. |
| Java 21 runtime | The inspected machine has Java 24; compiler release 21 is not proof of execution on Java 21. | Make a Java 21 JDK available, run `mvn verify`, start the packaged application, and check the API. |
| PostgreSQL profile | No PostgreSQL instance or credentials were available. | Provide a test database and environment variables, start the `postgres` profile, and verify schema creation, seeded reads, and restart persistence. |
| Configured links | Project links, résumé, and external destinations may still be unconfigured. | Once configured, check each destination/file and confirm no dead actions; verify optional actions remain hidden when unconfigured. |
| Final regression check | The animation regression is complete: 26/26 checks passed after the `revertOnUpdate` fix. Backend/runtime and non-animation browser checks above remain open. | Fix those failures, rerun affected checks, then update both task files and verification results. |

Dependencies are installed and the frontend production build now passes. Animation verification used installed Chrome headlessly over the DevTools Protocol; see [VERIFICATION.md](VERIFICATION.md#gsap-animation-and-page-transition-verification--2026-12-10). No backend runtime or deployment claim is made.

## Content and requirement work

- [ ] Obtain the remainder of the original request after the truncated JournalApp description. Confirm whether it changes frontend requirements or calls for backend features beyond the existing read-only catalog. The catalog was an implementation assumption, not recovered missing requirements.
- [ ] Obtain JournalApp's remaining description and add only confirmed facts.
- [x] Frontend content and gallery now cover four projects: TrackMyFin, TechMart, JournalApp, and Student API. TrackMyFin and TechMart use local screenshots; JournalApp and Student API use labeled fallbacks.
- [ ] If the live API should serve all four, add TechMart and Student API to the backend seed data and confirm `/api/projects` order. The frontend currently renders the local `profile.js` catalog, and the backend seed still contains only TrackMyFin and JournalApp.
- [ ] Obtain the screen recording if reference matching is still required. Review and apply the portfolio design without player/browser controls. The current design follows the written direction; exact recording fidelity cannot be confirmed.
- [ ] Supply and configure the portrait and résumé if intended for use. Their absence is supported by the implementation and is not a requirement to invent assets.
- [ ] Supply GitHub, LinkedIn, project destinations, and a contact address if intended for use. Optional actions remain hidden until configured.
- [ ] Supply any additional verified achievements, or confirm that the current education/training milestones are sufficient.

Content configuration is documented in the [README](README.md#content-and-assets). No contact submission, authentication, or admin editing feature should be added without confirmed scope. If optional assets or extra accomplishments are intentionally omitted, record that decision instead of keeping them indefinitely open.

## Already completed

- React/Vite frontend and responsive section implementations, including optional asset/link handling.
- Spring Boot read-only catalog, validation/error responses, H2 configuration, PostgreSQL profile configuration, and API documentation.
- Frontend API logic checks and six backend tests; backend JAR packaging on Java 24 targeting Java 21.
- Live Vite proxy/API checks and file-based H2 application restart persistence.
- Successful Vite production build and GSAP page-transition/scroll-reveal browser checks (see verification).
- Phase 5 setup, configuration, verification, and handoff documentation.

## Completion order

1. Finish non-animation browser states (API loading/error/retry, image fallback, configured links).
2. Finish Java 21 and PostgreSQL runtime checks when their environments are available.
3. Incorporate confirmed missing content and requirements, then verify all affected views and links.
4. Update the checklists with evidence. Keep unresolved requirements and unverified checks open; do not equate documentation completion with product completion.
