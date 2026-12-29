<script lang="ts">
  import { plain } from "#lib/format.js";
  import Card from "#lib/ui/Card.svelte";
  import Heading from "#lib/ui/Heading.svelte";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();

  const PAGE = 50;
  const positions = ["GKP", "DEF", "MID", "FWD"];
  let search = $state("");
  let position = $state("");
  let club = $state("");
  let free = $state("");
  let shown = $state(PAGE);

  let clubs = $derived([...new Set(data.players.map((player) => player.club))].sort());
  let players = $derived(
    data.players.filter(
      (player) =>
        (!search || plain(`${player.name} ${player.fullName}`).includes(plain(search))) &&
        (!position || player.position === position) &&
        (!club || player.club === club) &&
        (free !== "premier" || player.premier === null) &&
        (free !== "championship" || player.championship === null)
    )
  );
  const owner = (entryId: number | null) => (entryId ? (data.teams[entryId]?.name ?? "–") : "Free");
</script>

<Heading title="Players" subtitle="Season points and who owns them in each league" />

<Card title={`${players.length} players`} icon="fa-users">
  <div class="field is-grouped is-grouped-multiline">
    <div class="control">
      <input
        id="search"
        class="input"
        type="search"
        placeholder="Search by name"
        aria-label="Search by name"
        bind:value={search}
      />
    </div>
    <div class="control select">
      <select id="position" aria-label="Position" bind:value={position}>
        <option value="">All positions</option>
        {#each positions as name (name)}<option>{name}</option>{/each}
      </select>
    </div>
    <div class="control select">
      <select id="club" aria-label="Club" bind:value={club}>
        <option value="">All clubs</option>
        {#each clubs as name (name)}<option>{name}</option>{/each}
      </select>
    </div>
    <div class="control select">
      <select id="free" aria-label="Availability" bind:value={free}>
        <option value="">Owned or free</option>
        <option value="premier">Free in Premier</option>
        <option value="championship">Free in Championship</option>
      </select>
    </div>
  </div>

  <div class="table-container">
    <table class="table is-hoverable">
      <thead>
        <tr>
          <th>Player</th>
          <th class="num">Pts</th>
          <th class="num hide-on-phone">Goals</th>
          <th class="num hide-on-phone">Assists</th>
          <th class="num hide-on-phone">Clean sheets</th>
          <th>Premier</th>
          <th><span class="hide-on-phone">Championship</span><span class="phone">Champ.</span></th>
        </tr>
      </thead>
      <tbody>
        {#each players.slice(0, shown) as player (player.id)}
          <tr>
            <td>
              <strong>{player.name}</strong>
              <span class="is-block is-size-7 has-text-grey">{player.position}, {player.club}</span>
            </td>
            <td class="num">{player.points}</td>
            <td class="num hide-on-phone">{player.goals}</td>
            <td class="num hide-on-phone">{player.assists}</td>
            <td class="num hide-on-phone">{player.cleanSheets}</td>
            <td class={["owner", !player.premier && "has-text-grey"]}>{owner(player.premier)}</td>
            <td class={["owner", !player.championship && "has-text-grey"]}>
              {owner(player.championship)}
            </td>
          </tr>
        {:else}
          <tr><td colspan="7">No players match.</td></tr>
        {/each}
      </tbody>
    </table>
  </div>
  {#if players.length > shown}
    <button class="button mt-3" onclick={() => (shown += PAGE)}>
      Show more ({players.length - shown} left)
    </button>
  {/if}
</Card>

<style>
  .phone {
    display: none;
  }
  @media (max-width: 600px) {
    .phone {
      display: inline;
    }
    .owner {
      font-size: 0.75rem;
    }
  }
  .owner {
    overflow-wrap: break-word;
  }
</style>
