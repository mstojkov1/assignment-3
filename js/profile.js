export function withdraw(profile, ids) {
  if (!ids.size) return profile;
  const keep = profile.candidates.filter(c => !ids.has(c.id));
  const newIndex = new Map(profile.candidates.map((c, i) => [i, keep.indexOf(c)]));
  const ballots = [];
  for (const { r, n } of profile.ballots) {
    const kept = r.map(i => newIndex.get(i)).filter(i => i >= 0);
    if (kept.length) ballots.push({ r: kept, n });
  }
  return { ...profile, candidates: keep, ballots };
}