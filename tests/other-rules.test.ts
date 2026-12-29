import { describe, expect, it } from "vitest";
import { blooperLeague, managerOfTheYear } from "#lib/rules/awards.js";
import { marketReport } from "#lib/rules/market.js";
import { buildScoreBook } from "#lib/rules/scores.js";
import { squadUsage, squadWeek } from "#lib/rules/squads.js";
import { season } from "#lib/season.js";
import { byOrder, makeLeagues } from "./fixtures.js";

const { entries } = season.championsLeague;

describe("awards", () => {
  const leagues = makeLeagues(3, byOrder, 4);
  const book = buildScoreBook(leagues);

  it("ranks the Blooper League lowest first, including live points", () => {
    expect(blooperLeague(leagues, book)[0]).toEqual({ entryId: entries[15], total: 65 * 4 });
  });

  it("only gives manager awards for finished gameweeks", () => {
    expect(managerOfTheYear(leagues, book)[0]).toMatchObject({
      entryId: entries[0],
      gwsWon: [1, 2, 3]
    });
  });

  it("shares an award when the top score is tied", () => {
    const tied = makeLeagues(1, () => 50);
    const rows = managerOfTheYear(tied, buildScoreBook(tied));
    expect(rows.every((row) => row.gwsWon.length === 1)).toBe(true);
  });
});

describe("market", () => {
  it("counts only accepted moves and compares the two players", () => {
    const [team] = makeLeagues(0, byOrder)[0].teams;
    const base = { entryId: team.entryId, gw: 2, playerIn: 10, playerOut: 11 };
    const report = marketReport(
      [team],
      [
        { ...base, id: 1, kind: "waiver", accepted: true },
        { ...base, id: 2, kind: "waiver", accepted: false },
        { ...base, id: 3, kind: "free agent", accepted: true }
      ],
      [],
      { 2: { 10: 9, 11: 2 } }
    );
    expect(report.managers[0]).toMatchObject({
      waiversTried: 2,
      waiversWon: 1,
      freeAgents: 1,
      net: 14
    });
    expect(report.players[0]).toEqual({ player: 10, in: 2, out: 0 });
    expect(report.moves.map((move) => move.id)).toEqual([3, 1]);
  });
});

describe("squad usage", () => {
  it("uses the points scored that gameweek", () => {
    const picks = [
      { player: 1, starting: true },
      { player: 2, starting: false }
    ];
    expect(squadWeek(picks, { 1: 9, 2: 1 })).toEqual({ started: 9, benched: 1 });
  });

  it("adds up the gameweeks", () => {
    const weeks = [
      { started: 9, benched: 1 },
      { started: 6, benched: 4 }
    ];
    expect(squadUsage(weeks)).toEqual({ started: 15, benched: 5, efficiency: 75 });
    expect(squadUsage([]).efficiency).toBeNull();
  });
});
