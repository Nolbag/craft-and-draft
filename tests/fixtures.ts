import { season } from "#lib/season.js";
import type { League, Match, MatchStatus } from "#lib/types/fpl-types.js";

type Points = (entryId: number, gw: number) => number;

const { entries } = season.championsLeague;

/** Two made-up eight-team leagues using the real entry IDs, played up to and including `done`. */
export function makeLeagues(done: number, points: Points, liveGw?: number): League[] {
  return (["premier", "championship"] as const).map((division, index) => {
    const ids = entries.slice(index * 8, index * 8 + 8);
    const matches: Match[] = [];
    for (let gw = 1; gw <= 38; gw++) {
      const status: MatchStatus = gw <= done ? "finished" : gw === liveGw ? "live" : "scheduled";
      const played = status !== "scheduled";
      for (let i = 0; i < 8; i += 2) {
        const [home, away] = [ids[i], ids[i + 1]];
        matches.push({
          gw,
          home,
          away,
          status,
          homePoints: played ? points(home, gw) : 0,
          awayPoints: played ? points(away, gw) : 0
        });
      }
    }
    return {
      division,
      name: division,
      teams: ids.map((entryId) => ({
        entryId,
        name: `Team ${entryId}`,
        manager: `Manager ${entryId}`,
        division
      })),
      matches,
      standings: []
    };
  });
}

/** Earlier in the list scores more, every week. */
export const byOrder: Points = (entryId) => 80 - entries.indexOf(entryId);
