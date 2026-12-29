import { playChampionsLeague } from "#lib/rules/champions-league.js";
import { playCup } from "#lib/rules/cup.js";
import { season } from "#lib/season.js";
import { fplService } from "#lib/server/fpl-service.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ parent }) => {
  const { currentGw, nextGw } = await parent();
  const [{ leagues, book }, catalogue] = await Promise.all([
    fplService.leagues(),
    fplService.catalogue()
  ]);
  const cup = playCup(season.cup, book);

  return {
    deadline: nextGw ? (catalogue.data.deadlines[nextGw] ?? null) : null,
    leagues: leagues.map(({ division, matches, standings }) => ({
      division,
      matches: matches.filter((match) => match.gw === currentGw),
      leader: standings[0]
    })),
    championsLeague: playChampionsLeague(season.championsLeague, book).table.slice(0, 3),
    nextCupRound: cup.rounds.find((round) => round.ties.some((tie) => tie.winner === null)) ?? null
  };
};
