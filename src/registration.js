// Core logic layer: pure functions, the given state is never mutated.
// Rules are checked in this order:
// INVALID_STUDENT_ID -> INVALID_GUESTS -> EVENT_NOT_FOUND -> EVENT_CLOSED
// -> DUPLICATE -> EVENT_FULL -> REGISTERED
import { validateRequest } from './validation.js';

export function findEvent(state, eventId) {
  return state.events.find((event) => event.id === eventId);
}

export function seatsTaken(state, eventId) {
  return state.registrations
    .filter((r) => r.eventId === eventId)
    .reduce((sum, r) => sum + r.seats, 0);
}

export function seatsLeft(state, eventId) {
  const event = findEvent(state, eventId);
  return event ? event.capacity - seatsTaken(state, eventId) : 0;
}

function reject(state, code, details = {}) {
  return { state, result: { registered: false, code, ...details } };
}

/**
 * Tries to register one student (plus guests) for one event.
 * @returns {{state: object, result: object}} new state (or the same state on rejection) and a result
 */
export function register(state, raw) {
  const checked = validateRequest(raw);
  if (!checked.ok) {
    return reject(state, checked.code);
  }
  const { studentId, eventId, guests } = checked.value;

  const event = findEvent(state, eventId);
  if (!event) {
    return reject(state, 'EVENT_NOT_FOUND');
  }
  if (!event.open) {
    return reject(state, 'EVENT_CLOSED', { eventName: event.name });
  }

  const duplicate = state.registrations.some(
    (r) => r.studentId === studentId && r.eventId === eventId,
  );
  if (duplicate) {
    return reject(state, 'DUPLICATE', { studentId, eventName: event.name });
  }

  const seats = 1 + guests;
  const left = seatsLeft(state, eventId);
  if (seats > left) {
    return reject(state, 'EVENT_FULL', { eventName: event.name, seatsLeft: left, seats });
  }

  const nextState = {
    events: state.events,
    registrations: [...state.registrations, { studentId, eventId, seats }],
  };
  return {
    state: nextState,
    result: {
      registered: true,
      code: 'REGISTERED',
      studentId,
      eventName: event.name,
      seats,
      seatsLeft: left - seats,
    },
  };
}
