<script lang="ts">
  import { afterNavigate } from "$app/navigation";
  import { page } from "$app/state";

  const links = [
    { href: "/league/premier", section: "/league", text: "League" },
    { href: "/fixtures/premier", section: "/fixtures", text: "Fixtures" },
    { href: "/champions-league", section: "/champions-league", text: "Champions League" },
    { href: "/cup", section: "/cup", text: "Cup" },
    { href: "/awards", section: "/awards", text: "Awards" },
    { href: "/market/premier", section: "/market", text: "Market" },
    { href: "/players", section: "/players", text: "Players" },
    { href: "/squads", section: "/squads", text: "Squads" },
    { href: "/draft/premier", section: "/draft", text: "Draft" }
  ];

  let open = $state(false);
  afterNavigate(() => (open = false));
</script>

<nav class="navbar is-primary" aria-label="Main">
  <div class="container">
    <div class="navbar-brand">
      <a class="navbar-item" href="/">
        <span class="icon" aria-hidden="true"><i class="fas fa-trophy"></i></span>
        <strong class="ml-1">Craft &amp; Draft</strong>
      </a>
      <button
        class={["navbar-burger", open && "is-active"]}
        aria-label="Menu"
        aria-expanded={open}
        aria-controls="main-menu"
        onclick={() => (open = !open)}
      >
        <span aria-hidden="true"></span>
        <span aria-hidden="true"></span>
        <span aria-hidden="true"></span>
        <span aria-hidden="true"></span>
      </button>
    </div>
    <div id="main-menu" class={["navbar-menu", open && "is-active"]}>
      <div class="navbar-end">
        {#each links as { href, section, text } (href)}
          <a class={["navbar-item", page.url.pathname.startsWith(section) && "is-active"]} {href}>
            {text}
          </a>
        {/each}
      </div>
    </div>
  </div>
</nav>
