// UI wiring: reads the form, calls the core logic, renders the result.
// Only textContent is used for dynamic values (no innerHTML).
import { createInitialState } from './data.js';
import { register, seatsLeft } from './registration.js';
import { formatMessage, statusOf } from './messages.js';

let state = createInitialState();

const form = document.getElementById('register-form');
const studentInput = document.getElementById('student-id');
const eventSelect = document.getElementById('event-id');
const guestsInput = document.getElementById('guests');
const resultBox = document.getElementById('result');
const eventsBody = document.getElementById('events-body');
const registrationsBody = document.getElementById('registrations-body');
const resetButton = document.getElementById('reset-data');

function cell(text) {
  const td = document.createElement('td');
  td.textContent = String(text);
  return td;
}

function renderEventOptions() {
  for (const event of state.events) {
    const option = document.createElement('option');
    option.value = event.id;
    option.textContent = event.open ? event.name : `${event.name} (closed)`;
    eventSelect.append(option);
  }
}

function renderTables() {
  eventsBody.replaceChildren(
    ...state.events.map((event) => {
      const row = document.createElement('tr');
      row.append(
        cell(event.name),
        cell(event.capacity),
        cell(seatsLeft(state, event.id)),
        cell(event.open ? 'Open' : 'Closed'),
      );
      return row;
    }),
  );
  registrationsBody.replaceChildren(
    ...state.registrations.map((r) => {
      const row = document.createElement('tr');
      const event = state.events.find((e) => e.id === r.eventId);
      row.append(cell(r.studentId), cell(event ? event.name : r.eventId), cell(r.seats));
      return row;
    }),
  );
}

function showResult(result) {
  resultBox.textContent = formatMessage(result);
  resultBox.dataset.status = statusOf(result.code);
  resultBox.dataset.code = result.code;
}

form.addEventListener('submit', (submitEvent) => {
  submitEvent.preventDefault();
  const outcome = register(state, {
    studentId: studentInput.value,
    eventId: eventSelect.value,
    guests: guestsInput.value,
  });
  state = outcome.state;
  showResult(outcome.result);
  renderTables();
});

resetButton.addEventListener('click', () => {
  state = createInitialState();
  form.reset();
  resultBox.textContent = 'Sample data restored.';
  resultBox.dataset.status = 'info';
  delete resultBox.dataset.code;
  renderTables();
});

renderEventOptions();
renderTables();
