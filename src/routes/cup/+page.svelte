<script lang="ts">
  import Heading from "#lib/ui/Heading.svelte";
  import TeamName from "#lib/ui/TeamName.svelte";
  import TieGrid from "#lib/ui/TieGrid.svelte";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();
</script>

<Heading title="League Cup" subtitle="16 teams, one gameweek a round, with a replay if level" />

{#if data.winner}
  <div class="notification is-success">
    <p>Cup winner</p>
    <p class="title is-4"><TeamName entryId={data.winner} /></p>
  </div>
{/if}

{#each data.rounds as round (round.name)}
  <TieGrid
    title={round.name}
    when={`Gameweek ${round.gw}. Replays in gameweek ${round.replayGw}.`}
    ties={round.ties}
  />
{/each}
