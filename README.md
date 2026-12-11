# Ayush Verma — developer portfolio

A React portfolio for Java backend and full-stack roles, with a Spring Boot project catalog. It includes four projects, education, training, skills, and configurable contact links and assets.

**Handoff status:** frontend and backend implementation and API integration are in place. Six backend tests, frontend API checks, and live proxy checks passed. The production frontend build now succeeds, and GSAP page transitions and scroll reveals passed headless-Chrome checks at 320–1920 px. Java 21 runtime verification, PostgreSQL verification, and non-animation browser states remain pending. This is a local development handoff, not a verified production release.

## Prerequisites

- Node.js 22 and npm (development used Node 22.14.0 and npm 11.3.0).
- JDK 21 and Maven 3.6.3 or newer. The code targets Java 21; tests here ran on Java 24.0.1 with Maven 3.9.16.
- Ports 5173 and 8080 available. PostgreSQL is optional; file-based H2 is the default.

## Start locally

### Docker

From the repository root, run `docker compose up --build -d`, then open
http://localhost:8081. The frontend uses Nginx to serve the React build and proxy
`/api/` requests to the Spring Boot backend. Docker builds both applications from
source; local Node.js and Java installations are not required.

The `portfolio-data` volume persists the H2 database across container restarts.
Stop the containers with `docker compose down` (the data volume is retained).
Inspect logs with `docker compose logs -f`. Docker Desktop must be running with
Linux containers. Container builds have not been verified here because access
to the Docker daemon was denied; `docker compose config` passed validation.

### Without Docker

Run the applications in two terminals. These PowerShell commands assume this workspace is `E:\Portfolio`.

Backend:

```powershell
cd E:\Portfolio\backend
mvn spring-boot:run
```

Frontend:

```powershell
cd E:\Portfolio\frontend
npm ci
npm run dev
```

Open **http://localhost:5173**. Stop each application with Ctrl+C in its terminal. Stop the frontend before reinstalling dependencies to avoid Windows locks on native modules. The current workspace already has restored dependencies; a fresh `npm ci` needs registry access or a complete cache and permission to run package scripts.

Vite uses port 5173 with strict port checking and forwards `/api` to Spring Boot on port 8080. The gallery needs the backend; if unavailable, it displays an error and a retry button. The previous test-owned backend was stopped after verification. Do not assume either server is currently running.

To reuse the workspace Maven cache, add `"-Dmaven.repo.local=E:/Portfolio/.m2/repository"` to Maven commands.

## Build and verify

```powershell
cd E:\Portfolio\backend
mvn verify
java -jar target/portfolio-0.0.1-SNAPSHOT.jar
```

```powershell
cd E:\Portfolio\frontend
npm test
npm run build
npm run preview
```

The frontend build writes `frontend/dist/`; preview normally uses port 4173 (check its printed URL). `npm run build` succeeds with Vite 6.4.6 (83 modules; 457.08 kB JavaScript, 51.52 kB CSS). Production hosting still needs the same-origin `/api` reverse proxy described below.

The API proxy is configured only for Vite development. Production hosting and production preview need an explicit same-origin `/api` reverse proxy to the backend. Serving `dist/` alone will not make the gallery API work. No deployment is configured or performed.

See [verification results](VERIFICATION.md) for passed checks, limitations, and remaining browser scenarios.

## Content and assets

| Content | Configuration |
| --- | --- |
| Portrait | `profile.portrait` in [content.js](frontend/src/content.js) |
| Downloadable résumé | Built-in `#resume` section; protected upload; public PDF download at `/api/resume` |
| GitHub / LinkedIn | `profile.github` (one URL or an array) / `profile.linkedin` |
| Contact email | `profile.email` (one address or an array); creates `mailto:` actions |
| Project screenshots and links | `projects` entries in `content.js`, matched by backend ID; use `screenshot`, `liveUrl`, and `sourceUrl` |
| Project title, description, category, technologies, features, order | Persisted backend catalog; initial data in [ProjectSeed.java](backend/src/main/java/com/ayush/portfolio/project/ProjectSeed.java) |
| Skills | `skills` in `content.js` |
| Education, training, and milestone copy | [App.jsx](frontend/src/App.jsx) |
| Layout and colors | [styles.css](frontend/src/styles.css) |

Create `frontend/public/` when adding files. For example, place `portrait.jpg` and `resume.pdf` there, then configure `/portrait.jpg` and `/resume.pdf`. HTTP(S) URLs are also accepted. Empty or invalid optional links are hidden. Verify each configured file exists and each external destination resolves; syntactic URL validation does not check destination availability.

