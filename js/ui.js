export const COLORS = ['#d95f02', '#7570b3', '#1b9e77', '#8c8c8c'];
export const fmt = d3.format(',');
export const pct = d3.format('.1%');

export const colorOf = candidate => COLORS[candidate.id];
export const shortName = candidate => candidate.name.split(',')[0];

const tip = d3.select('body').append('div').attr('class', 'tip').attr('role', 'tooltip');

export function showTip(event, html) {
  tip.html(html)
    .style('opacity', 1)
    .style('left', `${event.pageX + 14}px`)
    .style('top', `${event.pageY + 14}px`);
}

export function hideTip() {
  tip.style('opacity', 0);
}

export function makeSvg(el, width, height, label) {
  const root = d3.select(el);
  root.selectAll('svg').remove();
  return root.append('svg')
    .attr('viewBox', `0 0 ${width} ${height}`)
    .attr('role', 'img')
    .attr('aria-label', label);
}