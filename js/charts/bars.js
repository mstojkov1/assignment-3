import { colorOf, shortName, makeSvg, showTip, hideTip } from '../ui.js';

export function barChart(el, { rows, max, label, valueText, tipText, winner = -1, refLine = null, tickFormat = d3.format(','), tickValues = null }) {
  const W = 720;
  const m = { top: 30, right: 200, bottom: 30, left: 110 };
  const rowHeight = 44;
  const H = m.top + rows.length * rowHeight + m.bottom;
  const svg = makeSvg(el, W, H, label);

  const x = d3.scaleLinear().domain([0, max]).range([m.left, W - m.right]);
  const y = d3.scaleBand()
    .domain(rows.map(r => r.candidate.id))
    .range([m.top, H - m.bottom])
    .padding(0.25);

  svg.append('g')
    .attr('class', 'axis')
    .attr('transform', `translate(0,${H - m.bottom})`)
    .call(d3.axisBottom(x).ticks(5).tickValues(tickValues).tickFormat(tickFormat));

  if (refLine) {
    svg.append('line')
      .attr('class', 'ref')
      .attr('x1', x(refLine.value)).attr('x2', x(refLine.value))
      .attr('y1', m.top - 6).attr('y2', H - m.bottom);
    svg.append('text')
      .attr('class', 'ref-label')
      .attr('x', x(refLine.value)).attr('y', m.top - 12)
      .attr('text-anchor', 'middle')
      .text(refLine.label);
  }

  const row = svg.selectAll('g.row').data(rows).join('g')
    .attr('class', 'row')
    .attr('transform', r => `translate(0,${y(r.candidate.id)})`)
    .on('mousemove', (event, r) => showTip(event, tipText(r)))
    .on('mouseleave', hideTip);

  row.append('rect')
    .attr('x', x(0))
    .attr('width', r => Math.max(0, x(r.value) - x(0)))
    .attr('height', y.bandwidth())
    .attr('rx', 3)
    .attr('fill', r => colorOf(r.candidate))
    .attr('stroke', r => (r.candidate.id === winner ? '#15202b' : 'none'))
    .attr('stroke-width', 2.5);

  row.append('text')
    .attr('x', m.left - 8)
    .attr('y', y.bandwidth() / 2)
    .attr('dy', '0.35em')
    .attr('text-anchor', 'end')
    .attr('font-weight', r => (r.candidate.id === winner ? 700 : 400))
    .text(r => shortName(r.candidate));

  row.append('text')
    .attr('x', r => x(r.value) + 8)
    .attr('y', y.bandwidth() / 2)
    .attr('dy', '0.35em')
    .attr('font-weight', r => (r.candidate.id === winner ? 700 : 400))
    .text(valueText);
}