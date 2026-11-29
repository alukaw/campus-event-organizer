# Low-code implementation – Appsmith (free cloud plan)

App: **Campus Event Organizer Low-code** (workspace "alukaw's apps", Page1), deployed 29 Nov 2026.
Same contract as the code-based version: [`../docs/CONTRACT.md`](../docs/CONTRACT.md) v1.1.

- `EventRules.js` – the only JS object (exact copy of what is in the Appsmith editor).
- This file – widget manifest, bindings, platform restrictions and workarounds.

The full application export (JSON) is created in Appsmith with *app menu → Export application*; it can only be imported into Appsmith.

## Widgets and configuration

| Widget | Type | Configuration (property pane) |
|---|---|---|
| `TitleText` | Text | "Campus Event Organizer – Register for an event (low-code, fictional data)" |
| `StudentIdInput` | Input, Single-line text | Label "Student ID", placeholder `S1004`, default empty |
| `EventSelect` | Select | Source data `{{EventRules.eventOptions()}}`, label key `label`, value key `value`, no default, placeholder "Choose an event" |
| `GuestsInput` | Input, **Number** | Label "Guests (0–2)", default `0` |
| `RegisterButton` | Button | Label "Register", onClick `{{EventRules.submit()}}` |
| `ResetButton` | Button | Label "Reset sample data", onClick `{{EventRules.reset()}}` |
| `ResultText` | Text | Text `{{appsmith.store.result ? appsmith.store.result.message : 'Fill in the form and press Register.'}}`, text colour `{{EventRules.color()}}` |
| `EventsTable` | Table | Table data `{{EventRules.eventRows()}}`; columns Event, Capacity, SeatsLeft, Status |
| `RegistrationsTable` | Table | Table data `{{EventRules.registrationRows()}}`; columns StudentID, Event, Seats |

Layers: validation = `EventRules.validate()`, core rules = `EventRules.decide()`, user-facing output = `EventRules.message()` / `status()` / `color()` + widget bindings. State = `appsmith.store` (`storeValue(…, false)`, not persisted).

## Platform restrictions and workarounds (clearly labelled)

| # | Restriction | Workaround / label |
|---|---|---|
| R1 | The ordered rules, exact messages and the duplicate/capacity checks cannot be built from widget properties alone. | **Script:** one JS object (`EventRules.js`, ~115 lines). |
| R2 | Sample events and registrations: no datasource on purpose. | **Simulated:** static arrays in the JS object + page store; nothing is saved; reload = sample data. |
| R3 | Table column keys with spaces (`'Seats left'`, `'Student ID'`) broke Appsmith's generated column expressions (linter: "Unexpected identifier"). | Keys renamed to `SeatsLeft` / `StudentID`. |
| R4 | **Defect LC-1:** for a *Number* input, `GuestsInput.text` is already parsed, so `1e0` arrived as the number `1` and was accepted (2 seats registered). | Read the raw text `GuestsInput.inputText` instead; re-tested: `1e0` → INVALID_GUESTS. |
| R5 | No built-in unit-test runner. | The common suite T1–T11 was run by hand in the deployed app (twice); no automated tests. |
| R6 | Version control: free cloud app has no history/diff unless "Connect Git" is set up (needs a deploy key with write access). | Not connected (least privilege); source copied into this repository by hand. |
| R7 | The app is private by default; a public link needs *Share → Make application public*. | Left to the student (sharing setting). |
| R8 | Editing was done by an AI agent driving the browser: drag-and-drop of new widgets did not react to normal mouse drags. | Drag started with a script `dragstart` event, dropped with the real mouse; widget configuration itself is the normal Appsmith configuration. |
