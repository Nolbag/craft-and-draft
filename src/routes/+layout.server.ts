import { fplService } from "#lib/server/fpl-service.js";
import type { LayoutServerLoad } from "./$types";

export const load: LayoutServerLoad = async () => {
  const [{ leagues, stale, fetchedAt }, game] = await Promise.all([
    fplService.leagues(),
    fplService.game()
  ]);
  const teams = leagues.flatMap((league) => league.teams);

  return {
    teams: Object.fromEntries(teams.map((team) => [team.entryId, team])),
    currentGw: Math.max(1, game.data.currentGw),
    nextGw: game.data.nextGw,
    stale: stale || game.stale,
    fetchedAt
  };
};
