<script lang="ts">
  import { page } from "$app/state";
</script>

<svelte:head><title>Something went wrong | Craft & Draft</title></svelte:head>

<section class="section has-text-centered">
  <h1 class="title">{page.status === 404 ? "Page not found" : "Something went wrong"}</h1>
  <p class="mb-5">{page.error?.message}</p>
  <a class="button is-link" href="/">Go to the home page</a>
</section>
