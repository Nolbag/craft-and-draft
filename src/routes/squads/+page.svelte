<script lang="ts">
  import Card from "#lib/ui/Card.svelte";
  import GameweekPicker from "#lib/ui/GameweekPicker.svelte";
  import Heading from "#lib/ui/Heading.svelte";
  import TeamName from "#lib/ui/TeamName.svelte";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();
</script>

<Heading title="Squad usage" subtitle="Points played and points left on the bench" />

{#if data.lastGw}
  <GameweekPicker gw={data.gw} last={data.lastGw} allLabel="Season to date" />

  <Card
    title={data.gw ? `Gameweek ${data.gw}` : `Season to date (to gameweek ${data.lastGw})`}
    icon="fa-chair"
    note={data.live
      ? "Includes the gameweek in play, so these points can still change."
      : undefined}
  >
    <div class="table-container">
      <table class="table is-hoverable">
        <thead>
          <tr>
            <th>Team</th>
            <th class="num">Started</th>
            <th class="num">Benched</th>
            <th class="num">% used</th>
          </tr>
        </thead>
        <tbody>
          {#each data.squads as row (row.entryId)}
            <tr>
              <td><TeamName entryId={row.entryId} /></td>
              <td class="num"><strong>{row.started}</strong></td>
              <td class="num">{row.benched}</td>
              <td class="num">{row.efficiency === null ? "–" : `${row.efficiency.toFixed(0)}%`}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  </Card>
{:else}
  <p class="notification">Squad usage appears once the season starts.</p>
{/if}
