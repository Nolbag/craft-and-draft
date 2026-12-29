<script lang="ts">
  import Card from "#lib/ui/Card.svelte";
  import Heading from "#lib/ui/Heading.svelte";
  import SheetTable from "#lib/ui/SheetTable.svelte";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();
</script>

<Heading title="History" subtitle="Winners and losers from every season" />

{#each data.tabs as { name, rows } (name)}
  <Card title={name} icon="fa-landmark"><SheetTable {rows} /></Card>
{/each}
