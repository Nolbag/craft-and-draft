import type { League, MatchStatus } from "#lib/types/fpl-types.js";

/** Every team's score in every gameweek, plus how far each gameweek has got. */
export interface ScoreBook {
  status(gw: number): MatchStatus;
  points(entryId: number, gw: number): number;
  /** Points scored from GW1 up to and including `gw`. */
  totalUpTo(entryId: number, gw: number): number;
  isFinished(gw: number): boolean;
}

export function buildScoreBook(leagues: League[]): ScoreBook {
  const scores = new Map<string, number>();
  const statuses = new Map<number, Set<MatchStatus>>();

  for (const match of leagues.flatMap((league) => league.matches)) {
    const seen = statuses.get(match.gw) ?? new Set<MatchStatus>();
    statuses.set(match.gw, seen.add(match.status));

    if (match.status === "scheduled") continue;
    scores.set(`${match.home}:${match.gw}`, match.homePoints);
    scores.set(`${match.away}:${match.gw}`, match.awayPoints);
  }

  // A gameweek is only finished once it is finished in both leagues.
  const status = (gw: number): MatchStatus => {
    const seen = statuses.get(gw);
    if (!seen || (seen.size === 1 && seen.has("scheduled"))) return "scheduled";
    return seen.size === 1 && seen.has("finished") ? "finished" : "live";
  };

  const points = (entryId: number, gw: number) => scores.get(`${entryId}:${gw}`) ?? 0;

  return {
    status,
    points,
    isFinished: (gw) => status(gw) === "finished",
    totalUpTo(entryId, gw) {
      let total = 0;
      for (let week = 1; week <= gw; week++) total += points(entryId, week);
      return total;
    }
  };
}
