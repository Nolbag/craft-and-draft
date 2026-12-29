import type { Pick, PlayerPoints } from "#lib/types/fpl-types.js";

export interface SquadWeek {
  picks: Pick[];
  points: PlayerPoints;
}

/** Points actually scored by the starting eleven and by the bench. */
export function squadUsage(weeks: SquadWeek[]) {
  let started = 0;
  let benched = 0;
  for (const { picks, points } of weeks) {
    for (const pick of picks) {
      if (pick.starting) started += points[pick.player] ?? 0;
      else benched += points[pick.player] ?? 0;
    }
  }
  const total = started + benched;
  return { started, benched, efficiency: total > 0 ? (started / total) * 100 : null };
}
