<script lang="ts">
  import { season } from "#lib/season.js";
  import Card from "#lib/ui/Card.svelte";
  import GameweekPicker from "#lib/ui/GameweekPicker.svelte";
  import Heading from "#lib/ui/Heading.svelte";
  import ScoreRow from "#lib/ui/ScoreRow.svelte";
  import TeamName from "#lib/ui/TeamName.svelte";
  import TieGrid from "#lib/ui/TieGrid.svelte";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();

  const { qualifiers, quarterFinals, semiFinals, final } = season.championsLeague;

  const when = ({ gws, extraTimeGw }: typeof final) =>
    `Gameweeks ${gws[0]} to ${gws.at(-1)}. Extra time in gameweek ${extraTimeGw} if level.`;
</script>

<Heading title="Champions League" subtitle="All 16 teams from both leagues" />

{#if data.winner}
  <div class="notification is-success">
    <p>Champions League winner</p>
    <p class="title is-4"><TeamName entryId={data.winner} /></p>
  </div>
{/if}

<div class="columns">
  <div class="column is-three-fifths">
    <Card
      title="Group table"
      icon="fa-list-ol"
      note={`The top ${qualifiers} reach the quarter-finals.`}
    >
      <div class="table-container">
        <table class="table is-hoverable">
          <thead>
            <tr>
              <th class="num">#</th>
              <th>Team</th>
              <th class="num"><abbr title="Played">P</abbr></th>
              <th class="num"><abbr title="Won">W</abbr></th>
              <th class="num"><abbr title="Drawn">D</abbr></th>
              <th class="num"><abbr title="Lost">L</abbr></th>
              <th class="num hide-on-phone">For</th>
              <th class="num">Pts</th>
            </tr>
          </thead>
          <tbody>
            {#each data.table as row (row.entryId)}
              <tr class={{ cutoff: row.rank === qualifiers }}>
                <td class="num">{row.rank}</td>
                <td><TeamName entryId={row.entryId} /></td>
                <td class="num">{row.played}</td>
                <td class="num">{row.won}</td>
                <td class="num">{row.drawn}</td>
                <td class="num">{row.lost}</td>
                <td class="num hide-on-phone">{row.pointsFor}</td>
                <td class="num"><strong>{row.total}</strong></td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </Card>
  </div>
  <div class="column">
    <Card title="Group matches">
      <GameweekPicker gw={data.gw} first={data.groupStartGw} last={data.groupEndGw} />
      {#each data.fixtures as fixture (fixture.home)}<ScoreRow {...fixture} />{/each}
    </Card>
  </div>
</div>

<TieGrid title="Quarter-finals" when={when(quarterFinals)} ties={data.quarterFinals} />
<TieGrid title="Semi-finals" when={when(semiFinals)} ties={data.semiFinals} />
<TieGrid title="Final" when={when(final)} ties={[data.final]} />

<style>
  .cutoff td {
    border-bottom: 2px solid var(--bulma-link);
  }
</style>
