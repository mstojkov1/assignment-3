import argparse
import json
from collections import Counter
from datetime import date

CONTEST_ID = 69
MAX_RANK = 4

PARTY = {6: "Democratic", 14: "Republican"}

def load_candidates(path, contest_id):
    with open(path, encoding="utf-8") as f:
        rows = [c for c in json.load(f)["List"] if c["ContestId"] == contest_id]
    return rows

def session_version(session):
    mod = session.get("Modified")
    return mod if mod and mod.get("IsCurrent") else session["Original"]

def ranking_for(contest, id_to_index, stats):
    by_rank = {}
    for m in contest["Marks"]:
        if m.get("IsAmbiguous"):
            stats["ambiguous_marks_ignored"] += 1
            continue
        by_rank.setdefault(m["Rank"], set()).add(m["CandidateId"])
    ranking, skipped_in_row = [], 0
    for rank in range(1, MAX_RANK + 1):
        cands = by_rank.get(rank, set())
        if len(cands) > 1:
            stats["ballots_stopped_by_overvote"] += 1
            break
        if not cands:
            skipped_in_row += 1
            if skipped_in_row == 2:
                stats["ballots_stopped_by_double_skip"] += 1
                break
            continue
        skipped_in_row = 0
        idx = id_to_index[next(iter(cands))]
        if idx in ranking:
            stats["repeat_rankings_ignored"] += 1
            continue
        ranking.append(idx)
    return ranking

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--cvr", default="data/raw/CvrExport.json")
    ap.add_argument("--candidates", default="data/raw/CandidateManifest.json")
    ap.add_argument("--out", default="data/processed/ballots.json")
    args = ap.parse_args()

    cand_rows = load_candidates(args.candidates, CONTEST_ID)
    id_to_index = {c["Id"]: i for i, c in enumerate(cand_rows)}

    with open(args.cvr, encoding="utf-8") as f:
        cvr = json.load(f)

    stats = Counter()
    counts = Counter()
    party_votes = {i: Counter() for i in range(len(cand_rows))}
    for session in cvr["Sessions"]:
        stats["sessions"] += 1
        if "Modified" in session and session["Modified"].get("IsCurrent"):
            stats["sessions_using_adjudicated_version"] += 1
        version = session_version(session)
        contest = next(
            (c for card in version["Cards"] for c in card["Contests"] if c["Id"] == CONTEST_ID), None
        )
        if contest is None:
            stats["sessions_without_contest"] += 1
            continue
        for m in contest["Marks"]:
            if m.get("PartyId") in PARTY:
                party_votes[id_to_index[m["CandidateId"]]][PARTY[m["PartyId"]]] += 1
        ranking = ranking_for(contest, id_to_index, stats)
        if not ranking:
            stats["ballots_with_no_usable_ranking"] += 1
            continue
        counts[tuple(ranking)] += 1

    candidates = []
    for i, c in enumerate(cand_rows):
        party = party_votes[i].most_common(1)[0][0] if party_votes[i] else None
        candidates.append({"id": i, "name": c["Description"], "party": party, "manifestId": c["Id"]})

    ballots = [{"r": list(r), "n": n} for r, n in sorted(counts.items(), key=lambda kv: -kv[1])]
    stats["ballots_in_profile"] = sum(counts.values())
    stats["distinct_rankings"] = len(ballots)

    profile = {
        "contest": "2022 Special General Election, U.S. Representative (Alaska at-large)",
        "contestId": CONTEST_ID,
        "source": "https://www.elections.alaska.gov/election-results/e/?id=22sspg",
        "retrieved": date.today().isoformat(),
        "candidates": candidates,
        "ballots": ballots,
        "stats": dict(stats),
    }
    with open(args.out, "w", encoding="utf-8") as f:
        json.dump(profile, f, separators=(",", ":"))
    print(json.dumps(profile["stats"], indent=2))
    print(f"-> {args.out}")

if __name__ == "__main__":
    main()