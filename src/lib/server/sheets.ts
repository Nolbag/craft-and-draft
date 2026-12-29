import { parseCsv } from "#lib/csv.js";
import { live } from "#lib/server/cache.js";

const TTL = 5 * 60_000;
const TIMEOUT = 8_000;

async function fetchSheet(publishedId: string, gid: number): Promise<string[][]> {
  const url = `https://docs.google.com/spreadsheets/d/e/${publishedId}/pub?gid=${gid}&single=true&output=csv`;
  const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT) });
  // An unpublished sheet can answer with a web page instead of an error.
  if (!response.ok || !response.headers.get("content-type")?.startsWith("text/csv")) {
    throw new Error(`Google Sheets returned ${response.status} for tab ${gid}`);
  }
  return parseCsv(await response.text());
}

/** One tab of a published Google Sheet, or null if it can't be read and there is no saved copy. */
export async function readSheet(publishedId: string, gid: number): Promise<string[][] | null> {
  try {
    return (await live(`sheets/${publishedId}/${gid}`, TTL, () => fetchSheet(publishedId, gid)))
      .data;
  } catch {
    return null;
  }
}
