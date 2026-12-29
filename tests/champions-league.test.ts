import { describe, expect, it } from "vitest";
import { playChampionsLeague } from "#lib/rules/champions-league.js";
import { buildScoreBook } from "#lib/rules/scores.js";
import { season } from "#lib/season.js";
import { byOrder, makeLeagues } from "./fixtures.js";

const config = season.championsLeague;
const [first, second, , , , , , eighth] = config.entries;
const play = (done: number, points = byOrder, liveGw?: number) =>
  playChampionsLeague(config, buildScoreBook(makeLeagues(done, points, liveGw)));

describe("group phase", () => {
  it("has every team meet every other team exactly once, one match a gameweek", () => {
    const { fixtures } = play(0);
    const pairs = fixtures.map(({ home, away }) => [home, away].sort((a, b) => a - b).join("-"));
    expect(new Set(pairs).size).toBe(120);
    for (let gw = 4; gw <= 18; gw++) {
      const teams = fixtures.filter((f) => f.gw === gw).flatMap((f) => [f.home, f.away]);
      expect(new Set(teams).size).toBe(16);
    }
  });

  it("awards three points for a win and one for a draw", () => {
    expect(play(18).table[0]).toMatchObject({ entryId: first, played: 15, won: 15, total: 45 });
    expect(play(18, () => 50).table[0]).toMatchObject({ drawn: 15, total: 15 });
  });

  it("does not move seedings after the group has finished", () => {
    const late = (id: number, gw: number) => (gw <= 18 ? 50 : id === config.entries[15] ? 99 : 1);
    const order = (done: number) => play(done, late).table.map((row) => row.entryId);
    expect(order(38)).toEqual(order(18));
  });
});

describe("knockouts", () => {
  it("shows seeds, not teams, until the group has finished", () => {
    const tie = play(17).quarterFinals[0];
    expect(tie.home).toEqual({ entryId: null, label: "Seed 1" });
  });

  it("names nobody in the semi-finals before the quarter-finals are played", () => {
    const cl = play(18);
    expect(cl.quarterFinals[0]).toMatchObject({
      home: { entryId: first },
      away: { entryId: eighth },
      winner: null
    });
    expect(cl.semiFinals[0].home).toEqual({ entryId: null, label: "Winner of Quarter-final A" });
  });

  it("does not name a winner while the last leg is live", () => {
    expect(play(22, byOrder, 23).quarterFinals[0].winner).toBeNull();
    expect(play(23).quarterFinals[0].winner).toBe(first);
  });

  it("waits for extra time when a final is level", () => {
    const levelFinal = (id: number, gw: number) => {
      if (gw >= 34 && gw <= 37) return 50;
      if (gw === 38) return id === second ? 90 : 10;
      return byOrder(id, gw);
    };
    const before = play(37, levelFinal);
    expect(before.winner).toBeNull();
    expect(before.final.legs.at(-1)).toMatchObject({ gw: 38, kind: "extra time" });
    expect(play(38, levelFinal).winner).toBe(second);
  });

  it("uses season points if extra time is level too", () => {
    const { final, winner } = play(38, (id, gw) => (gw >= 34 ? 50 : byOrder(id, gw)));
    expect(final.onSeasonPoints).toBe(true);
    expect(winner).toBe(first);
  });
});
