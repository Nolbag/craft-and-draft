<script lang="ts">
  import type { Tie } from "#lib/rules/knockout.js";
  import TieCard from "#lib/ui/TieCard.svelte";

  let { title, when, ties }: { title: string; when: string; ties: Tie[] } = $props();
</script>

<section class="mb-6">
  <h2 class="title is-5 mb-1">{title}</h2>
  <p class="has-text-grey is-size-7 mb-3">{when}</p>
  <div class="ties">
    {#each ties as tie (tie.name)}<TieCard {tie} />{/each}
  </div>
</section>

<style>
  .ties {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 18rem), 1fr));
    gap: 1rem;
  }
</style>
