# Craft & Draft

Scores, tables, cups and the transfer market for the two Craft & Draft FPL Draft leagues, in one SvelteKit app. It is a first draft of a replacement for the Streamlit apps in [1jnolan/draft](https://github.com/1jnolan/draft).

There is no database, no login and no secrets: scores come from the public FPL Draft API, and predictions and history from two published Google Sheets.

## Pages

| Route                               | Shows                                                     |
| ----------------------------------- | --------------------------------------------------------- |
| `/`                                 | Current gameweek scores, leaders and the next cup round   |
| `/league/[division]`                | League table (`premier` or `championship`)                |
| `/fixtures/[division]`              | Fixtures by gameweek                                      |
| `/fixtures/[division]/[gw]/[match]` | Both line-ups for a match                                 |
| `/champions-league`                 | Group table, group matches and knockouts                  |
| `/cup`                              | Cup draw, rounds and replays                              |
| `/awards`                           | Manager of the Year and Blooper League                    |
| `/market/[division]`                | Waivers, free agents and trades                           |
| `/players`                          | Player search, with owners in both leagues                |
| `/squads`                           | Points started and benched for the season or one gameweek |
| `/draft/[division]`                 | Every draft pick                                          |
| `/games`                            | Season predictions, FotMob and Longshots                  |
| `/history`                          | Past winners                                              |
| `/rules`                            | The agreed rules                                          |

## Where things live

- `src/lib/season.ts`: league IDs, the cup draw and competition gameweeks. **This is the file to change each season.**
- `src/lib/rules`: competition rules as plain functions. No fetching and no HTML, so they are easy to test.
- `src/lib/server/fpl-api.ts`: the only file that knows the shape of FPL's responses.
- `src/lib/server/fpl-service.ts`: what pages call to get data, with caching.
- `src/lib/server/sheets.ts`: reads the Google Sheets. Edits to a sheet show up within about 10 minutes.
- `src/routes/rules/+page.svelte`: the text of the agreed rules.
- `src/lib/ui`: shared components.

Teams are always identified by FPL `entry_id`, never by name, because names can change mid-season.

## How data is cached

- Live data is reused for 30 seconds to 10 minutes, depending on how often it changes.
- Points and line-ups are saved for good once the next gameweek has begun.
- If FPL is down, pages show the last good copy with a warning. They never show made-up teams.
- Saved copies go to Netlify Blobs on Netlify, and to the system's temporary folder anywhere else.

## Rules to confirm

The old apps left these open, or settled them by list order. Check them with the league:

1. **Still level after a cup replay or Champions League extra time:** the team with more points scored that season goes through. This is `playTie` in `src/lib/rules/knockout.ts`.
2. **Cup draw:** `season.ts` holds the draw the old app was showing on 29 December 2026. Check it matches the one announced.

## Developing

Requires Node.js 22 or later.

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # competition rules and caching
npm run check    # types
npm run lint
npm run build
```

## Deploying to Netlify

Import the repository in Netlify. `netlify.toml` has the build settings, and no environment variables are needed.
