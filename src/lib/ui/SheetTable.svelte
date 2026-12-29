<script lang="ts">
  /** Rows of a spreadsheet tab, with the headings first. Null when it couldn't be read. */
  let { rows }: { rows: string[][] | null } = $props();

  let [headings = [], ...body] = $derived(rows ?? []);
</script>

{#if rows}
  <div class="table-container">
    <table class="table">
      <thead>
        <tr>
          {#each headings as heading, column (column)}<th>{heading}</th>{/each}
        </tr>
      </thead>
      <tbody>
        {#each body as row, index (index)}
          <tr>
            {#each headings as heading, column (column)}
              <td>{row[column] || (heading ? "–" : "")}</td>
            {/each}
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
{:else}
  <p>The spreadsheet isn't available right now. Please try again shortly.</p>
{/if}
