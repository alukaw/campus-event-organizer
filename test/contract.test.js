// Common test suite T1–T11 from docs/CONTRACT.md, run in the same order
// as the manual UI tests (the state carries over from one case to the next).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState } from '../src/data.js';
import { register, seatsLeft } from '../src/registration.js';
import { formatMessage } from '../src/messages.js';

const CASES = [
  ['T1 normal registration', { studentId: 'S1004', eventId: 'EV-01', guests: '0' }, 'REGISTERED',
    'Registered: S1004 for AI Hackathon (1 seat). Seats left: 2.'],
  ['T2 repeated operation', { studentId: 'S1004', eventId: 'EV-01', guests: '0' }, 'DUPLICATE',
    'Not registered: S1004 is already registered for AI Hackathon.'],
  ['T3 invalid student ID', { studentId: 'S12', eventId: 'EV-01', guests: '0' }, 'INVALID_STUDENT_ID',
    'Invalid input: student ID must be S followed by 4 digits, e.g. S1004.'],
  ['T4 guests above maximum', { studentId: 'S1005', eventId: 'EV-01', guests: '3' }, 'INVALID_GUESTS',
    'Invalid input: guests must be a whole number from 0 to 2.'],
  ['T5 guests below minimum', { studentId: 'S1005', eventId: 'EV-01', guests: '-1' }, 'INVALID_GUESTS',
    'Invalid input: guests must be a whole number from 0 to 2.'],
  ['T6 more seats than left', { studentId: 'S1005', eventId: 'EV-01', guests: '2' }, 'EVENT_FULL',
    'Not registered: AI Hackathon has 2 seats left, 3 requested.'],
  ['T7 exactly the seats left, lower-case ID with spaces', { studentId: ' s1005 ', eventId: 'EV-01', guests: '1' }, 'REGISTERED',
    'Registered: S1005 for AI Hackathon (2 seats). Seats left: 0.'],
  ['T8 closed event', { studentId: 'S1006', eventId: 'EV-02', guests: '0' }, 'EVENT_CLOSED',
    'Not registered: registration for Career Fair is closed.'],
  ['T9 full event', { studentId: 'S1006', eventId: 'EV-03', guests: '0' }, 'EVENT_FULL',
    'Not registered: Chess Night has 0 seats left, 1 requested.'],
  ['T10 no event chosen', { studentId: 'S1006', eventId: '', guests: '0' }, 'EVENT_NOT_FOUND',
    'Invalid input: choose an event from the list.'],
];

test('common test suite T1–T11', async (t) => {
  let state = createInitialState();
  for (const [name, input, code, message] of CASES) {
    await t.test(name, () => {
      const out = register(state, input);
      assert.equal(out.result.code, code);
      assert.equal(formatMessage(out.result), message);
      state = out.state;
    });
  }

  await t.test('T11 rejected requests changed nothing; reset restores sample data', () => {
    assert.deepEqual(
      state.registrations.map((r) => `${r.studentId}/${r.eventId}/${r.seats}`),
      ['S1001/EV-01/1', 'S1002/EV-01/2', 'S1003/EV-03/2', 'S1004/EV-01/1', 'S1005/EV-01/2'],
    );
    assert.equal(seatsLeft(state, 'EV-01'), 0);
    const reset = createInitialState();
    assert.equal(reset.registrations.length, 3);
    assert.equal(seatsLeft(reset, 'EV-01'), 3);
  });
});
