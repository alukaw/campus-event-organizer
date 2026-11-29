"""Browser test of the common test suite T1-T11 through the real UI.

Usage: python3 e2e/ui_contract_test.py [base_url]
Default base_url: http://localhost:8080/ (start it with `npm start`).
Writes screenshots and results.json to e2e/output/.
"""
import json
import os
import pathlib
import sys

from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8080/"
CHROME = os.environ.get("CHROME_PATH", "/usr/bin/google-chrome")
OUT = pathlib.Path(__file__).parent / "output"
OUT.mkdir(exist_ok=True)

CASES = [
    ("T1", "S1004", "EV-01", "0", "Registered: S1004 for AI Hackathon (1 seat). Seats left: 2."),
    ("T2", "S1004", "EV-01", "0", "Not registered: S1004 is already registered for AI Hackathon."),
    ("T3", "S12", "EV-01", "0", "Invalid input: student ID must be S followed by 4 digits, e.g. S1004."),
    ("T4", "S1005", "EV-01", "3", "Invalid input: guests must be a whole number from 0 to 2."),
    ("T5", "S1005", "EV-01", "-1", "Invalid input: guests must be a whole number from 0 to 2."),
    ("T6", "S1005", "EV-01", "2", "Not registered: AI Hackathon has 2 seats left, 3 requested."),
    ("T7", " s1005 ", "EV-01", "1", "Registered: S1005 for AI Hackathon (2 seats). Seats left: 0."),
    ("T8", "S1006", "EV-02", "0", "Not registered: registration for Career Fair is closed."),
    ("T9", "S1006", "EV-03", "0", "Not registered: Chess Night has 0 seats left, 1 requested."),
    ("T10", "S1006", "", "0", "Invalid input: choose an event from the list."),
]


def table(page, body_id):
    return page.eval_on_selector_all(
        f"#{body_id} tr", "rows => rows.map(r => [...r.cells].map(c => c.textContent))"
    )


def main():
    results = []
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=CHROME)
        page = browser.new_page(viewport={"width": 900, "height": 1000})
        console_errors = []
        page.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: console_errors.append(f"uncaught: {e}"))
        page.goto(BASE)
        for test_id, sid, event, guests, expected in CASES:
            page.fill("#student-id", sid)
            page.select_option("#event-id", event)
            page.fill("#guests", guests)
            page.click("#submit")
            observed = page.text_content("#result")
            page.screenshot(path=str(OUT / f"{test_id}.png"), full_page=True)
            results.append({"test": test_id, "expected": expected, "observed": observed,
                             "pass": observed == expected})
        regs = table(page, "registrations-body")
        events = table(page, "events-body")
        before_reset_ok = len(regs) == 5 and events[0][2] == "0"
        page.click("#reset-data")
        regs_after = table(page, "registrations-body")
        events_after = table(page, "events-body")
        page.screenshot(path=str(OUT / "T11-after-reset.png"), full_page=True)
        results.append({"test": "T11", "expected": "5 rows and 0 left before reset; 3 rows and 3 left after",
                        "observed": f"{len(regs)} rows, {events[0][2]} left; after reset {len(regs_after)} rows, {events_after[0][2]} left",
                        "pass": before_reset_ok and len(regs_after) == 3 and events_after[0][2] == "3"})
        # Regression check for review finding F2 (not part of the common suite T1-T11)
        page.fill("#student-id", "S1007")
        page.select_option("#event-id", "EV-01")
        page.fill("#guests", "1e0")
        page.click("#submit")
        observed = page.text_content("#result")
        expected = "Invalid input: guests must be a whole number from 0 to 2."
        results.append({"test": "R-F2 (guests 1e0)", "expected": expected, "observed": observed,
                        "pass": observed == expected})
        page.click("#reset-data")
        # narrow screen check
        page.set_viewport_size({"width": 375, "height": 800})
        page.screenshot(path=str(OUT / "mobile-375.png"), full_page=True)
        browser.close()
    (OUT / "results.json").write_text(json.dumps({"results": results, "console_errors": console_errors}, indent=2))
    for r in results:
        print(("PASS" if r["pass"] else "FAIL"), r["test"], "|", r["observed"])
    print(f"{sum(r['pass'] for r in results)}/{len(results)} passed; console errors: {len(console_errors)}")
    for err in console_errors:
        print("CONSOLE ERROR:", err)
    # Review fix F5: any console error or uncaught exception fails the run.
    return 0 if all(r["pass"] for r in results) and not console_errors else 1


if __name__ == "__main__":
    sys.exit(main())
