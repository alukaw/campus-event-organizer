// Input validation layer: turns raw form values into a clean request
// or returns a reason code. It does not know about seats or events.
import { MAX_GUESTS } from './data.js';

const STUDENT_ID_PATTERN = /^S\d{4}$/;
const WHOLE_NUMBER_PATTERN = /^-?\d+$/;

/**
 * Review fix F2: no Number() coercion. Accepts a JS integer or a string of digits
 * (spaces around it are removed); null, booleans, "1e0", "0x2", "2.0" are rejected.
 * @returns {number | null}
 */
function parseWholeNumber(value) {
  if (typeof value === 'number') return Number.isInteger(value) ? value : null;
  if (typeof value !== 'string') return null;
  const text = value.trim();
  return WHOLE_NUMBER_PATTERN.test(text) ? Number(text) : null;
}

/**
 * @param {{studentId?: unknown, eventId?: unknown, guests?: unknown}} raw
 * @returns {{ok: true, value: {studentId: string, eventId: string, guests: number}} |
 *           {ok: false, code: 'INVALID_STUDENT_ID' | 'INVALID_GUESTS'}}
 */
export function validateRequest(raw) {
  const studentId = String(raw.studentId ?? '').trim().toUpperCase();
  if (!STUDENT_ID_PATTERN.test(studentId)) {
    return { ok: false, code: 'INVALID_STUDENT_ID' };
  }

  const guests = parseWholeNumber(raw.guests);
  if (guests === null || guests < 0 || guests > MAX_GUESTS) {
    return { ok: false, code: 'INVALID_GUESTS' };
  }

  // Review fix F3: exact match only; the event list sends exact IDs.
  const eventId = typeof raw.eventId === 'string' ? raw.eventId : '';
  return { ok: true, value: { studentId, eventId, guests } };
}
