# Phase 4 verification — 2026-12-08

## Passed

- `frontend`: dependencies installed; `npm test` passes API success, empty response, invalid shape, duplicate IDs, HTTP/network failure, invalid JSON, cancellation, and optional-link validation checks.
- JSX syntax parsing passed for the entry point and updated application; the project hook also parsed successfully.
- `backend`: `mvn -B -ntp "-Dmaven.repo.local=E:/Portfolio/.m2/repository" verify` passed all **6 tests** and packaged the executable JAR. Tests ran on Java 24.0.1 with compiler release 21.
- The new `PersistenceRestartTest` uses a temporary file-based H2 database, edits a persisted project, closes the application context and datasource, starts a new application context using the same file, and verifies the edit and collection survived without seed overwrite or duplicates. It does not modify portfolio development data.
- Started the packaged backend with its default file-based H2 configuration on port 8080. Reused the existing portfolio Vite server on port 5173 after confirming it served the current application source. Both `/api/projects` responses matched exactly. Valid detail, malformed ID, and missing project requests returned 200, 400, and 404 through the proxy.
- The served frontend module contains the new project-fetching hook.
- Calculated contrast for the main text/background pairs: hero 5.43:1, body 14.79:1, muted body 6.15:1, finance cover 8.31:1, journal cover 7.32:1, muted dark section 11.49:1. All exceed 4.5:1.

## Blocked or not verified

- `npm run build` fails because the environment disallows esbuild child-process creation (`spawn EPERM`). A diagnostic build using Vite's native config loader also fails on child-process creation in Vite's Windows path resolver. No successful production bundle is claimed.
- Interactive browser tooling is unavailable in this session. Desktop/mobile rendering, overflow, keyboard focus, menu transitions, retry transitions, and portrait/screenshot fallback still need browser verification. Source review and syntax checks are not a substitute for these checks.
- Only Java 24 is installed in the inspected JDK locations. Java 21 bytecode targeting passed; execution under a Java 21 runtime has not been verified.
- No PostgreSQL instance or credentials were available. The environment-based profile is configured but not runtime-tested.
- No portrait, screenshots, résumé, social links, project URLs, or contact address are configured. Empty/unsafe URL logic passed; actual asset loads, broken-image fallback, and external destinations must be checked after content is supplied.

## Scope and remaining checks

This phase integrates the existing assumed read-only catalog. It adds no contact submission, admin editing, authentication, or other functionality from the missing brief. The frontend validates the catalog response and renders loading, success, empty, and retryable failure states. No user-input form exists, so form validation states are not applicable.

Run backend commands in `backend/` and frontend commands in `frontend/`. With a runtime that permits child processes:

1. Run `mvn verify`, then `mvn spring-boot:run` on Java 21.
2. Run `npm test`, `npm run build`, and `npm run dev`.
3. At http://localhost:5173, check widths 320, 375, 768, and 1440 pixels, reading order, overflow, keyboard-only navigation, menu Escape/focus behavior, and reduced-motion preference.
4. Check slow/loading, empty, success, malformed response, offline failure, and successful retry in the browser. Confirm unmounting does not apply stale results.
5. Add real assets/URLs and test image loading, failure fallback, and every configured destination.
6. Configure the PostgreSQL profile and repeat API/database checks against a test database.

The test-owned backend was stopped after verification; the pre-existing Vite server was left untouched. Startup instructions remain in each application's README.

## Current dependency state

Dependencies are restored. Cached package archives were copied from the user npm cache into the workspace cache. `npm install --offline --cache .npm-cache --ignore-scripts --no-audit --no-fund` succeeded, with cleanup warnings for locked old native binaries. Install scripts were skipped because child-process execution is restricted. `npm ls --depth=0` reports all four direct dependencies present, and `npm test` passes.

The production build was retried and still fails at esbuild process creation with `spawn EPERM`. No production bundle has been produced. Earlier reinstall attempts failed with file-lock and registry-access errors; the resulting incomplete dependency state has been repaired. The environment also denied stopping the workspace esbuild process; it was left running.
# Navbar scroll behavior verification

Automated navigation checks cover compact and desktop activation offsets, boundary
crossings in both directions, fast skips, bottom-section activation, immediate
reveal state, reversal to Home, and persistent fixed state across other sections.
The fixed navbar remains mounted and fixed, with opacity and translateY changing
over 1500 ms on entry and 1000 ms on exit, with ease-in-out and no timer or delay.
The durations use Tailwind's `duration-[1500ms]` and `duration-[1000ms]` utilities.
The hero copy stays hidden
until the fixed copy finishes fading out. Both share the same navigation markup.

Browser verification remains pending: Chrome launch is blocked by Windows access
denied. Check desktop and mobile at halfway through the reveal, reverse direction
halfway, and navigate About / Work / Contact while watching the underline. Check
Tab, Shift+Tab, Escape, the mobile drawer, and reduced-motion mode. Hidden copies
use inert; reduced motion removes the transition without introducing a wait.

The production build was attempted but esbuild startup fails with spawn EPERM.

Follow-up diagnosis: HTTP requests confirmed localhost:5173 serves the updated
Hero module and both duration utilities. The original hero navbar can remain
above the viewport after Home becomes active. Its entrance is now gated by the
reserved slot entering the viewport, so it cannot finish offscreen. Regression
checks for offscreen, boundary, and visible slot positions pass, along with the
existing navigation/API suite and JSX parsing. Visual confirmation remains pending.
