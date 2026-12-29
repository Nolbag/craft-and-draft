import { error } from "@sveltejs/kit";
import { buildScoreBook } from "#lib/rules/scores.js";
import { squadWeek, type SquadPoints } from "#lib/rules/squads.js";
import { season } from "#lib/season.js";
import { divisions, type Division, type Pick, type PlayerPoints } from "#lib/types/fpl-types.js";
import * as api from "#lib/server/fpl-api.js";
import { live, permanent, type Result } from "#lib/server/cache.js";

const SECOND = 1000;
const MINUTE = 60 * SECOND;

/** What pages use to get data. Handles caching; pages never call FPL directly. */
async function orUnavailable<T>(result: Promise<T>): Promise<T> {
  try {
    return await result;
  } catch {
    error(503, "FPL isn't responding and there is no saved copy yet. Please try again shortly.");
  }
}

export const fplService = {
  game: () => orUnavailable(live("game", 30 * SECOND, api.fetchGame)),

  catalogue: () => orUnavailable(live("catalogue", 5 * MINUTE, api.fetchCatalogue)),

  league: (division: Division) =>
    orUnavailable(
      live(`league/${division}`, 30 * SECOND, () =>
        api.fetchLeague(division, season.leagueIds[division])
      )
    ),

  async leagues() {
    const results = await Promise.all(divisions.map((division) => fplService.league(division)));
    const leagues = results.map((result) => result.data);
    return {
      leagues,
      book: buildScoreBook(leagues),
      stale: results.some((result) => result.stale),
      fetchedAt: Math.min(...results.map((result) => result.fetchedAt))
    };
  },

  transactions: (division: Division) =>
    orUnavailable(
      live(`transactions/${division}`, MINUTE, () =>
        api.fetchTransactions(season.leagueIds[division])
      )
    ),

  trades: (division: Division) =>
    orUnavailable(
      live(`trades/${division}`, MINUTE, () => api.fetchTrades(season.leagueIds[division]))
    ),

  draft: (division: Division) =>
    orUnavailable(
      live(`draft/${division}`, 10 * MINUTE, () => api.fetchDraft(season.leagueIds[division]))
    ),

  owners: (division: Division) =>
    orUnavailable(
      live(`owners/${division}`, MINUTE, () => api.fetchOwners(season.leagueIds[division]))
    ),

  playerPoints: (gw: number) =>
    byGameweek<PlayerPoints>(`points/${gw}`, gw, () => api.fetchPlayerPoints(gw)),

  picks: (entryId: number, gw: number) =>
    byGameweek<Pick[]>(`picks/${entryId}/${gw}`, gw, () => api.fetchPicks(entryId, gw)),

  /** Every team's started and benched points, saved as one record per gameweek. */
  squadPoints: (entryIds: number[], gw: number) =>
    byGameweek<Record<number, SquadPoints>>(`squads/${gw}`, gw, async () => {
      const [points, picks] = await Promise.all([
        api.fetchPlayerPoints(gw),
        Promise.all(entryIds.map((entryId) => api.fetchPicks(entryId, gw)))
      ]);
      return Object.fromEntries(
        entryIds.map((entryId, index) => [entryId, squadWeek(picks[index], points)])
      );
    })
};

/** Once the next gameweek has begun, a gameweek's points and line-ups are saved for good. */
async function byGameweek<T>(key: string, gw: number, load: () => Promise<T>): Promise<Result<T>> {
  const { data: game } = await fplService.game();
  return orUnavailable(
    gw < game.currentGw ? permanent(`final/${key}`, load) : live(key, 30 * SECOND, load)
  );
}

export function toDivision(value: string): Division {
  const division = divisions.find((name) => name === value);
  if (!division) error(404, "There is no such league");
  return division;
}
