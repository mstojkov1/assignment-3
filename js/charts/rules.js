import { colorOf, shortName, fmt } from '../ui.js';
import { barChart } from './bars.js';

const RULES = [
  {
    key: 'plurality',
    name: 'Plurality',
    blurb: 'Everyone counts only their first choice. Most votes wins, even without a majority.',
    unit: 'first-choice votes',
    values: (r, m) => r.plurality.tally,
    winner: r => r.plurality.winner,
  },
  {
    key: 'runoff',
    name: 'Top-two runoff',
    blurb: 'The two candidates with the most first choices face each other, and each ballot counts for whichever finalist it ranks higher.',
    unit: 'votes in the runoff',
    values: (r, m) => {
      const v = new Array(m).fill(0);
      r.runoff.finalists.forEach((c, k) => { v[c] = r.runoff.tally[k]; });
      return v;
    },
    winner: r => r.runoff.winner,
  },
  {
    key: 'irv',
    name: 'Instant runoff',
    blurb: 'Drop the last-place candidate, move those ballots to their next choice, and repeat until someone has a majority.',
    unit: 'votes in the final round',
    values: r => r.irv.rounds[r.irv.rounds.length - 1].tally,
    winner: r => r.irv.winner,
  },
  {
    key: 'borda',
    name: 'Borda count',
    blurb: 'Each ballot gives points by position: the top choice earns the most, the next one fewer, and unranked candidates earn none.',
    unit: 'points',
    values: r => r.borda.points,
    winner: r => r.borda.winner,
  },
  {
    key: 'condorcet',
    name: 'Condorcet',
    blurb: 'The winner is the candidate who would beat every other candidate in a one-on-one contest, if there is one.',
    unit: 'opponents beaten head to head',
    values: r => {
      const pw = r.condorcet.pairwise;
      return pw.map((row, i) => row.filter((v, j) => j !== i && v > pw[j][i]).length);
    },
    winner: r => r.condorcet.winner,
  },
];

let selected = 'irv';

export function drawRules(el, profile, results) {
  const cands = profile.candidates;
  const m = cands.length;
  const root = d3.select(el);
  root.selectAll('*').remove();

  const outcomes = RULES.map(rule => ({ rule, winner: rule.winner(results) }));
  const distinct = new Set(outcomes.map(o => o.winner)).size;

  const picker = root.append('div').attr('class', 'picker').attr('role', 'group').attr('aria-label', 'Voting rule');
  picker.selectAll('button').data(outcomes).join('button')
    .attr('type', 'button')
    .attr('class', 'rule-card')
    .attr('aria-pressed', o => String(o.rule.key === selected))
    .on('click', (event, o) => { selected = o.rule.key; drawRules(el, profile, results); })
    .html(o => {
      const w = o.winner >= 0 ? cands[o.winner] : null;
      const dot = w ? `<span class="dot" style="background:${colorOf(w)}"></span>` : '';
      return `<span class="rule-name">${o.rule.name}</span><span class="rule-winner">${dot}${w ? shortName(w) : 'No winner'}</span>`;
    });

  root.append('p')
    .attr('class', 'headline')
    .text(distinct === 1
      ? 'With these ballots, all five rules pick the same winner.'
      : `The same ballots produce ${distinct} different winners, depending on the rule.`);

  const current = outcomes.find(o => o.rule.key === selected);
  root.append('p').attr('class', 'note').text(current.rule.blurb);

  const fig = root.append('div').node();
  const values = current.rule.values(results, m);
  const winnerId = current.winner >= 0 ? cands[current.winner].id : -1;
  const rows = cands.map((candidate, i) => ({ candidate, value: values[i] }))
    .sort((a, b) => b.value - a.value);

  barChart(fig, {
    rows,
    max: Math.max(1, d3.max(values)) * 1.05,
    winner: winnerId,
    label: `${current.rule.name}: ${current.rule.unit} by candidate`,
    valueText: r => `${fmt(r.value)}${r.candidate.id === winnerId ? ' · wins' : ''}`,
    tipText: r => `<strong>${r.candidate.name}</strong><br>${fmt(r.value)} ${current.rule.unit}`,
  });
}