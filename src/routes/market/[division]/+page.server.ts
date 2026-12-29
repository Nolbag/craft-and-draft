import { marketReport } from "#lib/rules/market.js";
import { fplService, toDivision } from "#lib/server/fpl-service.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params }) => {
  const division = toDivision(params.division);
  const [league, transactions, trades, catalogue] = await Promise.all([
    fplService.league(division),
    fplService.transactions(division),
    fplService.trades(division),
    fplService.catalogue()
  ]);

  const accepted = transactions.data.filter((transaction) => transaction.accepted);
  const gws = [...new Set(accepted.map((transaction) => transaction.gw))];
  const pointsByGw = Object.fromEntries(
    await Promise.all(gws.map(async (gw) => [gw, (await fplService.playerPoints(gw)).data]))
  );

  const report = marketReport(league.data.teams, transactions.data, trades.data, pointsByGw);
  const names = Object.fromEntries(
    report.players.map(({ player }) => {
      const found = catalogue.data.players[player];
      return [player, found ? `${found.name} (${found.club})` : `Player ${player}`];
    })
  );
  return { division, ...report, names };
};
