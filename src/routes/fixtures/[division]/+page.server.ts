import { fplService, toDivision } from "#lib/server/fpl-service.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params, url, parent }) => {
  const division = toDivision(params.division);
  const { currentGw } = await parent();
  const asked = Number(url.searchParams.get("gw"));
  const gw = Number.isInteger(asked) && asked >= 1 && asked <= 38 ? asked : currentGw;
  const { data } = await fplService.league(division);

  return { division, gw, matches: data.matches.filter((match) => match.gw === gw) };
};
