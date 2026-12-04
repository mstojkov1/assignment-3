import assert from 'node:assert/strict';
import { evaluateAll } from '../js/voting.js';

const fixture = {
  candidates: ['A', 'B', 'C'],
  ballots: [
    { r: [0, 1, 2], n: 35 },
    { r: [2, 1, 0], n: 33 },
    { r: [1, 0, 2], n: 17 },
    { r: [1, 2, 0], n: 15 },
  ],
};

const r = evaluateAll(fixture);
assert.equal(r.total, 100);
assert.deepEqual(r.plurality.tally, [35, 32, 33]);
assert.equal(r.plurality.winner, 0, 'plurality picks A');
assert.equal(r.irv.rounds[0].eliminated, 1, 'IRV drops B first');
assert.equal(r.irv.winner, 0, 'IRV picks A after B is dropped');
assert.equal(r.condorcet.winner, 1, 'B beats both rivals one-on-one');
assert.equal(r.borda.winner, 1, 'Borda picks B');
assert.equal(r.runoff.winner, 0, 'top-two runoff is A vs C, and A wins');

const truncated = { candidates: ['A', 'B', 'C'], ballots: [{ r: [0], n: 4 }, { r: [1, 0], n: 3 }, { r: [2], n: 2 }] };
const t = evaluateAll(truncated);
assert.equal(t.irv.rounds[0].eliminated, 2);
assert.equal(t.irv.rounds[1].exhausted, 2);

console.log('voting.js: all checks passed');