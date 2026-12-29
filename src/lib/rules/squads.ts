import type { Pick, PlayerPoints } from "#lib/types/fpl-types.js";

export interface SquadPoints {
  started: number;
  benched: number;
}

/** Points scored in one gameweek by the starting eleven and by the bench. */
export function squadWeek(picks: Pick[], points: PlayerPoints): SquadPoints {
  const week = { started: 0, benched: 0 };
  for (const pick of picks) {
    week[pick.starting ? "started" : "benched"] += points[pick.player] ?? 0;
  }
  return week;
}

/** Adds up any number of gameweeks. */
export function squadUsage(weeks: SquadPoints[]) {
  const started = weeks.reduce((sum, week) => sum + week.started, 0);
  const benched = weeks.reduce((sum, week) => sum + week.benched, 0);
  const total = started + benched;
  return { started, benched, efficiency: total > 0 ? (started / total) * 100 : null };
}
