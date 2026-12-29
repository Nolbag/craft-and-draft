<script lang="ts">
  import Card from "#lib/ui/Card.svelte";
  import DivisionTabs from "#lib/ui/DivisionTabs.svelte";
  import Heading from "#lib/ui/Heading.svelte";
  import TeamName from "#lib/ui/TeamName.svelte";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();

  let chosen = $state(0);
  let teams = $derived([...new Set(data.picks.map((pick) => pick.entryId))]);
  // A team from the other league shows everything rather than nothing.
  let team = $derived(teams.includes(chosen) ? chosen : 0);
  let picks = $derived(data.picks.filter((pick) => !team || pick.entryId === team));
</script>

<Heading title="Draft" subtitle="Every pick, with points scored since" />
<DivisionTabs section="draft" current={data.division} />

{#if data.picks.length}
  <Card title="Picks" icon="fa-clipboard-list">
    <div class="field">
      <div class="control select">
        <select
          id="team"
          aria-label="Team"
          value={team}
          onchange={(event) => (chosen = Number(event.currentTarget.value))}
        >
          <option value={0}>All teams</option>
          {#each teams as entryId (entryId)}
            <option value={entryId}>{data.teams[entryId]?.name}</option>
          {/each}
        </select>
      </div>
    </div>
    <div class="table-container">
      <table class="table is-hoverable">
        <thead>
          <tr><th>Pick</th><th>Player</th><th>Team</th><th class="num">Pts</th></tr>
        </thead>
        <tbody>
          {#each picks as pick (pick.index)}
            <tr>
              <td>{pick.round}.{pick.pick}</td>
              <td>
                <strong>{pick.name}</strong>
                <span class="is-block is-size-7 has-text-grey">
                  {pick.position}, {pick.club}{pick.auto ? ", auto-pick" : ""}
                </span>
              </td>
              <td><TeamName entryId={pick.entryId} compact /></td>
              <td class="num">{pick.points}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  </Card>
{:else}
  <p class="notification">The draft hasn't happened yet.</p>
{/if}
