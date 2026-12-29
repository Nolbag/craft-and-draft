<script lang="ts">
  import type { MatchStatus } from "#lib/types/fpl-types.js";
  import TeamName from "#lib/ui/TeamName.svelte";

  interface Props {
    home: number;
    away: number;
    homePoints: number;
    awayPoints: number;
    status: MatchStatus;
    href?: string;
  }
  let { home, away, homePoints, awayPoints, status, href }: Props = $props();

  let played = $derived(status !== "scheduled");
</script>

{#snippet content()}
  <span class={["side", played && homePoints < awayPoints && "beaten"]}>
    <TeamName entryId={home} />
  </span>
  <span class={["score", status === "live" && "has-text-danger"]}>
    {#if played}
      {homePoints}–{awayPoints}
      {#if status === "live"}<span class="live">Live</span>{/if}
    {:else}
      v
    {/if}
  </span>
  <span class={["side away", played && awayPoints < homePoints && "beaten"]}>
    <TeamName entryId={away} />
  </span>
{/snippet}

{#if href}
  <a class="row" {href}>{@render content()}</a>
{:else}
  <div class="row">{@render content()}</div>
{/if}

<style>
  .row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
    gap: 0.75rem;
    align-items: center;
    padding: 0.625rem 0.25rem;
    color: inherit;
  }
  .row + :global(.row) {
    border-top: 1px solid var(--bulma-border-weak);
  }
  a.row:hover {
    background: var(--bulma-background);
  }
  .away {
    text-align: right;
  }
  .beaten {
    opacity: 0.65;
  }
  .score {
    min-width: 4rem;
    text-align: center;
    font-weight: 700;
    font-size: 1.125rem;
    font-variant-numeric: tabular-nums;
  }
  @media (max-width: 600px) {
    .row {
      gap: 0.25rem;
      font-size: 0.9375rem;
    }
  }
  .live {
    display: block;
    font-size: 0.75rem;
  }
</style>
