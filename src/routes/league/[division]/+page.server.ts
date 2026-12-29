import { fplService, toDivision } from "#lib/server/fpl-service.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params }) => {
  const division = toDivision(params.division);
  const { data } = await fplService.league(division);
  return { division, name: data.name, standings: data.standings };
};
