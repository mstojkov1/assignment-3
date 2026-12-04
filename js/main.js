import { evaluateAll } from './voting.js';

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
    const profile = await load();
    const results = evaluateAll(profile);
    setStatus('');

    console.log(profile.contest, results);
  } catch (err) {
    setStatus(`${err.message} Run scripts/prepare_data.py first, and serve this folder over http (see README).`);
  }
}

main();