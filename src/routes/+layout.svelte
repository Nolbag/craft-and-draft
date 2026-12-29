<script lang="ts">
  import "bulma/css/bulma.min.css";
  import "@fortawesome/fontawesome-free/css/fontawesome.min.css";
  import "@fortawesome/fontawesome-free/css/solid.min.css";
  import "../app.css";
  import { refreshAll } from "$app/navigation";
  import Menu from "#lib/ui/Menu.svelte";
  import { onMount } from "svelte";
  import type { LayoutProps } from "./$types";

  let { data, children }: LayoutProps = $props();

  let updated = $derived(
    new Date(data.fetchedAt).toLocaleString("en-IE", {
      timeZone: "Europe/Dublin",
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit"
    })
  );

  onMount(() => {
    // Only the data is refreshed, and only while someone is looking.
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") refreshAll().catch(() => {});
    }, 60_000);
    return () => clearInterval(timer);
  });
</script>

<Menu />

<main class="container px-4 py-5">
  {#if data.stale}
    <p class="notification is-warning" role="status">
      FPL isn't responding, so these are the last scores we have, from {updated}.
    </p>
  {/if}
  {@render children()}
  <footer class="has-text-grey is-size-7 mt-6">Scores from FPL Draft, updated {updated}.</footer>
</main>
