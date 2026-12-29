<script lang="ts">
  import { goto } from "$app/navigation";

  let { gw, first = 1, last = 38 }: { gw: number; first?: number; last?: number } = $props();

  let weeks = $derived(Array.from({ length: last - first + 1 }, (_, index) => first + index));
  const show = (week: number) => goto(`?gw=${week}`, { reset: false });
</script>

<div class="field has-addons">
  <div class="control">
    <button
      class="button"
      disabled={gw <= first}
      aria-label="Previous gameweek"
      onclick={() => show(gw - 1)}
    >
      <i class="fas fa-chevron-left" aria-hidden="true"></i>
    </button>
  </div>
  <div class="control">
    <div class="select">
      <select
        id="gameweek"
        aria-label="Gameweek"
        value={gw}
        onchange={(event) => show(Number(event.currentTarget.value))}
      >
        {#each weeks as week (week)}<option value={week}>Gameweek {week}</option>{/each}
      </select>
    </div>
  </div>
  <div class="control">
    <button
      class="button"
      disabled={gw >= last}
      aria-label="Next gameweek"
      onclick={() => show(gw + 1)}
    >
      <i class="fas fa-chevron-right" aria-hidden="true"></i>
    </button>
  </div>
</div>
