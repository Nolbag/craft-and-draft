<script lang="ts">
  import Card from "#lib/ui/Card.svelte";
  import DivisionTabs from "#lib/ui/DivisionTabs.svelte";
  import GameweekPicker from "#lib/ui/GameweekPicker.svelte";
  import Heading from "#lib/ui/Heading.svelte";
  import ScoreRow from "#lib/ui/ScoreRow.svelte";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();
</script>

<Heading title="Fixtures" subtitle="Choose a match to see both line-ups" />
<DivisionTabs section="fixtures" current={data.division} />
<GameweekPicker gw={data.gw} />

<Card title={`Gameweek ${data.gw}`}>
  {#each data.matches as match, index (match.home)}
    <ScoreRow {...match} href={`/fixtures/${data.division}/${data.gw}/${index + 1}`} />
  {/each}
</Card>
