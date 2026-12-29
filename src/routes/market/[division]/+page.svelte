<script lang="ts">
  import { signed } from "#lib/format.js";
  import Card from "#lib/ui/Card.svelte";
  import DivisionTabs from "#lib/ui/DivisionTabs.svelte";
  import Heading from "#lib/ui/Heading.svelte";
  import TeamName from "#lib/ui/TeamName.svelte";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();

  const PAGE = 25;
  let chosen = $state(0);
  let gw = $state(0);
  let shown = $state(PAGE);

  let gws = $derived([...new Set(data.moves.map((move) => move.gw))]);
  // A team from the other league shows everything rather than nothing.
  let team = $derived(data.managers.some((row) => row.entryId === chosen) ? chosen : 0);
  let moves = $derived(
    data.moves.filter((move) => (!team || move.entryId === team) && (!gw || move.gw === gw))
  );
</script>

<Heading title="Market" subtitle="Waivers, free agents and trades" />
<DivisionTabs section="market" current={data.division} />

<Card
  title="Managers"
  icon="fa-chart-line"
  note="Net compares the players brought in with those dropped, in the gameweek of each move."
>
  <div class="table-container">
    <table class="table is-hoverable">
      <thead>
        <tr>
          <th>Team</th>
          <th class="num">Waivers won</th>
          <th class="num">Free agents</th>
          <th class="num hide-on-phone">Trades</th>
          <th class="num hide-on-phone">Points in</th>
          <th class="num hide-on-phone">Points out</th>
          <th class="num">Net</th>
        </tr>
      </thead>
      <tbody>
        {#each data.managers as row (row.entryId)}
          <tr>
            <td><TeamName entryId={row.entryId} /></td>
            <td class="num">{row.waiversWon} of {row.waiversTried}</td>
            <td class="num">{row.freeAgents}</td>
            <td class="num hide-on-phone">{row.trades}</td>
            <td class="num hide-on-phone">{row.pointsIn}</td>
            <td class="num hide-on-phone">{row.pointsOut}</td>
            <td class="num"><strong>{signed(row.net)}</strong></td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
</Card>

<div class="columns">
  <div class="column is-8">
    <Card title="Moves" icon="fa-exchange-alt">
      <div class="field is-grouped is-grouped-multiline">
        <div class="control select">
          <select
            id="team"
            aria-label="Team"
            value={team}
            onchange={(event) => {
              chosen = Number(event.currentTarget.value);
              shown = PAGE;
            }}
          >
            <option value={0}>All teams</option>
            {#each data.managers as { entryId } (entryId)}
              <option value={entryId}>{data.teams[entryId].name}</option>
            {/each}
          </select>
        </div>
        <div class="control select">
          <select id="gw" aria-label="Gameweek" bind:value={gw} onchange={() => (shown = PAGE)}>
            <option value={0}>All gameweeks</option>
            {#each gws as week (week)}<option value={week}>Gameweek {week}</option>{/each}
          </select>
        </div>
      </div>
      <div class="table-container">
        <table class="table">
          <thead>
            <tr>
              <th>GW</th>
              <th>Team</th>
              <th>In</th>
              <th>Out</th>
              <th class="num">Net</th>
            </tr>
          </thead>
          <tbody>
            {#each moves.slice(0, shown) as move (move.id)}
              <tr>
                <td>{move.gw}</td>
                <td>
                  <TeamName entryId={move.entryId} compact />
                  <span class="is-block is-size-7 has-text-grey">{move.kind}</span>
                </td>
                <td>{data.names[move.playerIn]} <strong>{move.pointsIn}</strong></td>
                <td>{data.names[move.playerOut]} <strong>{move.pointsOut}</strong></td>
                <td class="num">{signed(move.net)}</td>
              </tr>
            {:else}
              <tr><td colspan="5">No moves match.</td></tr>
            {/each}
          </tbody>
        </table>
      </div>
      {#if moves.length > shown}
        <button class="button mt-3" onclick={() => (shown += PAGE)}>
          Show more ({moves.length - shown} left)
        </button>
      {/if}
    </Card>
  </div>
  <div class="column">
    <Card title="Most moved players" icon="fa-fire">
      <table class="table">
        <thead>
          <tr><th>Player</th><th class="num">In</th><th class="num">Out</th></tr>
        </thead>
        <tbody>
          {#each data.players.slice(0, 15) as row (row.player)}
            <tr>
              <td>{data.names[row.player]}</td>
              <td class="num">{row.in}</td>
              <td class="num">{row.out}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </Card>
  </div>
</div>
