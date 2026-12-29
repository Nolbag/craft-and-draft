<script lang="ts">
  let { title, subtitle = "" }: { title: string; subtitle?: string } = $props();
</script>

<svelte:head><title>{title} | Craft & Draft</title></svelte:head>

<header class="mb-5">
  <h1 class="title is-3">{title}</h1>
  {#if subtitle}<p class="subtitle is-6 has-text-grey">{subtitle}</p>{/if}
</header>
