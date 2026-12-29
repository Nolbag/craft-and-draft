<script lang="ts">
  import { divisionNames } from "#lib/season.js";
  import Card from "#lib/ui/Card.svelte";
  import Heading from "#lib/ui/Heading.svelte";
  import ScoreRow from "#lib/ui/ScoreRow.svelte";
  import TeamName from "#lib/ui/TeamName.svelte";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();

  let deadline = $derived(
    data.deadline
      ? new Date(data.deadline).toLocaleString("en-IE", {
          timeZone: "Europe/Dublin",
          weekday: "long",
          day: "numeric",
          month: "long",
          hour: "2-digit",
          minute: "2-digit"
        })
      : ""
  );
</script>

<Heading
  title={`Gameweek ${data.currentGw}`}
  subtitle={deadline ? `Gameweek ${data.nextGw} deadline: ${deadline}` : ""}
/>

<div class="columns">
  {#each data.leagues as league (league.division)}
    <div class="column">
      <Card title={`${divisionNames[league.division]} scores`}>
        {#each league.matches as match, index (match.home)}
          <ScoreRow {...match} href={`/fixtures/${league.division}/${match.gw}/${index + 1}`} />
        {/each}
      </Card>
    </div>
  {/each}
</div>

<div class="columns">
  <div class="column">
    <Card title="League leaders" icon="fa-list-ol">
      {#each data.leagues as { division, leader } (division)}
        {#if leader}
          <a class="line" href={`/league/${division}`}>
            <span>
              <span class="is-block has-text-grey is-size-7">{divisionNames[division]}</span>
              <TeamName entryId={leader.entryId} />
            </span>
            <span>{leader.total} pts</span>
          </a>
        {/if}
      {/each}
    </Card>
  </div>
  <div class="column">
    <Card title="Champions League top three" icon="fa-star">
      {#each data.championsLeague as row (row.entryId)}
        <a class="line" href="/champions-league">
          <TeamName entryId={row.entryId} />
          <span>{row.total} pts</span>
        </a>
      {/each}
    </Card>
  </div>
  <div class="column">
    <Card title="Cup" icon="fa-trophy">
      {#if data.nextCupRound}
        <p>
          <strong>{data.nextCupRound.name}</strong> is in gameweek {data.nextCupRound.gw}, with
          replays in gameweek {data.nextCupRound.replayGw}.
        </p>
        <a href="/cup">See the ties</a>
      {:else}
        <a href="/cup">The cup has been won. See the final</a>
      {/if}
    </Card>
  </div>
</div>

<style>
  .line {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
    padding: 0.5rem 0;
    color: inherit;
  }
  .line > span:last-child {
    white-space: nowrap;
  }
  .line + .line {
    border-top: 1px solid var(--bulma-border-weak);
  }
</style>
