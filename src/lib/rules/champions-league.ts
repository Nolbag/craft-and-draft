import type { MatchStatus } from "#lib/types/fpl-types.js";
import type { ScoreBook } from "#lib/rules/scores.js";
import type { Season } from "#lib/season.js";
import { playTie, winnerOf, type Slot, type Tie } from "#lib/rules/knockout.js";

export interface GroupFixture {
  gw: number;
  matchday: number;
  home: number;
  away: number;
  homePoints: number;
  awayPoints: number;
  status: MatchStatus;
}

export interface GroupRow {
  entryId: number;
  rank: number;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  pointsFor: number;
  total: number;
  qualifying: boolean;
}

export interface ChampionsLeague {
  groupFinished: boolean;
  fixtures: GroupFixture[];
  table: GroupRow[];
  quarterFinals: Tie[];
  semiFinals: Tie[];
  final: Tie;
  winner: number | null;
}

type Config = Season["championsLeague"];

/** Circle-method round robin: every team meets every other team once. */
export function groupFixtures(config: Config, book: ScoreBook): GroupFixture[] {
  const order = [...config.entries];
  const size = order.length;
  const fixtures: GroupFixture[] = [];

  for (let matchday = 1; matchday < size; matchday++) {
    const gw = config.groupStartGw + matchday - 1;
    for (let i = 0; i < size / 2; i++) {
      const pair = [order[i], order[size - 1 - i]];
      const [home, away] = matchday % 2 === 0 ? pair : pair.reverse();
      fixtures.push({
        gw,
        matchday,
        home,
        away,
        homePoints: book.points(home, gw),
        awayPoints: book.points(away, gw),
        status: book.status(gw)
      });
    }
    order.splice(1, 0, order.pop()!);
  }
  return fixtures;
}

export function groupTable(config: Config, fixtures: GroupFixture[], book: ScoreBook): GroupRow[] {
  const lastGw = config.groupStartGw + config.entries.length - 2;
  const rows = new Map<number, GroupRow>(
    config.entries.map((entryId) => [
      entryId,
      {
        entryId,
        rank: 0,
        played: 0,
        won: 0,
        drawn: 0,
        lost: 0,
        pointsFor: 0,
        total: 0,
        qualifying: false
      }
    ])
  );

  const record = (entryId: number, scored: number, conceded: number) => {
    const row = rows.get(entryId)!;
    row.played += 1;
    row.pointsFor += scored;
    if (scored > conceded) row.won += 1;
    else if (scored < conceded) row.lost += 1;
    else row.drawn += 1;
    row.total = row.won * 3 + row.drawn;
  };

  for (const fixture of fixtures) {
    if (fixture.status === "scheduled") continue;
    record(fixture.home, fixture.homePoints, fixture.awayPoints);
    record(fixture.away, fixture.awayPoints, fixture.homePoints);
  }

  // Season points stop counting when the group ends, so seedings can't move during the knockouts.
  return [...rows.values()]
    .sort(
      (a, b) =>
        b.total - a.total ||
        b.pointsFor - a.pointsFor ||
        book.totalUpTo(b.entryId, lastGw) - book.totalUpTo(a.entryId, lastGw)
    )
    .map((row, index) => ({ ...row, rank: index + 1, qualifying: index < config.qualifiers }));
}

export function playChampionsLeague(config: Config, book: ScoreBook): ChampionsLeague {
  const fixtures = groupFixtures(config, book);
  const table = groupTable(config, fixtures, book);
  const groupFinished = fixtures.every((fixture) => fixture.status === "finished");

  const seed = (rank: number): Slot => ({
    entryId: groupFinished ? table[rank - 1].entryId : null,
    label: `Seed ${rank}`
  });

  const tie = (name: string, home: Slot, away: Slot, round: Config["final"]) =>
    playTie(
      {
        name,
        home,
        away,
        gws: round.gws,
        deciderGw: round.extraTimeGw,
        deciderKind: "extra time"
      },
      book
    );

  const quarterFinals = [
    tie("Quarter-final A", seed(1), seed(8), config.quarterFinals),
    tie("Quarter-final B", seed(4), seed(5), config.quarterFinals),
    tie("Quarter-final C", seed(3), seed(6), config.quarterFinals),
    tie("Quarter-final D", seed(2), seed(7), config.quarterFinals)
  ];
  const [a, b, c, d] = quarterFinals.map(winnerOf);

  // The better group finisher is always "home", as home wins the last tiebreak.
  const seeded = (one: Slot, two: Slot): [Slot, Slot] => {
    const rank = (slot: Slot) => table.find((row) => row.entryId === slot.entryId)?.rank ?? 0;
    return one.entryId && two.entryId && rank(two) < rank(one) ? [two, one] : [one, two];
  };

  const semiFinals = [
    tie("Semi-final X", ...seeded(a, c), config.semiFinals),
    tie("Semi-final Y", ...seeded(b, d), config.semiFinals)
  ];
  const [x, y] = semiFinals.map(winnerOf);
  const final = tie("Final", ...seeded(x, y), config.final);

  return {
    groupFinished,
    fixtures,
    table,
    quarterFinals,
    semiFinals,
    final,
    winner: final.winner
  };
}
