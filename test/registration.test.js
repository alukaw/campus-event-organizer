import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState, EVENTS, INITIAL_REGISTRATIONS } from '../src/data.js';
import { register, seatsLeft } from '../src/registration.js';
import { formatMessage, statusOf } from '../src/messages.js';

test('sample data: seats left are 3, 4 and 0', () => {
  const s = createInitialState();
  assert.equal(seatsLeft(s, 'EV-01'), 3);
  assert.equal(seatsLeft(s, 'EV-02'), 4);
  assert.equal(seatsLeft(s, 'EV-03'), 0);
});

test('successful registration returns a new state and does not mutate the old one', () => {
  const s = createInitialState();
  const before = structuredClone(s);
  const { state, result } = register(s, { studentId: 'S1004', eventId: 'EV-01', guests: '0' });
  assert.equal(result.code, 'REGISTERED');
  assert.deepEqual(s, before);
  assert.equal(state.registrations.length, 4);
  assert.equal(seatsLeft(state, 'EV-01'), 2);
});

test('rejections return the same state object (nothing changes)', () => {
  const s = createInitialState();
  for (const raw of [
    { studentId: 'S1', eventId: 'EV-01', guests: '0' },
    { studentId: 'S1004', eventId: 'EV-01', guests: '5' },
    { studentId: 'S1004', eventId: '', guests: '0' },
    { studentId: 'S1004', eventId: 'EV-99', guests: '0' },
    { studentId: 'S1004', eventId: 'EV-02', guests: '0' },
    { studentId: 'S1001', eventId: 'EV-01', guests: '0' },
    { studentId: 'S1004', eventId: 'EV-03', guests: '0' },
  ]) {
    const out = register(s, raw);
    assert.equal(out.result.registered, false);
    assert.equal(out.state, s);
  }
});

test('rule order: closed is reported before duplicate and full', () => {
  const s = createInitialState();
  s.registrations.push({ studentId: 'S1009', eventId: 'EV-02', seats: 1 });
  const { result } = register(s, { studentId: 'S1009', eventId: 'EV-02', guests: '2' });
  assert.equal(result.code, 'EVENT_CLOSED');
});

test('rule order: duplicate is reported before full', () => {
  const s = createInitialState();
  const { result } = register(s, { studentId: 'S1003', eventId: 'EV-03', guests: '0' });
  assert.equal(result.code, 'DUPLICATE');
});

test('unknown event id gives EVENT_NOT_FOUND', () => {
  const { result } = register(createInitialState(), { studentId: 'S1004', eventId: 'EV-99', guests: '0' });
  assert.equal(result.code, 'EVENT_NOT_FOUND');
  assert.equal(formatMessage(result), 'Invalid input: choose an event from the list.');
});

test('singular and plural wording', () => {
  assert.equal(
    formatMessage({ code: 'EVENT_FULL', eventName: 'X', seatsLeft: 1, seats: 2 }),
    'Not registered: X has 1 seat left, 2 requested.',
  );
  assert.equal(
    formatMessage({ code: 'REGISTERED', studentId: 'S1', eventName: 'X', seats: 1, seatsLeft: 0 }),
    'Registered: S1 for X (1 seat). Seats left: 0.',
  );
});

test('unknown code falls back to a safe generic message', () => {
  assert.equal(formatMessage({ code: 'SOMETHING_ELSE' }), 'Something went wrong. Nothing was changed.');
});

test('status colours', () => {
  assert.equal(statusOf('REGISTERED'), 'success');
  assert.equal(statusOf('INVALID_GUESTS'), 'error');
  assert.equal(statusOf('EVENT_NOT_FOUND'), 'error');
  assert.equal(statusOf('EVENT_FULL'), 'warning');
});

test('frozen sample data cannot be changed by mistake', () => {
  assert.throws(() => {
    EVENTS[0].capacity = 100;
  }, TypeError);
  assert.throws(() => {
    INITIAL_REGISTRATIONS.push({});
  }, TypeError);
});

// Review finding F3: the event ID must match exactly (the select sends exact values).
test('F3: an event ID with spaces is not silently accepted', () => {
  const { result } = register(createInitialState(), { studentId: 'S1004', eventId: ' EV-01 ', guests: '0' });
  assert.equal(result.code, 'EVENT_NOT_FOUND');
});