Missing or failed portrait images use the text-only hero. Missing or failed project screenshots show clearly labeled typographic covers. No screenshots, additional projects, or achievements have been invented.

## Upload and download résumé

The home page has a **Résumé** section. Visitors can download the latest PDF when one has been uploaded. The website owner can choose or replace a PDF and enter the protected upload key. PDFs only; maximum file size **5 MB**. The server checks the `.pdf` name, `%PDF-` header, and size; it does not validate every PDF page.

### Start with Docker

Choose a long random key (do not commit it), then start the site:

```powershell
$env:RESUME_UPLOAD_KEY = 'replace-with-a-long-random-key'
docker compose up --build
```

Open **http://localhost:8081/#resume**, choose your PDF, enter the same key, and select **Upload Resume**. Uploads are disabled when `RESUME_UPLOAD_KEY` is empty; public downloads are unaffected.

The PDF is stored in backend `data/resume.pdf`, or `/app/data/resume.pdf` in Docker. Docker Compose persists `/app/data` in the `portfolio-data` volume. `RESUME_STORAGE_PATH` can override the server-side file location. For local development without Docker, start the backend and frontend as above and use **http://localhost:5173/#resume**.

API:

| Route | Behavior |
| --- | --- |
| `GET /api/resume` | Public PDF download (`Content-Disposition: attachment`); `404` if no résumé exists |
| `POST /api/resume` | Replace PDF; multipart field `file`; header `X-Resume-Upload-Key`; requires `RESUME_UPLOAD_KEY` |

The backend is authoritative for project text and order; changing those fields in the frontend content file does not change the live catalog. Seed code inserts only missing IDs and **does not overwrite existing records**. For a new confirmed project, add seed data under a unique lowercase ID and a matching frontend asset entry, then restart the backend. To revise existing persisted content, use a reviewed database migration or explicit database update; no admin editing API exists. Keep TrackMyFin first by display order. Do not delete an existing database merely to refresh seed content.

## Database configuration

H2 is the default and needs no separate service. When started from `backend/`, data is stored at `backend/data/portfolio.mv.db`. The path is relative to the process working directory, so use the same directory on each start. The H2 console is disabled. Runtime data, Maven build artifacts, and local environment files are ignored by Git.

For PostgreSQL, create a database, then set these variables in the backend terminal:

```powershell
cd E:\Portfolio\backend
$env:SPRING_PROFILES_ACTIVE = 'postgres'
$env:DB_URL = 'jdbc:postgresql://localhost:5432/portfolio'
$env:DB_USERNAME = 'portfolio'
# Set DB_PASSWORD from your local secret source before starting.
mvn spring-boot:run
```

See [backend/.env.example](backend/.env.example) for a placeholder-only configuration. Spring Boot does not load this file automatically; export the variables. PostgreSQL requires all three DB variables. To return to H2, start a fresh terminal without the PostgreSQL environment variables. Both profiles use Hibernate schema update for development; production database changes need versioned migrations.

No frontend environment variables are required. Frontend asset configuration belongs in `src/content.js`; never put credentials in client-side configuration.

## API

| Route | Behavior |
| --- | --- |
| `GET /api/projects` | Ordered project array, TrackMyFin first |
| `GET /api/projects/{id}` | One project; 404 if absent |

IDs must match `[a-z0-9-]{1,64}`; invalid IDs return 400. Write requests are unsupported. Errors use `application/problem+json`. The frontend validates returned data, cancels stale requests, times out after 10 seconds, and supports retry. See the [backend README](backend/README.md) for the response schema and database details, and the [frontend README](frontend/README.md) for interface behavior.

## Outstanding requirements

- The remainder of the original brief, including intended backend functionality. The read-only catalog is a documented implementation assumption; no contact submission, authentication, or admin functionality is implied.
- Configured project destinations and external links; the four frontend project entries exist, but live/source URLs remain empty.
- Backend seed sync if `/api/projects` should serve all four projects; it currently seeds only TrackMyFin and JournalApp.
- Portrait, screen recording, résumé, social URLs, contact details, and any additional verified achievements.
- Java 21 runtime verification, PostgreSQL verification, and non-animation browser states (API loading/error/retry, image fallback). The frontend production build and animation-focused browser checks now pass; see [VERIFICATION.md](VERIFICATION.md).

[task.md](task.md) tracks completed implementation separately from outstanding requirements and verification. Phase 5 documentation is complete; unresolved Phase 4 checks remain open.
