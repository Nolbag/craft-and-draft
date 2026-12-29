export interface PredictionRow {
  rank: number;
  player: string;
  score: number;
}

/**
 * The season predictions table, from the sheet's "Player" and "Current Score" columns. Highest
 * score first; level players share a position.
 */
export function predictionTable(rows: string[][]): PredictionRow[] {
  const header = rows.findIndex((row) => row.includes("Player") && row.includes("Current Score"));
  if (header < 0) throw new Error("The predictions sheet has no Player and Current Score columns");
  const playerColumn = rows[header].indexOf("Player");
  const scoreColumn = rows[header].indexOf("Current Score");

  const players = rows
    .slice(header + 1)
    .filter((row) => row[playerColumn])
    .map((row) => ({ player: row[playerColumn], score: Number(row[scoreColumn]) || 0 }))
    .sort((a, b) => b.score - a.score);

  return players.map((row) => ({
    rank: players.findIndex((other) => other.score === row.score) + 1,
    ...row
  }));
}
