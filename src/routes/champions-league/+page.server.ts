import { playChampionsLeague } from "#lib/rules/champions-league.js";
import { season } from "#lib/season.js";
import { fplService } from "#lib/server/fpl-service.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ url, parent }) => {
  const { currentGw } = await parent();
  const { book } = await fplService.leagues();
  const { groupStartGw, entries } = season.championsLeague;
  const groupEndGw = groupStartGw + entries.length - 2;

  const asked = Number(url.searchParams.get("gw")) || currentGw;
  const gw = Math.min(groupEndGw, Math.max(groupStartGw, Math.trunc(asked)));
  const { fixtures, ...competition } = playChampionsLeague(season.championsLeague, book);

  return {
    ...competition,
    gw,
    groupStartGw,
    groupEndGw,
    fixtures: fixtures.filter((fixture) => fixture.gw === gw)
  };
};
