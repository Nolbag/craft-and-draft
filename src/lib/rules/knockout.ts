import type { MatchStatus } from "#lib/types/fpl-types.js";
import type { ScoreBook } from "#lib/rules/scores.js";

/** A place in a tie: a known team, or a description of who will fill it. */
export interface Slot {
  entryId: number | null;
  label: string;
}

export interface Leg {
  gw: number;
  kind: "leg" | "extra time" | "replay";
  status: MatchStatus;
  homePoints: number;
  awayPoints: number;
}

export interface Tie {
  name: string;
  home: Slot;
  away: Slot;
  legs: Leg[];
  homeWins: number;
  awayWins: number;
  winner: number | null;
  /** True when the tie was still level and season points settled it. */
  onSeasonPoints: boolean;
}

interface TieRules {
  name: string;
  home: Slot;
  away: Slot;
  gws: number[];
  deciderGw: number;
  deciderKind: "extra time" | "replay";
}

/**
 * Plays out a tie. Each gameweek won counts as one win; if the wins are level after every
 * scheduled gameweek, one decider gameweek is added. No winner is named until the gameweeks
 * that settle the tie have finished.
 *
 * Still level after the decider: most points scored in the season so far goes through, then the
 * home side (the higher seed in the Champions League, the first name drawn in the cup).
 */
export function playTie(rules: TieRules, book: ScoreBook): Tie {
  const { name, home, away, gws, deciderGw, deciderKind } = rules;
  const tie: Tie = {
    name,
    home,
    away,
    legs: [],
    homeWins: 0,
    awayWins: 0,
    winner: null,
    onSeasonPoints: false
  };
  const known = home.entryId !== null && away.entryId !== null;

  const addLeg = (gw: number, kind: Leg["kind"]) => {
    const status = known ? book.status(gw) : "scheduled";
    const homePoints = known ? book.points(home.entryId!, gw) : 0;
    const awayPoints = known ? book.points(away.entryId!, gw) : 0;
    tie.legs.push({ gw, kind, status, homePoints, awayPoints });

    if (status === "scheduled") return;
    if (homePoints > awayPoints) tie.homeWins += 1;
    if (awayPoints > homePoints) tie.awayWins += 1;
  };

  for (const gw of gws) addLeg(gw, "leg");
  if (!known || !gws.every(book.isFinished)) return tie;

  if (tie.homeWins === tie.awayWins) {
    addLeg(deciderGw, deciderKind);
    if (!book.isFinished(deciderGw)) return tie;
  }

  if (tie.homeWins !== tie.awayWins) {
    tie.winner = tie.homeWins > tie.awayWins ? home.entryId : away.entryId;
  } else {
    tie.onSeasonPoints = true;
    const homeTotal = book.totalUpTo(home.entryId!, deciderGw);
    const awayTotal = book.totalUpTo(away.entryId!, deciderGw);
    tie.winner = homeTotal >= awayTotal ? home.entryId : away.entryId;
  }
  return tie;
}

export const winnerOf = (tie: Tie): Slot => ({
  entryId: tie.winner,
  label: `Winner of ${tie.name}`
});
