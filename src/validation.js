// Input validation layer: turns raw form values into a clean request
// or returns a reason code. It does not know about seats or events.
import { MAX_GUESTS } from './data.js';

const STUDENT_ID_PATTERN = /^S\d{4}$/;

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

  const guests = Number(raw.guests);
  if (raw.guests === '' || !Number.isInteger(guests) || guests < 0 || guests > MAX_GUESTS) {
    return { ok: false, code: 'INVALID_GUESTS' };
  }

  const eventId = String(raw.eventId ?? '').trim();
  return { ok: true, value: { studentId, eventId, guests } };
}
