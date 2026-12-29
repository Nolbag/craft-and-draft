export const divisions = ["premier", "championship"] as const;
export type Division = (typeof divisions)[number];

export type MatchStatus = "scheduled" | "live" | "finished";

/** Teams are identified by FPL `entry_id` everywhere, never by name: names can change mid-season. */
export interface Team {
  entryId: number;
  name: string;
  manager: string;
  division: Division;
}

export interface Match {
  gw: number;
  home: number;
  away: number;
  homePoints: number;
  awayPoints: number;
  status: MatchStatus;
}

export interface Standing {
  entryId: number;
  rank: number;
  won: number;
  drawn: number;
  lost: number;
  pointsFor: number;
  pointsAgainst: number;
  total: number;
}

export interface League {
  division: Division;
  name: string;
  teams: Team[];
  matches: Match[];
  standings: Standing[];
}

export interface Player {
  id: number;
  name: string;
  fullName: string;
  position: string;
  club: string;
  points: number;
  goals: number;
  assists: number;
  cleanSheets: number;
}

export interface Transaction {
  id: number;
  entryId: number;
  gw: number;
  kind: "waiver" | "free agent";
  accepted: boolean;
  playerIn: number;
  playerOut: number;
}

export interface Trade {
  offeredBy: number;
  receivedBy: number;
  completed: boolean;
}

export interface DraftPick {
  round: number;
  pick: number;
  index: number;
  entryId: number;
  player: number;
  auto: boolean;
}

export interface Pick {
  player: number;
  starting: boolean;
}

/** Player id -> points for one gameweek. */
export type PlayerPoints = Record<number, number>;
