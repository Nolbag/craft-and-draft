import type {
  Division,
  DraftPick,
  League,
  Match,
  Pick,
  Player,
  PlayerPoints,
  Standing,
  Team,
  Trade,
  Transaction
} from "#lib/types/fpl-types.js";

/**
 * The only file that knows what FPL's responses look like. Each function turns one response into
 * our own types, and throws if the response isn't the shape we expect.
 */
const BASE = "https://draft.premierleague.com/api";
const TIMEOUT = 8_000;
const MAX_REQUESTS = 8;

let active = 0;
const waiting: (() => void)[] = [];

async function getJson<T>(path: string): Promise<T> {
  if (active >= MAX_REQUESTS) await new Promise<void>((resolve) => waiting.push(resolve));
  else active += 1;
  try {
    const response = await fetch(`${BASE}${path}`, { signal: AbortSignal.timeout(TIMEOUT) });
    if (!response.ok) throw new Error(`FPL returned ${response.status} for ${path}`);
    return (await response.json()) as T;
  } finally {
    // Hand the slot straight to the next request, if there is one.
    const next = waiting.shift();
    if (next) next();
    else active -= 1;
  }
}

function list<T>(value: T[] | undefined, what: string): T[] {
  if (!Array.isArray(value)) throw new Error(`FPL response has no ${what}`);
  return value;
}

export interface GameState {
  currentGw: number;
  currentFinished: boolean;
  nextGw: number | null;
}

export async function fetchGame(): Promise<GameState> {
  const raw = await getJson<{
    current_event: number | null;
    current_event_finished: boolean;
    next_event: number | null;
  }>("/game");
  if (raw.current_event === undefined) throw new Error("FPL response has no current_event");
  return {
    currentGw: raw.current_event ?? 0,
    currentFinished: raw.current_event_finished,
    nextGw: raw.next_event
  };
}

interface RawLeague {
  league: { name: string };
  league_entries: {
    id: number;
    entry_id: number;
    entry_name: string;
    player_first_name: string;
    player_last_name: string;
  }[];
  matches: {
    event: number;
    started: boolean;
    finished: boolean;
    league_entry_1: number;
    league_entry_1_points: number;
    league_entry_2: number;
    league_entry_2_points: number;
  }[];
  standings: {
    league_entry: number;
    rank: number;
    matches_won: number;
    matches_drawn: number;
    matches_lost: number;
    points_for: number;
    points_against: number;
    total: number;
  }[];
}

export function parseLeague(division: Division, raw: RawLeague): League {
  const entries = list(raw.league_entries, "league_entries");
  // Matches and standings use the league's own ID for a team; everything else uses entry_id.
  const entryIds = new Map(entries.map((entry) => [entry.id, entry.entry_id]));
  const entryId = (id: number) => {
    const found = entryIds.get(id);
    if (found === undefined) throw new Error(`Unknown league entry ${id}`);
    return found;
  };

  return {
    division,
    name: raw.league.name,
    teams: entries.map((entry): Team => ({
      entryId: entry.entry_id,
      name: entry.entry_name,
      manager: `${entry.player_first_name} ${entry.player_last_name}`.trim(),
      division
    })),
    matches: list(raw.matches, "matches").map((match): Match => ({
      gw: match.event,
      home: entryId(match.league_entry_1),
      away: entryId(match.league_entry_2),
      homePoints: match.league_entry_1_points,
      awayPoints: match.league_entry_2_points,
      status: match.finished ? "finished" : match.started ? "live" : "scheduled"
    })),
    standings: list(raw.standings, "standings")
      .map((row): Standing => ({
        entryId: entryId(row.league_entry),
        rank: row.rank,
        won: row.matches_won,
        drawn: row.matches_drawn,
        lost: row.matches_lost,
        pointsFor: row.points_for,
        pointsAgainst: row.points_against,
        total: row.total
      }))
      .sort((a, b) => a.rank - b.rank)
  };
}

export const fetchLeague = async (division: Division, leagueId: number) =>
  parseLeague(division, await getJson<RawLeague>(`/league/${leagueId}/details`));

export interface Catalogue {
  players: Record<number, Player>;
  deadlines: Record<number, string>;
}

