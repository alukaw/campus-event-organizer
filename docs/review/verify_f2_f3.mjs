// Usage: node docs/review/verify_f2_f3.mjs "$PWD"   (prints how the given checkout treats findings F2 and F3)
// Reproduces review findings F2 and F3 against the code in the given folder.
const dir = process.argv[2];
const { validateRequest } = await import(`${dir}/src/validation.js`);
const { register } = await import(`${dir}/src/registration.js`);
const { createInitialState } = await import(`${dir}/src/data.js`);
console.log('F2 guests coercion (contract: whole number 0-2):');
for (const g of [null, true, ' 2 ', '0b10', '1e0', '0x2', '2.0']) {
  const r = validateRequest({ studentId: 'S1004', eventId: 'EV-01', guests: g });
  console.log(`  guests=${JSON.stringify(g).padEnd(7)} -> ${r.ok ? 'ACCEPTED as ' + r.value.guests : r.code}`);
}
console.log('F3 eventId trimming:');
const out = register(createInitialState(), { studentId: 'S1004', eventId: ' EV-01 ', guests: '0' });
console.log(`  eventId=" EV-01 " -> ${out.result.code}`);
