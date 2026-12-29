import { squadUsage } from "#lib/rules/squads.js";
import { fplService } from "#lib/server/fpl-service.js";
import type { PageServerLoad } from "./$types";

/** `?gw=12` shows one gameweek; anything else shows the season so far. */
export const load: PageServerLoad = async ({ url }) => {
  const { leagues, book } = await fplService.leagues();
  const played = Array.from({ length: 38 }, (_, index) => index + 1).filter(
    (gw) => book.status(gw) !== "scheduled"
  );

  const asked = Number(url.searchParams.get("gw"));
  const gw = played.includes(asked) ? asked : 0;
  const shown = gw ? [gw] : played;

  const teams = leagues.flatMap((league) => league.teams.map((team) => team.entryId));
  const weeks = await Promise.all(shown.map((week) => fplService.squadPoints(teams, week)));

  return {
    gw,
    lastGw: played.at(-1) ?? 0,
    live: shown.some((week) => book.status(week) === "live"),
    squads: teams
      .map((entryId) => ({
        entryId,
        ...squadUsage(weeks.map((week) => week.data[entryId] ?? { started: 0, benched: 0 }))
      }))
      .sort((a, b) => b.started - a.started)
  };
};
