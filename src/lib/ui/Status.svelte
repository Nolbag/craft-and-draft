<script lang="ts">
  import type { MatchStatus } from "#lib/types/fpl-types.js";

  let { status }: { status: MatchStatus } = $props();

  const text = { scheduled: "To play", live: "Live", finished: "Full time" };
</script>

<span class={["tag", status === "live" ? "is-danger" : "is-light"]}>{text[status]}</span>
