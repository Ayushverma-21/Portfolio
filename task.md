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

## Pending inputs

- Remaining original request after the partial JournalApp description.
- Screen recording and Ayush’s portrait, if intended for use.
- Full content and assets for all four projects.
- Résumé file or URL, GitHub URL, and LinkedIn URL.
- Contact details and any additional verified achievements.
