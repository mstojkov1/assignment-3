import { evaluateAll } from './voting.js';
import { withdraw } from './profile.js';
import { drawWhatIf } from './whatif.js';
import { drawFirstChoice } from './charts/firstChoice.js';
import { drawIrv } from './charts/irv.js';
import { drawHeadToHead } from './charts/headToHead.js';
import { drawRules } from './charts/rules.js';

const DATA_URL = 'data/processed/ballots.json';
const statusEl = document.getElementById('status');

async function load() {
  const res = await fetch(DATA_URL);
  if (!res.ok) throw new Error(`Could not load ${DATA_URL} (HTTP ${res.status}).`);
  return res.json();
}

function setStatus(message) {
  statusEl.textContent = message;
  statusEl.hidden = !message;
}

async function main() {
  try {
    const full = await load();
    const withdrawn = new Set();

    // Every chart is redrawn from the same newly filtered profile, which keeps the views linked:
    // changing the what-if checkboxes recounts all the ballots and updates all four vis.
    function render() {
      const profile = withdraw(full, withdrawn);
      const results = evaluateAll(profile);
      drawWhatIf(document.getElementById('whatif'), full.candidates, withdrawn, render);
      drawFirstChoice(document.getElementById('fig-overview'), profile, results);
      drawIrv(document.getElementById('fig-irv'), profile, results);
      drawHeadToHead(document.getElementById('fig-h2h'), profile, results);
      drawRules(document.getElementById('fig-rules'), profile, results);
    }

    setStatus('');
    render();
  } catch (err) {
    setStatus(`${err.message} Run scripts/prepare_data.py first, and serve this folder over http (see README).`);
  }
}

main();