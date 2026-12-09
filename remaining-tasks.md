# Remaining portfolio tasks

Updated: 2026-12-08. This file tracks unfinished work and why it remains open. [task.md](task.md) is the full checklist; [VERIFICATION.md](VERIFICATION.md) contains the evidence from checks already run.

## Why the portfolio is not fully complete

Implementation and documentation are largely in place, but the production build and browser verification have not passed. Some portfolio content and the original backend requirements were never supplied. Completing Phase 5 documentation did not complete those earlier tasks.

The earlier checklist also combined actual Java 21/PostgreSQL testing with documenting their absence. Those are now separate entries in `task.md`: documenting a limitation is complete; runtime testing remains open. Frontend implementation checkmarks describe code present, not successful browser verification.

## Environment and verification work

| Open task | Why it is incomplete | Work needed to close it |
| --- | --- | --- |
| Production frontend build | `npm run build` fails with `spawn EPERM` when Vite starts esbuild. Native config loading also encounters a process-creation restriction. | Run the build in an execution environment that permits required child processes; resolve any subsequent build errors and verify `dist/` is produced. |
| Full browser verification | No interactive browser tooling was available in this session. Syntax, API, and contrast checks cannot establish rendered behavior. | Check 320, 375, 768, and 1440 px layouts, reading order, overflow, menu keyboard operation, Escape/focus handling, labels, reduced motion, and visible focus. |
| API states in the browser | Fetch/response-validation logic passed tests, but visual transitions were not exercised. | Exercise loading, success, empty, invalid response, offline/error, timeout, retry, and cancellation; fix and retest observed failures. |
| Portrait and screenshot fallback | Code exists, but rendered image success/failure states were not browser-tested. | Verify absent, valid, and broken images; confirm text-only hero and labeled project-cover fallbacks. |
| Java 21 runtime | The inspected machine has Java 24; compiler release 21 is not proof of execution on Java 21. | Make a Java 21 JDK available, run `mvn verify`, start the packaged application, and check the API. |
| PostgreSQL profile | No PostgreSQL instance or credentials were available. | Provide a test database and environment variables, start the `postgres` profile, and verify schema creation, seeded reads, and restart persistence. |
| Configured links | Project links, résumé, social URLs, and contact address are currently empty. | Once configured, check each destination/file and confirm no dead actions; verify optional actions remain hidden when unconfigured. |
| Final regression check | The checks above remain open. | Fix observed failures and rerun affected checks, then update both task files and verification results. |

Dependencies are **restored**, not currently missing. The recovery used cached packages and skipped install scripts under the execution restriction. `npm ls` and `npm test` passed. Earlier network and locked-file failures are recorded history; the current production-build blocker is `spawn EPERM`. No production artifact or deployment is claimed.

## Content and requirement work

- [ ] Obtain the remainder of the original request after the truncated JournalApp description. Confirm whether it changes frontend requirements or calls for backend features beyond the existing read-only catalog. The catalog was an implementation assumption, not recovered missing requirements.
- [ ] Obtain JournalApp's remaining description and add only confirmed facts.
- [ ] Obtain names, descriptions, technologies, screenshots, and links for the other two projects. Add their backend content and matching frontend asset entries, then check the complete four-project staggered gallery. Only TrackMyFin and JournalApp currently exist.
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
- Phase 5 setup, configuration, verification, and handoff documentation.

## Completion order

1. Resolve the build execution restriction and obtain a successful frontend production build.
2. Run browser checks and fix any observed implementation defects.
3. Finish Java 21 and PostgreSQL runtime checks when their environments are available.
4. Incorporate confirmed missing content and requirements, then verify all affected views and links.
5. Update the checklists with evidence. Keep unresolved requirements and unverified checks open; do not equate documentation completion with product completion.
