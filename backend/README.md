# Portfolio backend

Spring Boot 3.5.16, Maven, Spring Web, Bean Validation, and Spring Data JPA. Compiler target: Java 21. Installed verification runtime: Java 24; Java 21 runtime verification remains pending.

## Run

With JDK 21 and Maven installed, from the workspace root:

```powershell
cd backend
mvn verify
mvn spring-boot:run
```

The server listens on port 8080. Vite forwards `/api` to this port, so no cross-origin configuration is required. The frontend requests this catalog through `/api/projects`; local content configuration supplies optional asset URLs.

To use the workspace Maven cache, append `"-Dmaven.repo.local=E:/Portfolio/.m2/repository"` to Maven commands. This ignored directory was used for verification.

## Database profiles

Default H2 data is stored at `./data/portfolio.mv.db`, relative to the process working directory (`backend/data/` when started as above). The H2 console is disabled. API tests use an isolated in-memory database; the restart test uses a temporary file-based database.

Startup inserts missing TrackMyFin and JournalApp records; existing records are retained without overwrite. Repeated seeding does not duplicate records. Only confirmed facts are seeded. Runtime data and credentials are ignored by the root `.gitignore`.

For PostgreSQL, create a database and set environment variables:

```powershell
$env:SPRING_PROFILES_ACTIVE = 'postgres'
$env:DB_URL = 'jdbc:postgresql://localhost:5432/portfolio'
$env:DB_USERNAME = 'portfolio'
# Set DB_PASSWORD locally using your preferred secret source.
mvn spring-boot:run
```

All DB variables are required. `.env.example` documents them; Spring Boot does not load `.env` automatically. Both profiles use Hibernate schema update for local development. Use versioned migrations before production deployment. PostgreSQL verification requires an available database and credentials.

## API contract

The implementation assumes a read-only catalog for the confirmed portfolio projects. Contact submissions, authentication, admin editing, and other features from the missing brief remain pending confirmation.

| Request | Response |
| --- | --- |
| `GET /api/projects` | 200 JSON array ordered by display order then ID; TrackMyFin first |
| `GET /api/projects/{id}` | 200 project object, or 404 if missing |

IDs must match `[a-z0-9-]{1,64}`; malformed IDs return 400. Public write routes do not exist; POST to the collection returns 405.

```json
{
  "id": "trackmyfin",
  "title": "TrackMyFin",
  "category": "Personal finance",
  "description": "TrackMyFin is an AI-powered personal finance management application designed to help users track income, manage expenses, set monthly budgets, and visualize financial trends through interactive dashboards. Built using Spring Boot, React.js, TypeScript, and MySQL, it features secure JWT authentication, RESTful APIs, category-wise expense analysis, and PDF/Excel report exports. Integrated with Gemini AI, it provides intelligent budget recommendations, unusual transaction alerts, and OCR-based receipt scanning to support smarter financial decisions.",
  "stack": ["Spring Boot", "React", "TypeScript", "MySQL", "JWT"],
  "features": ["Income & expenses", "Monthly budgets", "Category charts"]
}
```

The API does not return optional asset URLs. The frontend merges configured assets by project ID and preserves empty-link defaults. Handled errors use `application/problem+json` with `type`, `title`, `status`, and `detail`. Framework-handled errors also include `instance`. Unexpected errors return a generic 500 message and are logged only server-side.

## Verification

`ProjectApiTest` exercises the real Spring application and H2 repository through MockMvc: ordered seeded data, repeat seeding, detail collections, malformed IDs, missing projects, and rejected writes. Tests do not access the development database. PersistenceRestartTest verifies edited data and collections survive closing and reopening the application against a temporary H2 file. Live frontend proxy checks passed. Java 21 runtime and PostgreSQL verification remain pending; see `../VERIFICATION.md`.

Verification result: Maven verify succeeded on Java 24.0.1 with the Java 21 compiler target; all 6 tests passed. Executable artifact: target/portfolio-0.0.1-SNAPSHOT.jar. Run from backend with: java -jar target/portfolio-0.0.1-SNAPSHOT.jar.
