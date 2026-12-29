<script lang="ts">
  import Card from "#lib/ui/Card.svelte";
  import DivisionTabs from "#lib/ui/DivisionTabs.svelte";
  import Heading from "#lib/ui/Heading.svelte";
  import TeamName from "#lib/ui/TeamName.svelte";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();
</script>

<Heading title={data.name} />
<DivisionTabs section="league" current={data.division} />

<Card title="Table" icon="fa-list-ol">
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
          <th class="num hide-on-phone">Against</th>
          <th class="num">Pts</th>
        </tr>
      </thead>
      <tbody>
        {#each data.standings as row (row.entryId)}
          <tr>
            <td class="num">{row.rank}</td>
            <td><TeamName entryId={row.entryId} /></td>
            <td class="num">{row.won + row.drawn + row.lost}</td>
            <td class="num">{row.won}</td>
            <td class="num">{row.drawn}</td>
            <td class="num">{row.lost}</td>
            <td class="num hide-on-phone">{row.pointsFor}</td>
            <td class="num hide-on-phone">{row.pointsAgainst}</td>
            <td class="num"><strong>{row.total}</strong></td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
</Card>
