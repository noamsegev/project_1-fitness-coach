// Run with: node tests/calendar.test.js
// Checks the calendar helpers that don't need Google: finding a free slot, and comparing plan vs calendar.
global.window = {}; global.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
require('../calendar.js');
const G = window.GCal, A = require('assert');
const busy = [
  { start: '2026-12-08T09:00', end: '2026-12-08T17:00', title: 'Work' },
  { start: '2026-12-08T19:00', end: '2026-12-08T20:00', title: 'שיעור גיטרה' },
  { start: '2026-12-08T00:00', end: '2026-12-09T00:00', allDay: true, title: 'Holiday' },
  { start: '2026-12-07T23:00', end: '2026-12-08T06:30', title: 'Night shift' },
];
const w = { start: '06:00', end: '21:30', gap: 30 };
A.equal(G.freeSlot('2026-12-08', 45, busy, w), '07:00', 'first gap after an overnight event plus the gap');
A.equal(G.freeSlot('2026-12-08', 45, busy, { ...w, prefer: '18:00' }), '17:45', 'closest to the preferred time');
A.equal(G.freeSlot('2026-12-08', 90, busy, { ...w, prefer: '18:00' }), '07:00', 'only the morning fits 90 min');
A.equal(G.freeSlot('2026-12-08', 120, busy, w), null, 'nothing fits');
A.equal(G.freeSlot('2026-12-09', 60, busy, w), '06:00', 'all-day events and other days do not block');
A.equal(G.freeSlot('2026-12-08', 30, busy, { ...w, notBefore: '20:00' }), '20:30', 'not before now');
A.equal(G.freeSlot('2026-12-08', 43, [{ start: '2026-12-08T06:00', end: '2026-12-08T07:02' }, { start: '2026-12-08T07:45', end: '2026-12-08T23:00' }], { ...w, gap: 0 }), '07:02', 'rounding never leaves the gap');
const want = [
  { key: 'a', date: '2026-12-08', start: '07:00', end: '07:45', title: 'Easy run' },
  { key: 'b', date: '2026-12-09', start: '06:00', end: '07:00', title: 'Long run' },
  { key: 'c', date: '2026-12-10', start: '06:00', end: '06:30', title: 'Strength' },
];
const have = [
  { id: 1, key: 'a', start: '2026-12-08T07:00', end: '2026-12-08T07:45', title: 'Easy run' },
  { id: 2, key: 'b', start: '2026-12-09T18:00', end: '2026-12-09T19:00', title: 'Long run' },
  { id: 3, key: 'z', start: '2026-12-11T06:00', end: '2026-12-11T06:30', title: 'Old session' },
];
const d = G.diffEvents(want, have, { b: { start: '2026-12-09T06:00', end: '2026-12-09T07:00' } });
A.deepEqual(d.create.map(x => x.key), ['c'], 'new session is created');
A.deepEqual(d.update, [], 'unchanged session is left alone');
A.deepEqual(d.moved.map(x => x.key), ['b'], 'a session you dragged keeps your time');
A.deepEqual(d.remove.map(x => x.id), [3], 'a session no longer in the plan is removed');
console.log('All calendar tests pass.');
