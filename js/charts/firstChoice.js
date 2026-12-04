import { fmt, pct, shortName } from '../ui.js';
import { barChart } from './bars.js';

export function drawFirstChoice(el, profile, results) {
  const total = results.total;
  const rows = profile.candidates
    .map((candidate, i) => ({ candidate, value: results.plurality.tally[i] }))
    .sort((a, b) => b.value - a.value);

  const leader = rows[0];
  const winner = results.plurality.winner >= 0 ? profile.candidates[results.plurality.winner].id : -1;

  barChart(el, {
    rows,
    max: total * 0.6,
    winner,
    label: `Bar chart of first-choice votes. ${shortName(leader.candidate)} leads with ${pct(leader.value / total)}.`,
    tickValues: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6].map(p => p * total),
    tickFormat: d => d3.format('.0%')(d / total),
    refLine: { value: total / 2, label: '50% of ballots' },
    valueText: r => `${fmt(r.value)} (${pct(r.value / total)})`,
    tipText: r => `<strong>${r.candidate.name}</strong><br>${r.candidate.party || 'No party'}<br>${fmt(r.value)} first-choice votes`,
  });
}