import type { ScoreBook } from "#lib/rules/scores.js";
import type { Season } from "#lib/season.js";
import { playTie, winnerOf, type Slot, type Tie } from "#lib/rules/knockout.js";

export interface CupRound {
  name: string;
  gw: number;
  replayGw: number;
  ties: Tie[];
}

export function playCup(config: Season["cup"], book: ScoreBook) {
  let slots: Slot[] = config.draw.map((entryId) => ({ entryId, label: "" }));
  const rounds: CupRound[] = [];

  for (const { name, gw, replayGw } of config.rounds) {
    const ties: Tie[] = [];
    for (let i = 0; i < slots.length; i += 2) {
      const single = slots.length === 2;
      ties.push(
        playTie(
          {
            name: single ? name : `${name.replace(/s$/, "")} match ${i / 2 + 1}`,
            home: slots[i],
            away: slots[i + 1],
            gws: [gw],
            deciderGw: replayGw,
            deciderKind: "replay"
          },
          book
        )
      );
    }
    rounds.push({ name, gw, replayGw, ties });
    slots = ties.map(winnerOf);
  }

  return { rounds, winner: slots[0].entryId };
}
