import { fplService, toDivision } from "#lib/server/fpl-service.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params }) => {
  const division = toDivision(params.division);
  const [draft, catalogue] = await Promise.all([
    fplService.draft(division),
    fplService.catalogue()
  ]);
  return {
    division,
    picks: draft.data.map((pick) => {
      const player = catalogue.data.players[pick.player];
      return {
        ...pick,
        name: player?.name ?? `Player ${pick.player}`,
        position: player?.position ?? "-",
        club: player?.club ?? "-",
        points: player?.points ?? 0
      };
    })
  };
};
