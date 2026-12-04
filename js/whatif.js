import { colorOf, shortName } from './ui.js';

export function drawWhatIf(el, candidates, withdrawn, onChange) {
  const root = d3.select(el);
  root.selectAll('*').remove();
  root.append('p').attr('class', 'whatif-title').text('What if a candidate had not been on the ballot? Tick a name and every chart below recounts the same ballots without them.');

  const remaining = candidates.length - withdrawn.size;
  const label = root.selectAll('label').data(candidates).join('label').attr('class', 'whatif-item');

  label.append('input')
    .attr('type', 'checkbox')
    .property('checked', c => withdrawn.has(c.id))
    .property('disabled', c => !withdrawn.has(c.id) && remaining <= 2)
    .on('change', (event, c) => {
      if (event.target.checked) withdrawn.add(c.id); else withdrawn.delete(c.id);
      onChange();
    });

  label.append('span').attr('class', 'dot').style('background', colorOf);
  label.append('span').text(c => `Remove ${shortName(c)}`);
}