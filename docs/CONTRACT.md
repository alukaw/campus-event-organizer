# Feature contract – "Register for an event" (shared by both implementations)

> Change log: v1.1 (29 Nov 2026, after the agentic review) – the inputs table now states the exact guests format (finding F2) and that the event ID is matched exactly (finding F3). The rules, messages and test cases did not change.

Application: **Campus Event Organizer** (fictional). Written before either implementation and used unchanged by the code-based and the low-code version.

## User, problem, feature and scope

**User.** A student who wants to join a campus club event, sometimes with one or two friends from outside the class.

**Problem.** Today students sign up in a shared chat. Organisers then find that the same student signed up twice, that a closed event still received names, or that more people came than the room allows. The organiser has to count seats by hand and answer the same questions again and again.

**Feature.** One form: the student types a student ID, chooses an event and says how many guests (0–2) will come. The app answers at once with a clear decision. If the request is valid, the event is open, the student is not registered yet and there are enough seats for the student plus the guests, the registration is added and the "seats left" number goes down. Otherwise nothing changes and the message explains why. A reset button restores the sample data.

**Scope.** One feature, three fictional events and three fictional registrations. No login, no payment, no backend, no e-mail, no real student data. Data lives only in the browser session. Cancelling a registration, waiting lists and editing events are out of scope.

## Acceptance criteria

| ID | Criterion (observable) |
|---|---|
| AC1 | A valid request for an open event with enough seats is registered: the message starts with "Registered:", the registrations table gets one new row and "Seats left" goes down by 1 + guests. |
| AC2 | Invalid input is rejected with an "Invalid input:" message and no change: student ID must be `S` + 4 digits (spaces around it are removed, lower-case `s` is accepted); guests must be a whole number from 0 to 2; an event must be chosen. |
| AC3 | A closed event is rejected ("registration … is closed"); no change. |
| AC4 | Repeated operation: the same student cannot register twice for the same event ("already registered"); no change. |
| AC5 | Capacity: a request that needs more seats than are left is rejected with the number of seats left; a request that needs exactly the seats left is accepted (boundary). |
| AC6 | Failure handling: every rejection leaves events and registrations unchanged and shows a visible reason; an unexpected reason code shows "Something went wrong. Nothing was changed."; "Reset sample data" restores the sample data. |

## Inputs

| Input | Type | Rule |
|---|---|---|
| `studentId` | text | trimmed, upper-cased, must match `^S\d{4}$` |
| `eventId` | choice | exactly one of EV-01, EV-02, EV-03 (empty or anything else = not chosen; no trimming) |
| `guests` | number | whole number 0–2 written with digits only (spaces around it are removed; `1e0`, `2.0`, `0x2`, empty are invalid); seats needed = 1 + guests |

## Outputs

`registered` (true/false), `reasonCode`, visible `message`, updated **Events** table (seats left) and **Registrations** table.

Rules are checked in this order:

| Order | Reason code | Exact message |
|---|---|---|
| 1 | INVALID_STUDENT_ID | Invalid input: student ID must be S followed by 4 digits, e.g. S1004. |
| 2 | INVALID_GUESTS | Invalid input: guests must be a whole number from 0 to 2. |
| 3 | EVENT_NOT_FOUND | Invalid input: choose an event from the list. |
| 4 | EVENT_CLOSED | Not registered: registration for {event} is closed. |
| 5 | DUPLICATE | Not registered: {studentId} is already registered for {event}. |
| 6 | EVENT_FULL | Not registered: {event} has {n} seat(s) left, {m} requested. |
| 7 | REGISTERED | Registered: {studentId} for {event} ({m} seat(s)). Seats left: {n}. |

"seat" is used for 1, "seats" otherwise.

## Example (sample) data – fictional

| Event ID | Name | Capacity | Status | Registered at start | Seats left at start |
|---|---|---|---|---|---|
| EV-01 | AI Hackathon | 6 | Open | S1001 (1 seat), S1002 (2 seats) | 3 |
| EV-02 | Career Fair | 4 | Closed | – | 4 |
| EV-03 | Chess Night | 2 | Open | S1003 (2 seats) | 0 |

## Common test suite (run in this order from fresh sample data)

| Test | Kind | Student ID | Event | Guests | Expected code | Expected message |
|---|---|---|---|---|---|---|
| T1 | normal | S1004 | AI Hackathon | 0 | REGISTERED | Registered: S1004 for AI Hackathon (1 seat). Seats left: 2. |
| T2 | repeated operation | S1004 | AI Hackathon | 0 | DUPLICATE | Not registered: S1004 is already registered for AI Hackathon. |
| T3 | invalid input | S12 | AI Hackathon | 0 | INVALID_STUDENT_ID | Invalid input: student ID must be S followed by 4 digits, e.g. S1004. |
| T4 | boundary (max + 1) | S1005 | AI Hackathon | 3 | INVALID_GUESTS | Invalid input: guests must be a whole number from 0 to 2. |
| T5 | boundary (min − 1) | S1005 | AI Hackathon | −1 | INVALID_GUESTS | same as T4 |
| T6 | capacity exceeded | S1005 | AI Hackathon | 2 | EVENT_FULL | Not registered: AI Hackathon has 2 seats left, 3 requested. |
| T7 | boundary (exactly the seats left) + normalisation | " s1005 " | AI Hackathon | 1 | REGISTERED | Registered: S1005 for AI Hackathon (2 seats). Seats left: 0. |
| T8 | closed event | S1006 | Career Fair | 0 | EVENT_CLOSED | Not registered: registration for Career Fair is closed. |
| T9 | full event (error feedback) | S1006 | Chess Night | 0 | EVENT_FULL | Not registered: Chess Night has 0 seats left, 1 requested. |
| T10 | missing input | S1006 | (none) | 0 | EVENT_NOT_FOUND | Invalid input: choose an event from the list. |
| T11 | state check + reset | – | – | – | – | After T1–T10: 5 registrations (3 sample + S1004 + S1005), AI Hackathon 0 left. After "Reset sample data": 3 registrations, AI Hackathon 3 left. |
