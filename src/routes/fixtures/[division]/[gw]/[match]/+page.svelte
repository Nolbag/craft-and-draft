<script lang="ts">
  import Card from "#lib/ui/Card.svelte";
  import Heading from "#lib/ui/Heading.svelte";
  import ScoreRow from "#lib/ui/ScoreRow.svelte";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();
</script>

<Heading title="Line-ups" subtitle={`Gameweek ${data.match.gw}`} />
<p class="mb-4">
  <a href={`/fixtures/${data.division}?gw=${data.match.gw}`}>
    All gameweek {data.match.gw} fixtures
  </a>
</p>

<Card title="Score"><ScoreRow {...data.match} /></Card>

{#if data.lineups}
  <div class="columns">
    {#each data.lineups as lineup (lineup.entryId)}
      <div class="column">
        <Card title={data.teams[lineup.entryId].name} icon="fa-users">
          {#each [true, false] as starting (starting)}
            <h3 class="has-text-weight-semibold mt-3">{starting ? "Starting" : "Bench"}</h3>
            <table class="table is-narrow">
              <tbody>
                {#each lineup.players.filter((p) => p.starting === starting) as player (player.id)}
                  <tr>
                    <td class="position has-text-grey">{player.position}</td>
                    <td>{player.name} <span class="has-text-grey">{player.club}</span></td>
                    <td class="num">{player.points}</td>
                  </tr>
                {/each}
              </tbody>
            </table>
          {/each}
        </Card>
      </div>
    {/each}
  </div>
{:else}
  <p class="notification">Line-ups appear here once the gameweek starts.</p>
{/if}

<style>
  .position {
    width: 3.5rem;
  }
</style>
