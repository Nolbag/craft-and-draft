import { history } from "#lib/season.js";
import { readSheet } from "#lib/server/sheets.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async () => ({
  tabs: await Promise.all(
    history.tabs.map(async ({ name, gid }) => ({ name, rows: await readSheet(history.sheet, gid) }))
  )
});
