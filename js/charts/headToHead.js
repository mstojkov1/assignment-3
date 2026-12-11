// Scene 3: matrix of head-to-head matchups. Green cells are matchups the row candidate wins.
import { colorOf, shortName, fmt, pct, makeSvg, showTip, hideTip } from '../ui.js';

export function drawHeadToHead(el, profile, results) {
    const cands = profile.candidates;
    const pw = results.condorcet.pairwise;
    const winner = results.condorcet.winner;
    const n = cands.length;

    const cw = 110;
    const ch = 64;
    const left = 130;
    const top = 64;
    const W = 720;
    const H = top + n * ch + 20;
    const svg = makeSvg(el, W, H, 'Matrix of head-to-head matchups between candidates');

  // Share of voters preferring cand i to cand j. Ballots that rank neither candidate are left out.
    const share = (i, j) => pw[i][j] / (pw[i][j] + pw[j][i]);
    const color = d3.scaleDiverging(t => d3.interpolatePRGn(t)).domain([0.3, 0.5, 0.7]).clamp(true);

    svg.selectAll('text.col').data(cands).join('text')
        .attr('class', 'col')
        .attr('x', (d, j) => left + j * cw + cw / 2)
        .attr('y', top - 12)
        .attr('text-anchor', 'middle')
        .text(d => `vs ${shortName(d)}`);

    svg.selectAll('text.rowname').data(cands).join('text')
        .attr('class', 'rowname')
        .attr('x', left - 10)
        .attr('y', (d, i) => top + i * ch + ch / 2)
        .attr('dy', '0.35em')
        .attr('text-anchor', 'end')
        .attr('font-weight', (d, i) => (i === winner ? 700 : 400))
        .text(shortName);

    svg.selectAll('rect.swatch').data(cands).join('rect')
        .attr('x', left - 4)
        .attr('y', (d, i) => top + i * ch + 6)
        .attr('width', 4)
        .attr('height', ch - 12)
        .attr('fill', colorOf);

    const cells = d3.cross(d3.range(n), d3.range(n)).filter(([i, j]) => i !== j);

    const cell = svg.selectAll('g.cell').data(cells).join('g')
        .attr('class', 'cell')
        .attr('transform', ([i, j]) => `translate(${left + j * cw},${top + i * ch})`)
        .on('mousemove', (event, [i, j]) => {
        showTip(event,
            `<strong>${cands[i].name}</strong> ranked above <strong>${cands[j].name}</strong> on ${fmt(pw[i][j])} ballots.<br>` +
            `The reverse: ${fmt(pw[j][i])} ballots.<br>Ballots ranking neither are not counted here.`);
        })
        .on('mouseleave', hideTip);

    cell.append('rect')
        .attr('x', 2).attr('y', 2)
        .attr('width', cw - 4).attr('height', ch - 4)
        .attr('rx', 4)
        .attr('fill', ([i, j]) => color(share(i, j)));

    cell.append('text')
        .attr('class', 'cell-text')
        .attr('x', cw / 2)
        .attr('y', ch / 2)
        .attr('dy', '0.35em')
        .attr('text-anchor', 'middle')
        .style('fill', ([i, j]) => (d3.lab(color(share(i, j))).l < 55 ? '#ffffff' : '#15202b'))
        .text(([i, j]) => pct(share(i, j)));

    svg.selectAll('rect.diag').data(d3.range(n)).join('rect')
        .attr('x', i => left + i * cw + 2)
        .attr('y', i => top + i * ch + 2)
        .attr('width', cw - 4)
        .attr('height', ch - 4)
        .attr('rx', 4)
        .attr('fill', '#e6ebf0');

    if (winner >= 0) {
        svg.append('rect')
        .attr('class', 'winner-box')
        .attr('x', left - 2).attr('y', top + winner * ch)
        .attr('width', n * cw + 4).attr('height', ch)
        .attr('rx', 6);
    }

    svg.append('text')
        .attr('class', 'note-svg')
        .attr('x', left)
        .attr('y', H - 4)
        .text(winner >= 0
        ? `${cands[winner].name} is the Condorcet winner: preferred over every opponent.`
        : 'No candidate beats every opponent head to head.');
    }