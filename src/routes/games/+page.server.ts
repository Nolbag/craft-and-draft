import { predictionTable } from "#lib/rules/predictions.js";
import { season } from "#lib/season.js";
import { readSheet } from "#lib/server/sheets.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async () => {
  const { sheet, leaderboardGid, questionsGid } = season.predictions;
  const [leaderboard, questions] = await Promise.all([
    readSheet(sheet, leaderboardGid),
    readSheet(sheet, questionsGid)
  ]);
  return {
    leaderboard: leaderboard && predictionTable(leaderboard),
    questions: questions?.map((row) => row.map((cell) => (cell === "Q. No." ? "#" : cell))) ?? null
  };
};
