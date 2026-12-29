<script lang="ts">
  import { season } from "#lib/season.js";
  import Card from "#lib/ui/Card.svelte";
  import Heading from "#lib/ui/Heading.svelte";
  import SheetTable from "#lib/ui/SheetTable.svelte";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();

  const sections = [
    { id: "predictions", name: "Season predictions" },
    ...season.games,
    { id: "questions", name: "Prediction questions" }
  ];
</script>

<Heading title="Games" subtitle="Season predictions, FotMob and Longshots" />

<nav class="buttons" aria-label="On this page">
  {#each sections as { id, name } (id)}
    <a class="button is-small" href={`#${id}`}>{name}</a>
  {/each}
</nav>

<div id="predictions" class="narrow">
  <Card title="Season predictions" icon="fa-list-ol">
    {#if data.leaderboard}
      <div class="table-container">
        <table class="table">
          <thead>
            <tr>
              <th class="num">#</th>
              <th>Player</th>
              <th class="num">Score</th>
            </tr>
          </thead>
          <tbody>
            {#each data.leaderboard as row, index (index)}
              <tr>
                <td class="num">{row.rank}</td>
                <td>{row.player}</td>
                <td class="num"><strong>{row.score}</strong></td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    {:else}
      <p>The spreadsheet isn't available right now. Please try again shortly.</p>
    {/if}
  </Card>
</div>

{#each season.games as game (game.id)}
  <div id={game.id}>
    <Card title={game.name} icon="fa-gamepad">
      <!-- Some browsers block signing in to an embedded site, so there is always a way out to it. -->
      <p class="mb-3">
        {game.about} If it doesn't work here,
        <a href={game.href} target="_blank" rel="noreferrer">open {game.site} in a new tab</a>.
      </p>
      <iframe src={game.href} title={game.name} height={game.height} loading="lazy"></iframe>
    </Card>
  </div>
{/each}

<div id="questions">
  <Card title="Prediction questions" icon="fa-circle-question">
    <SheetTable rows={data.questions} />
  </Card>
</div>

<style>
  .narrow {
    max-width: 36rem;
  }
  iframe {
    display: block;
    width: 100%;
    border: 0;
    border-radius: 8px;
  }
</style>
