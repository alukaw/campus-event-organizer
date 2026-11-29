# Agentic code review log (Task 05)

Reviewer: Bolt.new agent in **Plan** mode (read-only, no automatic changes) – raw answer in [`bolt-review-raw.md`](bolt-review-raw.md).
Reviewed version: commit `47d0c5a`. Verification and fixes: 29 Nov 2026, by me with Claude Opus 5.5 (Anthropic), outside Bolt.

| ID | Finding (Bolt) | Bolt label | My classification | Evidence (how I checked) | Action |
|---|---|---|---|---|---|
| F1 | The browser (UI) suite is not run in CI | Confirmed, Medium | **Confirmed** | Mutation: submit listener disabled in `src/app.js:62` → `npm test` 43/43 and lint exit 0 (what CI runs), browser suite 0/11 ([evidence](verify-F1-F5-mutations.txt)) | **Fixed** – new `e2e` job in `.github/workflows/ci.yml` |
| F2 | `guests` accepts coerced values (`null`, `true`, `"0b10"`, `"1e0"`) | Confirmed, Low | **Confirmed** (I found 2 more: `"0x2"`, `"2.0"`); one sub-claim **not a defect**: `" 2 "` (spaces) is accepted on purpose, the same as for the student ID | [`verify_f2_f3.mjs`](verify_f2_f3.mjs) ([before](verify-F2-F3-before.txt) / [after](verify-F2-F3-after.txt)): all 7 values accepted before; in the real UI `1e0` registered "2 seats" | **Fixed** – `parseWholeNumber()` in `src/validation.js`, 8 new tests (failed first: [7 failures](fix-tests-before.txt), then [52/52](fix-tests-after.txt)) |
| F3 | `eventId` is trimmed, not in the contract | Confirmed, Low | **Confirmed** (spec gap, low impact: the select sends exact values) | `" EV-01 "` → REGISTERED before the fix | **Fixed** – exact match; contract v1.1 states it; 1 new test |
| F4 | CSP only as a `<meta>` tag, no header | Hypothesis, Low | **Plausible / partly confirmed** – no CSP header and no X-Frame-Options on GitHub Pages (confirmed), but the meta CSP **is enforced**: an injected inline script did not run (`script-src-elem` violation). Sub-claim "not applied to anything parsed before it" is **unsupported** here: the meta tag comes before every script and style. | Live check in Chrome ([evidence](verify-F4-live-headers.txt)) | Accepted risk (GitHub Pages cannot set headers); recorded in the security section |
| F5 | Console errors do not fail the browser suite | Confirmed, Low | **Confirmed** | Mutation: error thrown after rendering → 11/11 passed, 10 console errors, exit 0 | **Fixed** – suite fails on any console error / uncaught exception (same mutation now exit 1) |
| F6 | `src/app.js` rendering has no automated test | Confirmed, Medium | **Confirmed** | Same mutation as F1; no test imports `app.js` | **Mitigated** by the F1 fix (browser suite in CI checks rendering, tables and reset); no jsdom unit tests added |

Defect found by my own browser test **before** the review (not by Bolt): the reset button had `id="reset"`, so inside the form `form.reset` pointed to the button and the reset handler threw an error (T11 failed). Fixed before the first commit by renaming the id to `reset-data`.

Bolt did not mention: the GitHub Actions warning "Node.js 20 is deprecated" for `actions/checkout@v4` / `setup-node@v4` (seen in CI run #1). Fixed by moving to `@v6`.

Related low-code defect (found by my own extra test, not by Bolt): **LC-1** – in Appsmith the Number input's `.text` is already parsed, so `1e0` reached the rules as the number 1 and was registered (same class as F2). Fixed by reading `GuestsInput.inputText`; re-tested in the deployed app (`1e0` → INVALID_GUESTS). Details: [`../../lowcode/README.md`](../../lowcode/README.md) (R4).

Security check output (SAST / secrets / SCA) for the final version: [`security-checks.txt`](security-checks.txt).
