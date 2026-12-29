import { describe, expect, it } from "vitest";
import { playCup } from "#lib/rules/cup.js";
import { buildScoreBook } from "#lib/rules/scores.js";
import { season } from "#lib/season.js";
import { byOrder, makeLeagues } from "./fixtures.js";

const { draw } = season.cup;
const play = (done: number, points = byOrder, liveGw?: number) =>
  playCup(season.cup, buildScoreBook(makeLeagues(done, points, liveGw)));

describe("season file", () => {
  it("draws the same 16 teams that play in the Champions League", () => {
    expect([...draw].sort()).toEqual([...season.championsLeague.entries].sort());
    expect(new Set(draw).size).toBe(16);
  });
});

describe("cup", () => {
  it("keeps the saved draw", () => {
    const [match] = play(0).rounds[0].ties;
    expect([match.home.entryId, match.away.entryId]).toEqual([draw[0], draw[1]]);
  });

  it("puts the winner through once the gameweek has finished", () => {
    expect(play(19, byOrder, 20).rounds[1].ties[0].home.entryId).toBeNull();
    expect(play(20).rounds[1].ties[0].home.entryId).toBe(draw[0]);
  });

  it("holds the place open while a replay is pending or live", () => {
    const drawn = (id: number, gw: number) => (gw === 20 ? 50 : byOrder(id, gw));
    for (const round of [play(20, drawn), play(20, drawn, 21)]) {
      expect(round.rounds[0].ties[0].legs).toHaveLength(2);
      expect(round.rounds[1].ties[0].home).toEqual({
        entryId: null,
        label: "Winner of Round 1 match 1"
      });
    }
    expect(play(21, drawn).rounds[1].ties[0].home.entryId).toBe(draw[0]);
  });

  it("settles a drawn replay on season points, not draw order", () => {
    // draw[1] is listed second, but has scored more over the season.
    const points = (id: number, gw: number) => (gw >= 20 ? 50 : id === draw[1] ? 60 : 40);
    const tie = play(21, points).rounds[0].ties[0];
    expect(tie).toMatchObject({ winner: draw[1], onSeasonPoints: true });
  });

  it("finds an overall winner", () => {
    expect(play(30).winner).toBeNull();
    expect(play(31).winner).toBe(draw[0]);
  });
});
