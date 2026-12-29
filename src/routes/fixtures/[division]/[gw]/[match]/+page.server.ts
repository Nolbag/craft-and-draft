import { error } from "@sveltejs/kit";
import { fplService, toDivision } from "#lib/server/fpl-service.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params, parent }) => {
  const division = toDivision(params.division);
  const gw = Number(params.gw);
  const { currentGw } = await parent();
  const { data } = await fplService.league(division);
  const match = data.matches.filter((item) => item.gw === gw)[Number(params.match) - 1];
  if (!match) error(404, "There is no such match");

  // FPL only publishes line-ups once the gameweek's deadline has passed.
  if (gw > currentGw) return { division, match, lineups: null };

  const [catalogue, points, ...picks] = await Promise.all([
    fplService.catalogue(),
    fplService.playerPoints(gw),
    fplService.picks(match.home, gw),
    fplService.picks(match.away, gw)
  ]);

  const lineups = [match.home, match.away].map((entryId, index) => ({
    entryId,
    players: picks[index].data.map(({ player, starting }) => {
      const { name, position, club } = catalogue.data.players[player] ?? {
        name: `Player ${player}`,
        position: "-",
        club: "-"
      };
      return { id: player, name, position, club, starting, points: points.data[player] ?? 0 };
    })
  }));

  return { division, match, lineups };
};
