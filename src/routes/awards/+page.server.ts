import { blooperLeague, managerOfTheYear } from "#lib/rules/awards.js";
import { fplService } from "#lib/server/fpl-service.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async () => {
  const { leagues, book } = await fplService.leagues();
  return { blooper: blooperLeague(leagues, book), managers: managerOfTheYear(leagues, book) };
};
