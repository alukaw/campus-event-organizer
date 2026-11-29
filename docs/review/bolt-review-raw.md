# Raw agentic code review output – Bolt.new agent (Plan mode, read-only)

- Date: 29 Nov 2026, 19:32–19:35 (Asia/Almaty)
- Tool: Bolt.new built-in agent, "Standard" model setting, **Plan** mode (plans only, no file changes). Bolt does not show the model name.
- Input: public repository `alukaw/campus-event-organizer`, commit `47d0c5a`, imported with bolt.new/~/github.com/alukaw/campus-event-organizer (Bolt "Version 1").
- Token use: 252K → 160K monthly tokens remaining (≈ 92K tokens).
- Bolt made no file changes (still Version 1 after the review).

## Prompt (verbatim)

> Act as a read-only agentic code reviewer. Do NOT edit, create or delete any files, and do not run install, publish or deploy commands. Review the code-based implementation of the 'Register for an event' feature in this repository (src/, index.html, styles.css, test/, e2e/, .github/workflows/ci.yml, eslint.config.js, package.json) against docs/CONTRACT.md. Cover correctness, security, maintainability, testing and failure handling. Report at least 5 candidate findings. For each finding give: ID, category, severity (High/Medium/Low), file and line, what is wrong, a concrete input or step that would show the problem, and a suggested fix. Mark each finding as CONFIRMED (you can point to the exact code and an input that fails) or HYPOTHESIS. Do not invent test results: you have not run any tests unless you show real output.

## Answer (copied from the Bolt chat)

I'll review the implementation against docs/CONTRACT.md. I have only read the files; I have not run any tests, so all findings below are from static inspection — none rely on executed test output.

Overall the core logic, message text, rule ordering, immutability, and the Node-level contract tests line up well with docs/CONTRACT.md. The main weaknesses are in test coverage of the actual UI and in a few input-coercion edge cases. Below are 6 candidate findings.

**F1 — UI contract tests are never run in CI.** Testing / failure handling. Medium. CONFIRMED. `.github/workflows/ci.yml` (entire test job); `e2e/ui_contract_test.py`. The Node suite verifies `register()` and message strings but does not exercise `index.html`/`src/app.js`. The only UI check is `e2e/ui_contract_test.py`, and CI does not run it, so broken UI wiring would pass CI. Step: delete the `form.addEventListener('submit', …)` line; CI stays green. Fix: add a Playwright step to CI and treat console errors as failures.

**F2 — guests validation accepts non-numeric values via Number() coercion.** Correctness / input validation. Low. CONFIRMED. `src/validation.js:15-16`. `null` → 0, `true` → 1, `' 2 '` → 2, `'0b10'` → 2, `'1e0'` → 1 are accepted. Step: `validateRequest({ studentId: 'S1004', eventId: 'EV-01', guests: null })` returns ok with guests 0 instead of INVALID_GUESTS. Fix: require number or string type; for strings require `/^-?\d+$/` before converting; at minimum reject `raw.guests == null`.

**F3 — eventId is trimmed, which the contract does not specify.** Correctness / spec conformance. Low. CONFIRMED. `src/validation.js:20`. `' EV-01 '` is accepted. Fix: document trimming in the contract, or stop trimming; align code and contract.

**F4 — CSP is delivered only via a `<meta>` tag, with no server header.** Security. Low. HYPOTHESIS (design observation). `index.html:4-9`, `npm start` (python http.server). A meta-tag CSP is weaker than a header (report-uri/report-to not honoured, not applied to anything parsed before it). Practical risk low because there are no inline scripts/styles and `script-src 'self'` is sound. Step: check response headers – no CSP header. Fix: keep the meta tag, also send the header where possible, document it.

**F5 — Browser console errors are collected but do not fail the e2e suite.** Failure handling / testing. Low. CONFIRMED. `e2e/ui_contract_test.py` (final `return 0 if all(...)`). An uncaught error that does not change the visible text would not fail the run. Fix: `return 0 if all(...) and not console_errors else 1`.

**F6 — UI rendering code in src/app.js has no automated test coverage.** Testing / maintainability. Medium. CONFIRMED. `src/app.js` (renderEventOptions, renderTables, showResult, submit and reset handlers). Step: swap the seatsLeft and Status cells; all Node tests still pass. Fix: add a DOM-based test, or at minimum run the e2e suite in CI (F1).

**Summary (Bolt).** The pure core faithfully implements the contract … The weakest area is verification of the actual UI (F1, F5, F6). Secondary issues are input-coercion edge cases in guests validation and an undocumented trim of eventId (F2, F3), plus a meta-tag-only CSP that is fine for a static demo but weaker than a server header (F4).
