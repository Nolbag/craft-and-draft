import type { League } from "#lib/types/fpl-types.js";
import type { ScoreBook } from "#lib/rules/scores.js";

const LAST_GW = 38;

/** Total points across both leagues, lowest first. */
export function blooperLeague(leagues: League[], book: ScoreBook) {
  return leagues
    .flatMap((league) => league.teams)
    .map((team) => ({ entryId: team.entryId, total: book.totalUpTo(team.entryId, LAST_GW) }))
    .sort((a, b) => a.total - b.total);
}

/** One award per finished gameweek to the top score across both leagues; ties share it. */
export function managerOfTheYear(leagues: League[], book: ScoreBook) {
  const rows = leagues
    .flatMap((league) => league.teams)
    .map((team) => ({ entryId: team.entryId, total: 0, gwsWon: [] as number[] }));

  for (let gw = 1; gw <= LAST_GW; gw++) {
    if (!book.isFinished(gw)) continue;
    const best = Math.max(...rows.map((row) => book.points(row.entryId, gw)));
    for (const row of rows) {
      const points = book.points(row.entryId, gw);
      row.total += points;
      if (best > 0 && points === best) row.gwsWon.push(gw);
    }
  }
  return rows.sort((a, b) => b.gwsWon.length - a.gwsWon.length || b.total - a.total);
}
