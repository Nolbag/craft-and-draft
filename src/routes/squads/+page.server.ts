import { squadUsage } from "#lib/rules/squads.js";
import { fplService } from "#lib/server/fpl-service.js";
import type { PageServerLoad } from "./$types";

const WEEKS = 5;

export const load: PageServerLoad = async () => {
  const { leagues, book } = await fplService.leagues();
  const gws = Array.from({ length: 38 }, (_, index) => index + 1)
    .filter(book.isFinished)
    .slice(-WEEKS);

  const squads = await Promise.all(
    leagues
      .flatMap((league) => league.teams)
      .map(async ({ entryId }) => {
        const weeks = await Promise.all(
          gws.map(async (gw) => {
            const [picks, points] = await Promise.all([
              fplService.picks(entryId, gw),
              fplService.playerPoints(gw)
            ]);
            return { picks: picks.data, points: points.data };
          })
        );
        return { entryId, ...squadUsage(weeks) };
      })
  );

  return { gws, squads: squads.sort((a, b) => b.started - a.started) };
};
