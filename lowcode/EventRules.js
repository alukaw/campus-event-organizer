export default {
	// Appsmith JS object "EventRules" – same contract v1.1 as the code-based version.
	// Fictional sample data only (simulated in memory, no datasource).
	MAX_GUESTS: 2,
	EVENTS: [
		{ id: 'EV-01', name: 'AI Hackathon', capacity: 6, open: true },
		{ id: 'EV-02', name: 'Career Fair', capacity: 4, open: false },
		{ id: 'EV-03', name: 'Chess Night', capacity: 2, open: true }
	],
	INITIAL: [
		{ studentId: 'S1001', eventId: 'EV-01', seats: 1 },
		{ studentId: 'S1002', eventId: 'EV-01', seats: 2 },
		{ studentId: 'S1003', eventId: 'EV-03', seats: 2 }
	],

	// current registrations: page store (not persisted), sample data at start
	regs () {
		return appsmith.store.regs || this.INITIAL;
	},
	seatWord (n) {
		return n === 1 ? 'seat' : 'seats';
	},
	seatsLeft (eventId, regs) {
		const ev = this.EVENTS.find(e => e.id === eventId);
		if (!ev) return 0;
		return ev.capacity - regs.filter(r => r.eventId === eventId).reduce((s, r) => s + r.seats, 0);
	},

	// 1) validation layer
	validate (raw) {
		const studentId = String(raw.studentId ?? '').trim().toUpperCase();
		if (!/^S\d{4}$/.test(studentId)) return { ok: false, code: 'INVALID_STUDENT_ID' };
		let guests = null;
		if (typeof raw.guests === 'number') {
			guests = Number.isInteger(raw.guests) ? raw.guests : null;
		} else if (typeof raw.guests === 'string' && /^-?\d+$/.test(raw.guests.trim())) {
			guests = Number(raw.guests.trim());
		}
		if (guests === null || guests < 0 || guests > this.MAX_GUESTS) return { ok: false, code: 'INVALID_GUESTS' };
		const eventId = typeof raw.eventId === 'string' ? raw.eventId : '';
		return { ok: true, value: { studentId, eventId, guests } };
	},

	// 2) core rules, in contract order; returns new registrations (old array unchanged)
	decide (regs, raw) {
		const v = this.validate(raw);
		if (!v.ok) return { regs, result: { code: v.code } };
		const { studentId, eventId, guests } = v.value;
		const ev = this.EVENTS.find(e => e.id === eventId);
		if (!ev) return { regs, result: { code: 'EVENT_NOT_FOUND' } };
		if (!ev.open) return { regs, result: { code: 'EVENT_CLOSED', eventName: ev.name } };
		if (regs.some(r => r.studentId === studentId && r.eventId === eventId)) {
			return { regs, result: { code: 'DUPLICATE', studentId, eventName: ev.name } };
		}
		const seats = 1 + guests;
		const left = this.seatsLeft(eventId, regs);
		if (seats > left) return { regs, result: { code: 'EVENT_FULL', eventName: ev.name, seatsLeft: left, seats } };
		return {
			regs: [...regs, { studentId, eventId, seats }],
			result: { code: 'REGISTERED', studentId, eventName: ev.name, seats, seatsLeft: left - seats }
		};
	},

	// 3) user-facing output
	message (r) {
		switch (r.code) {
			case 'REGISTERED': return `Registered: ${r.studentId} for ${r.eventName} (${r.seats} ${this.seatWord(r.seats)}). Seats left: ${r.seatsLeft}.`;
			case 'INVALID_STUDENT_ID': return 'Invalid input: student ID must be S followed by 4 digits, e.g. S1004.';
			case 'INVALID_GUESTS': return 'Invalid input: guests must be a whole number from 0 to 2.';
			case 'EVENT_NOT_FOUND': return 'Invalid input: choose an event from the list.';
			case 'EVENT_CLOSED': return `Not registered: registration for ${r.eventName} is closed.`;
			case 'DUPLICATE': return `Not registered: ${r.studentId} is already registered for ${r.eventName}.`;
			case 'EVENT_FULL': return `Not registered: ${r.eventName} has ${r.seatsLeft} ${this.seatWord(r.seatsLeft)} left, ${r.seats} requested.`;
			default: return 'Something went wrong. Nothing was changed.';
		}
	},
	status (code) {
		if (code === 'REGISTERED') return 'success';
		if (code.startsWith('INVALID') || code === 'EVENT_NOT_FOUND') return 'error';
		return 'warning';
	},
	color () {
		const s = appsmith.store.result ? appsmith.store.result.status : 'info';
		return { success: '#15803d', warning: '#b45309', error: '#b91c1c' }[s] || '#1f2933';
	},

	// UI glue (button onClick handlers)
	async submit () {
		const out = this.decide(this.regs(), {
			studentId: StudentIdInput.text,
			eventId: EventSelect.selectedOptionValue,
			// raw text: the Number input's .text is already parsed ("1e0" -> 1)
			guests: GuestsInput.inputText
		});
		await storeValue('regs', out.regs, false);
		await storeValue('result', { code: out.result.code, message: this.message(out.result), status: this.status(out.result.code) }, false);
	},
	async reset () {
		await storeValue('regs', this.INITIAL, false);
		await storeValue('result', { code: '', message: 'Sample data restored.', status: 'info' }, false);
		await resetWidget('StudentIdInput');
		await resetWidget('EventSelect');
		await resetWidget('GuestsInput');
	},

	// data for the Select and the two Tables
	eventOptions () {
		return this.EVENTS.map(e => ({ label: e.open ? e.name : e.name + ' (closed)', value: e.id }));
	},
	eventRows () {
		const regs = this.regs();
		return this.EVENTS.map(e => ({ Event: e.name, Capacity: e.capacity, SeatsLeft: this.seatsLeft(e.id, regs), Status: e.open ? 'Open' : 'Closed' }));
	},
	registrationRows () {
		return this.regs().map(r => ({ StudentID: r.studentId, Event: (this.EVENTS.find(e => e.id === r.eventId) || {}).name || r.eventId, Seats: r.seats }));
	}
}
