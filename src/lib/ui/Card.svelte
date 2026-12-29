<script lang="ts">
  import type { Snippet } from "svelte";

  let {
    title,
    icon = "fa-futbol",
    note = "",
    children
  }: { title: string; icon?: string; note?: string; children: Snippet } = $props();
</script>

<section class="card mb-5">
  <header class="card-header">
    <h2 class="card-header-title">
      <span class="icon mr-1" aria-hidden="true"><i class={["fas", icon]}></i></span>
      <span>{title}</span>
    </h2>
  </header>
  <div class="card-content">
    {#if note}<p class="has-text-grey is-size-7 mb-3">{note}</p>{/if}
    {@render children()}
  </div>
</section>

<style>
  @media (max-width: 600px) {
    .card-content {
      padding: 0.75rem;
    }
  }
</style>
