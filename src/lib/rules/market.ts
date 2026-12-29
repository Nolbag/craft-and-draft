import type { PlayerPoints, Team, Trade, Transaction } from "#lib/types/fpl-types.js";

/**
 * Compares the player brought in with the player dropped, using the points each scored in the
 * gameweek of the move.
 */
export function marketReport(
  teams: Team[],
  transactions: Transaction[],
  trades: Trade[],
  pointsByGw: Record<number, PlayerPoints>
) {
  const managers = new Map(
    teams.map(({ entryId }) => [
      entryId,
      {
        entryId,
        waiversWon: 0,
        waiversTried: 0,
        freeAgents: 0,
        pointsIn: 0,
        pointsOut: 0,
        trades: 0
      }
    ])
  );
  const players = new Map<number, { player: number; in: number; out: number }>();
  const count = (player: number, side: "in" | "out") => {
    const row = players.get(player) ?? { player, in: 0, out: 0 };
    row[side] += 1;
    players.set(player, row);
  };

  const moves = [];
  for (const transaction of transactions) {
    const manager = managers.get(transaction.entryId);
    if (!manager) continue;
    if (transaction.kind === "waiver") manager.waiversTried += 1;
    if (!transaction.accepted) continue;

    if (transaction.kind === "waiver") manager.waiversWon += 1;
    else manager.freeAgents += 1;

    const points = pointsByGw[transaction.gw] ?? {};
    const pointsIn = points[transaction.playerIn] ?? 0;
    const pointsOut = points[transaction.playerOut] ?? 0;
    manager.pointsIn += pointsIn;
    manager.pointsOut += pointsOut;
    count(transaction.playerIn, "in");
    count(transaction.playerOut, "out");
    moves.push({ ...transaction, pointsIn, pointsOut, net: pointsIn - pointsOut });
  }

  for (const trade of trades) {
    if (!trade.completed) continue;
    for (const entryId of [trade.offeredBy, trade.receivedBy]) {
      const manager = managers.get(entryId);
      if (manager) manager.trades += 1;
    }
  }

  return {
    managers: [...managers.values()]
      .map((row) => ({ ...row, net: row.pointsIn - row.pointsOut }))
      .sort((a, b) => b.net - a.net),
    players: [...players.values()].sort((a, b) => b.in + b.out - (a.in + a.out) || b.in - a.in),
    moves: moves.sort((a, b) => b.gw - a.gw || b.id - a.id)
  };
}
