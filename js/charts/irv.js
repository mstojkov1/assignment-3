import { colorOf, shortName, fmt, pct, makeSvg, showTip, hideTip } from '../ui.js';

export function drawIrv(el, profile, results) {
  const { rounds, winner } = results.irv;
  const total = results.total;
  const cands = profile.candidates;

  const root = d3.select(el);
  root.selectAll('*').remove();
  const controls = root.append('div').attr('class', 'controls');
  const prev = controls.append('button').attr('type', 'button').text('◀ Previous');
  const label = controls.append('span').attr('class', 'round-label');
  const next = controls.append('button').attr('type', 'button').text('Next round ▶');

  const W = 720;
  const m = { top: 34, right: 220, bottom: 14, left: 110 };
  const rowHeight = 44;
  const order = d3.range(cands.length).sort((a, b) => rounds[0].tally[b] - rounds[0].tally[a]);
  const rows = [
    ...order.map(i => ({ key: String(cands[i].id), index: i, candidate: cands[i] })),
    { key: 'x', index: -1, candidate: null },
  ];
  const H = m.top + rows.length * rowHeight + m.bottom;
  const svg = makeSvg(el, W, H, 'Round by round instant-runoff count');
  const note = root.append('p').attr('class', 'note').attr('aria-live', 'polite');

  // Wide enough for the biggest bar in any round (what-if recounts can push a candidate past 55%).
  const biggest = d3.max(rounds, round => Math.max(d3.max(round.tally), round.exhausted));
  const x = d3.scaleLinear().domain([0, Math.max(total * 0.55, biggest)]).range([m.left, W - m.right]);
  const y = d3.scaleBand().domain(rows.map(r => r.key)).range([m.top, H - m.bottom]).padding(0.25);

  const line = svg.append('line').attr('class', 'ref').attr('y1', m.top - 6).attr('y2', H - m.bottom);
  const lineLabel = svg.append('text').attr('class', 'ref-label').attr('y', m.top - 12).attr('text-anchor', 'middle');

  const row = svg.selectAll('g.row').data(rows).join('g')
    .attr('class', 'row')
    .attr('transform', r => `translate(0,${y(r.key)})`);

  const bar = row.append('rect')
    .attr('x', x(0))
    .attr('height', y.bandwidth())
    .attr('rx', 3)
    .attr('fill', r => (r.candidate ? colorOf(r.candidate) : '#b8c0c9'));

  row.append('text')
    .attr('x', m.left - 8)
    .attr('y', y.bandwidth() / 2)
    .attr('dy', '0.35em')
    .attr('text-anchor', 'end')
    .text(r => (r.candidate ? shortName(r.candidate) : 'Exhausted'));

  const valueLabel = row.append('text')
    .attr('y', y.bandwidth() / 2)
    .attr('dy', '0.35em');

  row.on('mousemove', (event, r) => {
    const name = r.candidate ? r.candidate.name : 'Exhausted ballots';
    const extra = r.candidate ? '' : '<br>Every candidate they ranked has been eliminated.';
    showTip(event, `<strong>${name}</strong>${extra}`);
  }).on('mouseleave', hideTip);

  function valueOf(r, round) {
    return r.index >= 0 ? round.tally[r.index] : round.exhausted;
  }

// Compares two consecutive rounds to show where the now eliminated candidate's ballots were reallocated.
  function transferText(round, nextRound) {
    const gone = cands[round.eliminated];
    const gains = rows
      .map(r => ({ name: r.candidate ? shortName(r.candidate) : 'exhausted', delta: valueOf(r, nextRound) - valueOf(r, round) }))
      .filter(g => g.delta > 0)
      .sort((a, b) => b.delta - a.delta)
      .map(g => `${g.name} +${fmt(g.delta)}`);
    return `${shortName(gone)} is eliminated with ${fmt(round.tally[round.eliminated])} votes. Their ballots move on: ${gains.join(', ')}.`;
  }

  let current = 0;

  function update(animate = true) {
    const round = rounds[current];
    const last = current === rounds.length - 1;
    const active = total - round.exhausted;
    const t = animate ? d3.transition().duration(600) : d3.transition().duration(0);

    label.text(`Round ${current + 1} of ${rounds.length}`);
    prev.property('disabled', current === 0);
    next.property('disabled', last);

    bar.transition(t)
      .attr('width', r => Math.max(0, x(valueOf(r, round)) - x(0)))
      .attr('opacity', r => (r.index >= 0 && round.eliminated === r.index ? 0.45 : 1));

    valueLabel.transition(t)
      .attr('x', r => x(valueOf(r, round)) + 8);

    valueLabel.text(r => {
      const v = valueOf(r, round);
      if (r.index < 0) return v ? `${fmt(v)} ballots out` : '';
      if (!round.alive.includes(r.index)) return 'out';
      let s = `${fmt(v)} (${pct(v / active)})`;
      if (round.eliminated === r.index) s += ' · eliminated';
      if (last && r.index === winner) s += ' · wins';
      return s;
    }).attr('font-weight', r => (last && r.index === winner ? 700 : 400));

    line.transition(t).attr('x1', x(active / 2)).attr('x2', x(active / 2));
    lineLabel.transition(t).attr('x', x(active / 2));
    lineLabel.text('majority of counted ballots');

    if (!last) {
      note.text(transferText(round, rounds[current + 1]));
    } else {
      const share = round.tally[winner] / active;
      note.text(`${cands[winner].name} wins with ${pct(share)} of the ballots still counted. ${fmt(round.exhausted)} ballots (${pct(round.exhausted / total)}) ran out of ranked candidates along the way.`);
    }
  }

  prev.on('click', () => { current = Math.max(0, current - 1); update(); });
  next.on('click', () => { current = Math.min(rounds.length - 1, current + 1); update(); });
  update(false);
}