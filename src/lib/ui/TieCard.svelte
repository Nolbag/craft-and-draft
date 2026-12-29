<script lang="ts">
  import type { Slot, Tie } from "#lib/rules/knockout.js";
  import Status from "#lib/ui/Status.svelte";
  import TeamName from "#lib/ui/TeamName.svelte";

  let { tie }: { tie: Tie } = $props();

  const legName = { leg: "", "extra time": " extra time", replay: " replay" };
</script>

{#snippet side(slot: Slot, wins: number)}
  <div class={["side", tie.winner !== null && tie.winner !== slot.entryId && "beaten"]}>
    <span>
      {#if slot.entryId}
        <TeamName entryId={slot.entryId} />
      {:else}
        <span class="has-text-grey">{slot.label}</span>
      {/if}
    </span>
    <span class="wins">
      {#if slot.entryId && tie.winner === slot.entryId}
        <span class="tag is-success is-light">Through</span>
      {/if}
      {#if tie.legs.length > 1}{wins}{/if}
    </span>
  </div>
{/snippet}

<article class="box">
  <h3 class="has-text-grey is-size-7">{tie.name}</h3>
  {@render side(tie.home, tie.homeWins)}
  {@render side(tie.away, tie.awayWins)}
  <ul>
    {#each tie.legs as leg (leg.gw)}
      <li>
        <span>GW{leg.gw}{legName[leg.kind]}</span>
        {#if leg.status === "scheduled"}
          <span class="has-text-grey">To play</span>
        {:else}
          <strong>{leg.homePoints}–{leg.awayPoints}</strong>
          {#if leg.status === "live"}<Status status="live" />{/if}
        {/if}
      </li>
    {/each}
  </ul>
  {#if tie.onSeasonPoints}
    <p class="is-size-7 has-text-grey mt-2">Level after the decider; settled on season points.</p>
  {/if}
</article>

<style>
  .box {
    height: 100%;
    padding: 1rem;
    margin: 0;
  }
  .side {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.5rem;
    padding: 0.375rem 0;
  }
  .beaten {
    opacity: 0.6;
  }
  .wins {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-weight: 700;
  }
  ul {
    border-top: 1px solid var(--bulma-border-weak);
    margin-top: 0.375rem;
    padding-top: 0.5rem;
    font-size: 0.875rem;
  }
  li {
    display: flex;
    gap: 0.75rem;
    align-items: center;
  }
  li span:first-child {
    min-width: 7.5rem;
  }
</style>
