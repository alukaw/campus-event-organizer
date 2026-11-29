import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateRequest } from '../src/validation.js';

test('accepts a valid request and normalises the student ID', () => {
  const r = validateRequest({ studentId: ' s1005 ', eventId: 'EV-01', guests: '1' });
  assert.deepEqual(r, { ok: true, value: { studentId: 'S1005', eventId: 'EV-01', guests: 1 } });
});

for (const bad of ['', 'S12', '1234', 'S12345', 'X1004', 'S10a4', null, undefined]) {
  test(`rejects student ID ${JSON.stringify(bad)}`, () => {
    assert.deepEqual(validateRequest({ studentId: bad, eventId: 'EV-01', guests: '0' }), {
      ok: false,
      code: 'INVALID_STUDENT_ID',
    });
  });
}

for (const good of ['0', '1', '2', 0, 2]) {
  test(`accepts guests ${JSON.stringify(good)} (boundaries 0 and 2)`, () => {
    assert.equal(validateRequest({ studentId: 'S1004', eventId: 'EV-01', guests: good }).ok, true);
  });
}

for (const bad of ['', '-1', '3', '1.5', 'abc', 'NaN']) {
  test(`rejects guests ${JSON.stringify(bad)}`, () => {
    assert.deepEqual(validateRequest({ studentId: 'S1004', eventId: 'EV-01', guests: bad }), {
      ok: false,
      code: 'INVALID_GUESTS',
    });
  });
}

test('student ID is checked before guests', () => {
  assert.equal(validateRequest({ studentId: 'bad', eventId: 'EV-01', guests: '9' }).code, 'INVALID_STUDENT_ID');
});

// Review finding F2: guests must be a whole number written as digits (no coercion).
for (const bad of [null, true, '0b10', '1e0', '0x2', '2.0', 1.5]) {
  test(`F2: rejects guests ${JSON.stringify(bad)} (no Number() coercion)`, () => {
    assert.deepEqual(validateRequest({ studentId: 'S1004', eventId: 'EV-01', guests: bad }), {
      ok: false,
      code: 'INVALID_GUESTS',
    });
  });
}

test('F2: spaces around a valid guests value are allowed, like for the student ID', () => {
  assert.equal(validateRequest({ studentId: 'S1004', eventId: 'EV-01', guests: ' 2 ' }).value.guests, 2);
});
