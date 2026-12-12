import { fmt, pct, shortName } from '../ui.js';
import { barChart } from './bars.js';

export function drawFirstChoice(el, profile, results) {
  const total = results.total;
  const rows = profile.candidates
    .map((candidate, i) => ({ candidate, value: results.plurality.tally[i] }))
    .sort((a, b) => b.value - a.value);

  const leader = rows[0];
  const winner = results.plurality.winner >= 0 ? profile.candidates[results.plurality.winner].id : -1;

  // Axis runs to at least 60%, or further (in 10% steps) when a what-if leaves a candidate above that.
  const top = Math.max(0.6, Math.ceil((leader.value / total) * 10) / 10);

  barChart(el, {
    rows,
    max: total * top,
    winner,
    label: `Bar chart of first-choice votes. ${shortName(leader.candidate)} leads with ${pct(leader.value / total)}.`,
    tickValues: d3.range(0, top + 0.001, 0.1).map(p => p * total),
    tickFormat: d => d3.format('.0%')(d / total),
    refLine: { value: total / 2, label: '50% of ballots' },
    valueText: r => `${fmt(r.value)} (${pct(r.value / total)})`,
    tipText: r => `<strong>${r.candidate.name}</strong><br>${r.candidate.party || 'No party'}<br>${fmt(r.value)} first-choice votes`,
  });
}