import { fplService } from "#lib/server/fpl-service.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async () => {
  const [catalogue, premier, championship] = await Promise.all([
    fplService.catalogue(),
    fplService.owners("premier"),
    fplService.owners("championship")
  ]);
  return {
    players: Object.values(catalogue.data.players)
      .map((player) => ({
        ...player,
        premier: premier.data[player.id] ?? null,
        championship: championship.data[player.id] ?? null
      }))
      .sort((a, b) => b.points - a.points)
  };
};
