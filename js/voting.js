// Voting rules over a ballot profile.
// A profile is { candidates, ballots: [{ r: [candidate indexes, best first], n: count }] }.
// Each distinct ranking is stored once with its count, so ~189k ballots fit in 64 rows.
function argmax(values, skip = []) {
  let best = -1;
  for (let i = 0; i < values.length; i++) {
    if (skip.includes(i)) continue;
    if (best < 0 || values[i] > values[best]) best = i;
  }
  return best;
}

export function totalBallots(profile) {
  return profile.ballots.reduce((s, b) => s + b.n, 0);
}

// Number of ballots that rank a candidate first
export function firstChoices(profile) {
  const t = new Array(profile.candidates.length).fill(0);
  for (const b of profile.ballots) if (b.r.length) t[b.r[0]] += b.n;
  return t;
}

// pw[i][j] is number of ballots that rank candidate "i" above candidate "j"
// a candidate who is ranked beats an unranked one. 
export function pairwise(profile) {
  const m = profile.candidates.length;
  const pw = Array.from({ length: m }, () => new Array(m).fill(0));
  for (const { r, n } of profile.ballots) {
    const pos = new Array(m).fill(Infinity);
    r.forEach((c, i) => { pos[c] = i; });
    for (let i = 0; i < m; i++) {
      for (let j = 0; j < m; j++) if (i !== j && pos[i] < pos[j]) pw[i][j] += n;
    }
  }
  return pw;
}

// Most first selection votes win, even if they dont have a majority.
export function plurality(profile) {
  const tally = firstChoices(profile);
  return { tally, winner: argmax(tally) };
}

// picks the most voted two candidates and they move to a head to head race
export function topTwoRunoff(profile) {
  const first = firstChoices(profile);
  const a = argmax(first);
  const b = argmax(first, [a]);
  const pw = pairwise(profile);
  return { finalists: [a, b], tally: [pw[a][b], pw[b][a]], winner: pw[a][b] >= pw[b][a] ? a : b };
}

// if someone has over half the counted ballots they win. 
// If they dont then drop the bottom candidate and repeat
export function instantRunoff(profile) {
  const m = profile.candidates.length;
  let alive = Array.from({ length: m }, (_, i) => i);
  const rounds = [];
  while (true) {
    const tally = new Array(m).fill(0);
    let exhausted = 0;
    for (const { r, n } of profile.ballots) {
      const top = r.find(c => alive.includes(c));
      if (top === undefined) exhausted += n; else tally[top] += n;
    }
    const active = tally.reduce((s, x) => s + x, 0);
    const leader = alive.reduce((best, c) => (tally[c] > tally[best] ? c : best), alive[0]);
    if (tally[leader] * 2 > active || alive.length === 1) {
      rounds.push({ tally, alive: alive.slice(), exhausted, eliminated: null });
      return { rounds, winner: leader };
    }
    const last = alive.reduce((worst, c) => (tally[c] < tally[worst] ? c : worst), alive[0]);
    rounds.push({ tally, alive: alive.slice(), exhausted, eliminated: last });
    alive = alive.filter(c => c !== last);
  }
}

// candidate earns (m - 1 - pos) points per ballot.
export function borda(profile) {
  const m = profile.candidates.length;
  const points = new Array(m).fill(0);
  for (const { r, n } of profile.ballots) r.forEach((c, i) => { points[c] += n * (m - 1 - i); });
  return { points, winner: argmax(points) };
}

// the candidate who defeats every other candidate head to head. 
export function condorcet(profile) {
  const m = profile.candidates.length;
  const pw = pairwise(profile);
  let winner = -1;
  for (let i = 0; i < m; i++) {
    let beatsAll = true;
    for (let j = 0; j < m; j++) if (j !== i && !(pw[i][j] > pw[j][i])) beatsAll = false;
    if (beatsAll) winner = i;
  }
  return { pairwise: pw, winner };
}

export function evaluateAll(profile) {
  return {
    total: totalBallots(profile),
    plurality: plurality(profile),
    runoff: topTwoRunoff(profile),
    irv: instantRunoff(profile),
    borda: borda(profile),
    condorcet: condorcet(profile),
  };
}