import { playCup } from "#lib/rules/cup.js";
import { season } from "#lib/season.js";
import { fplService } from "#lib/server/fpl-service.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async () => {
  const { book } = await fplService.leagues();
  return playCup(season.cup, book);
};