export async function fetchCatalogue(): Promise<Catalogue> {
  const raw = await getJson<{
    elements: {
      id: number;
      web_name: string;
      first_name: string;
      second_name: string;
      element_type: number;
      team: number;
      total_points: number;
      goals_scored: number;
      assists: number;
      clean_sheets: number;
    }[];
    element_types: { id: number; singular_name_short: string }[];
    teams: { id: number; short_name: string }[];
    events: { data: { id: number; deadline_time: string }[] };
  }>("/bootstrap-static");

  const positions = new Map(
    list(raw.element_types, "element_types").map((type) => [type.id, type.singular_name_short])
  );
  const clubs = new Map(list(raw.teams, "teams").map((club) => [club.id, club.short_name]));

  return {
    players: Object.fromEntries(
      list(raw.elements, "elements").map((element): [number, Player] => [
        element.id,
        {
          id: element.id,
          name: element.web_name,
          fullName: `${element.first_name} ${element.second_name}`.trim(),
          position: positions.get(element.element_type) ?? "-",
          club: clubs.get(element.team) ?? "-",
          points: element.total_points,
          goals: element.goals_scored,
          assists: element.assists,
          cleanSheets: element.clean_sheets
        }
      ])
    ),
    deadlines: Object.fromEntries(
      list(raw.events?.data, "events").map((event) => [event.id, event.deadline_time])
    )
  };
}

export async function fetchPlayerPoints(gw: number): Promise<PlayerPoints> {
  const raw = await getJson<{ elements: Record<string, { stats: { total_points: number } }> }>(
    `/event/${gw}/live`
  );
  if (!raw.elements) throw new Error("FPL response has no elements");
  return Object.fromEntries(
    Object.entries(raw.elements).map(([id, element]) => [id, element.stats.total_points])
  );
}

export async function fetchPicks(entryId: number, gw: number): Promise<Pick[]> {
  const raw = await getJson<{ picks: { element: number; position: number }[] }>(
    `/entry/${entryId}/event/${gw}`
  );
  return list(raw.picks, "picks")
    .sort((a, b) => a.position - b.position)
    .map((pick) => ({ player: pick.element, starting: pick.position <= 11 }));
}

export async function fetchTransactions(leagueId: number): Promise<Transaction[]> {
  const raw = await getJson<{
    transactions: {
      id: number;
      entry: number;
      event: number;
      kind: string;
      result: string;
      element_in: number;
      element_out: number;
    }[];
  }>(`/draft/league/${leagueId}/transactions`);
  return list(raw.transactions, "transactions").map((row) => ({
    id: row.id,
    entryId: row.entry,
    gw: row.event,
    kind: row.kind === "w" ? "waiver" : "free agent",
    accepted: row.result === "a",
    playerIn: row.element_in,
    playerOut: row.element_out
  }));
}

/** Neither league had made a trade when this was written, so these fields are not yet proven. */
export async function fetchTrades(leagueId: number): Promise<Trade[]> {
  const raw = await getJson<{
    trades: { offered_entry: number; received_entry: number; state: string }[];
  }>(`/draft/league/${leagueId}/trades`);
  return list(raw.trades, "trades").map((row) => ({
    offeredBy: row.offered_entry,
    receivedBy: row.received_entry,
    completed: row.state === "p"
  }));
}

export async function fetchDraft(leagueId: number): Promise<DraftPick[]> {
  const raw = await getJson<{
    choices: {
      entry: number;
      element: number;
      round: number;
      pick: number;
      index: number;
      was_auto: boolean;
    }[];
  }>(`/draft/${leagueId}/choices`);
  return list(raw.choices, "choices")
    .map((row) => ({
      round: row.round,
      pick: row.pick,
      index: row.index,
      entryId: row.entry,
      player: row.element,
      auto: row.was_auto
    }))
    .sort((a, b) => a.index - b.index);
}

/** Player id -> entry id of the team that owns them, for owned players only. */
export async function fetchOwners(leagueId: number): Promise<Record<number, number>> {
  const raw = await getJson<{ element_status: { element: number; owner: number | null }[] }>(
    `/league/${leagueId}/element-status`
  );
  return Object.fromEntries(
    list(raw.element_status, "element_status")
      .filter((row) => row.owner !== null)
      .map((row) => [row.element, row.owner!])
  );
}
