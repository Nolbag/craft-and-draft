<script lang="ts">
  import { divisionNames } from "#lib/season.js";
  import { divisions, type Division } from "#lib/types/fpl-types.js";

  let { section, current }: { section: string; current: Division } = $props();
</script>

<nav class="tabs is-toggle" aria-label="League">
  <ul>
    {#each divisions as division (division)}
      <li class={{ "is-active": division === current }}>
        <a
          href={`/${section}/${division}`}
          aria-current={division === current ? "page" : undefined}
        >
          {divisionNames[division]}
        </a>
      </li>
    {/each}
  </ul>
</nav>
