// Fictional sample data only. No real students, no real events.

export const MAX_GUESTS = 2;

export const EVENTS = Object.freeze([
  Object.freeze({ id: 'EV-01', name: 'AI Hackathon', capacity: 6, open: true }),
  Object.freeze({ id: 'EV-02', name: 'Career Fair', capacity: 4, open: false }),
  Object.freeze({ id: 'EV-03', name: 'Chess Night', capacity: 2, open: true }),
]);

export const INITIAL_REGISTRATIONS = Object.freeze([
  Object.freeze({ studentId: 'S1001', eventId: 'EV-01', seats: 1 }),
  Object.freeze({ studentId: 'S1002', eventId: 'EV-01', seats: 2 }),
  Object.freeze({ studentId: 'S1003', eventId: 'EV-03', seats: 2 }),
]);

/** Returns a fresh, mutable copy of the sample data. */
export function createInitialState() {
  return {
    events: EVENTS.map((event) => ({ ...event })),
    registrations: INITIAL_REGISTRATIONS.map((r) => ({ ...r })),
  };
}
