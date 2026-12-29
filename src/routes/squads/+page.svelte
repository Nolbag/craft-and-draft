<script lang="ts">
  import Card from "#lib/ui/Card.svelte";
  import Heading from "#lib/ui/Heading.svelte";
  import TeamName from "#lib/ui/TeamName.svelte";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();
</script>

<Heading title="Squad usage" subtitle="Points played and points left on the bench" />

{#if data.gws.length}
  <Card
    title={data.gws.length > 1
      ? `Gameweeks ${data.gws[0]} to ${data.gws.at(-1)}`
      : `Gameweek ${data.gws[0]}`}
    icon="fa-chair"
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
  <p class="notification">Squad usage appears once a gameweek has finished.</p>
{/if}
