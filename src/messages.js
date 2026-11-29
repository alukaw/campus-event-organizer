// User-facing output layer: exact message text for every reason code.

const seatWord = (n) => (n === 1 ? 'seat' : 'seats');

export function formatMessage(result) {
  switch (result.code) {
    case 'REGISTERED':
      return `Registered: ${result.studentId} for ${result.eventName} (${result.seats} ${seatWord(result.seats)}). Seats left: ${result.seatsLeft}.`;
    case 'INVALID_STUDENT_ID':
      return 'Invalid input: student ID must be S followed by 4 digits, e.g. S1004.';
    case 'INVALID_GUESTS':
      return 'Invalid input: guests must be a whole number from 0 to 2.';
    case 'EVENT_NOT_FOUND':
      return 'Invalid input: choose an event from the list.';
    case 'EVENT_CLOSED':
      return `Not registered: registration for ${result.eventName} is closed.`;
    case 'DUPLICATE':
      return `Not registered: ${result.studentId} is already registered for ${result.eventName}.`;
    case 'EVENT_FULL':
      return `Not registered: ${result.eventName} has ${result.seatsLeft} ${seatWord(result.seatsLeft)} left, ${result.seats} requested.`;
    default:
      return 'Something went wrong. Nothing was changed.';
  }
}

/** Visual status used for the colour of the result box. */
export function statusOf(code) {
  if (code === 'REGISTERED') return 'success';
  if (code.startsWith('INVALID') || code === 'EVENT_NOT_FOUND') return 'error';
  return 'warning';
}
