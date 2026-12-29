<script lang="ts">
  import { page } from "$app/state";
  import type { Team } from "#lib/types/fpl-types.js";

  let { entryId, compact = false }: { entryId: number; compact?: boolean } = $props();

  let team = $derived((page.data.teams as Record<number, Team>)[entryId]);
</script>

<span class="team">
  <span class="name">{team?.name ?? `Team ${entryId}`}</span>
  {#if team && !compact}<span class="manager has-text-grey">{team.manager}</span>{/if}
</span>

<style>
  .name {
    font-weight: 600;
    overflow-wrap: break-word;
  }
  .manager {
    display: block;
    font-size: 0.8125rem;
    font-weight: 400;
  }
</style>
