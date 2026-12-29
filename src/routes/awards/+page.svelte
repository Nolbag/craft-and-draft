<script lang="ts">
  import Card from "#lib/ui/Card.svelte";
  import Heading from "#lib/ui/Heading.svelte";
  import TeamName from "#lib/ui/TeamName.svelte";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();
</script>

<Heading title="Awards" subtitle="Across both leagues" />

<div class="columns">
  <div class="column">
    <Card
      title="Manager of the Year"
      icon="fa-medal"
      note="One award for the highest score in each finished gameweek. Ties share it."
    >
      <div class="table-container">
        <table class="table">
          <thead>
            <tr>
              <th class="num">#</th>
              <th>Team</th>
              <th>Gameweeks won</th>
              <th class="num">Awards</th>
            </tr>
          </thead>
          <tbody>
            {#each data.managers as row, index (row.entryId)}
              <tr>
                <td class="num">{index + 1}</td>
                <td><TeamName entryId={row.entryId} /></td>
                <td>{row.gwsWon.join(", ") || "–"}</td>
                <td class="num"><strong>{row.gwsWon.length}</strong></td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </Card>
  </div>
  <div class="column">
    <Card title="Blooper League" icon="fa-poop" note="Fewest points all season comes top.">
      <div class="table-container">
        <table class="table">
          <thead>
            <tr>
              <th class="num">#</th>
              <th>Team</th>
              <th class="num">Points</th>
            </tr>
          </thead>
          <tbody>
            {#each data.blooper as row, index (row.entryId)}
              <tr>
                <td class="num">{index + 1}</td>
                <td><TeamName entryId={row.entryId} /></td>
                <td class="num"><strong>{row.total}</strong></td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </Card>
  </div>
</div>
