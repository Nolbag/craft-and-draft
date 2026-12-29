import type { Division } from "#lib/types/fpl-types.js";

/**
 * Everything that changes from one season to the next lives in this file.
 *
 * The cup draw and Champions League order are written out as FPL entry IDs so that
 * renaming a team, or an FPL outage, can never change who plays whom.
 */
export const season = {
  label: "2026-27",

  leagueIds: { premier: 858, championship: 4159 } satisfies Record<Division, number>,

  championsLeague: {
    /** Order used to generate the round-robin fixtures. */
    entries: [
      2072, 2355, 2746, 6907, 13321, 17586, 39508, 95800, 16513, 18595, 95809, 105886, 156823,
      187849, 194606, 199054
    ],
    groupStartGw: 4,
    qualifiers: 8,
    quarterFinals: { gws: [22, 23], extraTimeGw: 24 },
    semiFinals: { gws: [27, 28, 29, 30], extraTimeGw: 31 },
    final: { gws: [34, 35, 36, 37], extraTimeGw: 38 }
  },

  cup: {
    /** Round 1 in match order: first plays second, third plays fourth, and so on. */
    draw: [
      2072, 187849, 95800, 13321, 199054, 6907, 2746, 2355, 105886, 16513, 17586, 194606, 156823,
      39508, 95809, 18595
    ],
    rounds: [
      { name: "Round 1", gw: 20, replayGw: 21 },
      { name: "Quarter-finals", gw: 25, replayGw: 26 },
      { name: "Semi-finals", gw: 29, replayGw: 30 },
      { name: "Final", gw: 31, replayGw: 32 }
    ]
  }
};

export type Season = typeof season;

export const divisionNames: Record<Division, string> = {
  premier: "Premier",
  championship: "Championship"
};
