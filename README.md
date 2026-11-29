# Campus Event Organizer – "Register for an event"

Software Engineering, Assignment #06. Student: Alua Kudaibergenova (24B031856).

A small, fictional web app. A student enters a student ID, chooses an event and the number of guests (0–2). The app registers the student or explains why not (invalid input, closed event, already registered, not enough seats). Full contract: [`docs/CONTRACT.md`](docs/CONTRACT.md).

**Fictional data only.** No login, no backend, no payment, no real student records, no secrets. Registrations exist only in the open browser tab.

## Structure (code-based implementation)

| Layer | File | Responsibility |
|---|---|---|
| Sample data | `src/data.js` | 3 fictional events, 3 fictional registrations (frozen), `createInitialState()` |
| Input validation | `src/validation.js` | `validateRequest()` – student ID format, guests 0–2 |
| Core logic | `src/registration.js` | `register()` – pure function, ordered rules, returns a new state |
| User-facing output | `src/messages.js` | exact message text and status colour for each reason code |
| UI wiring | `src/app.js`, `index.html`, `styles.css` | form, result box (`role="status"`), events and registrations tables, reset |
| Tests | `test/*.test.js` | unit tests and the common test suite T1–T11 (Node built-in test runner) |

The app has **no runtime dependencies**. Development tools only: ESLint 10 with `eslint-plugin-security`.

## Run

Requirements: Node.js 20+ (tested with 22) and Python 3 (only for the local static server).

```bash
npm ci            # installs dev tools (ESLint) only
npm test          # unit tests + T1–T11
npm run lint      # ESLint + security rules
npm start         # serves the folder at http://localhost:8080
```

ES modules do not load from `file://`, so open the app through a local server (`npm start`) or through the GitHub Pages demo.

Browser test of T1–T11 through the real UI (needs Python + Playwright and Chrome):

```bash
pip install playwright==1.63.0
npm start &                       # in another terminal
python3 e2e/ui_contract_test.py http://localhost:8080/
```

CI (GitHub Actions, `.github/workflows/ci.yml`) has two jobs on every push: **test** (`npm ci`, lint with security rules, unit + contract tests, `npm audit --audit-level=high`) and **e2e** (the browser suite in Chrome; any console error fails the run).

Live demo: https://alukaw.github.io/campus-event-organizer/

Review and security evidence: [`docs/review/`](docs/review/).
