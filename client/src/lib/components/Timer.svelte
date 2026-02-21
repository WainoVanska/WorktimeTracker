<script>
  import {useAuthState} from "$lib/states/authState.svelte.js";
  import { useConcentrationState } from "$lib/states/concentrationState.svelte.js";

  const auth = useAuthState();
  const user = $derived(auth.user);
  const concentration = useConcentrationState();

  $effect(() => {
    concentration.setUser(user?.email ?? null);
  });

  let elapsed = $state(0);
  let running = $state(false);
  let timerId = $state();

  const start = () => {
    if (!user) {
      alert("Log in first");
      return;
    }
    if (running) return;
    running = true;
    timerId = setInterval(() => (elapsed += 1), 1000);
  };

  const stop = async () => {
    if (!user) return;
    running = false;
    clearInterval(timerId);

    const rating = sessionRating();
    if (rating === null) { elapsed = 0; return; }

    const nextTotalTimeSeconds = Number($concentration.total_time_seconds || 0) + elapsed;
    const nextTotalSessions = Number($concentration.total_sessions || 0) + 1;
    const nextScores = [
      ...($concentration.concentration_scores || []),
      Number(rating),
    ]
      .map((n) => Number(n))
      .filter((n) => Number.isInteger(n));

    elapsed = 0;

    try {
      concentration.setLocal({
        total_time_seconds: nextTotalTimeSeconds,
        total_sessions: nextTotalSessions,
        concentration_scores: nextScores,
      });

      await concentration.saveRemote({
        total_time_seconds: nextTotalTimeSeconds,
        total_sessions: nextTotalSessions,
        concentration_scores: nextScores,
      });
    } catch (err) {
      console.error("Save crashed:", err);
    }
  };

  const toggle = async () => {
    (running ? await stop() : start());
  };

  const sessionRating = () => {
    while (true) {
      const score = prompt("Rate your concentration this session (1-7):");
      if (score === null) return null;
      const num = Number(score);
      if (Number.isInteger(num) && num >= 1 && num <= 7) return num;
      alert("Invalid score");
    }
  };

  const fmt = (s) => {
    const m = Math.floor(s / 60);
    const ss = (s % 60).toString().padStart(2, "0");
    return `${m}:${ss}`;
  };

  const averageConcentrationScore = () => {
    if (($concentration.concentration_scores || []).length > 0) {
      const sum = ($concentration.concentration_scores || []).reduce((a, b) => a + b, 0);
      return Math.round(sum / ($concentration.concentration_scores || []).length);
    }
  };
</script>

{#if !user}
  

{:else}

  <div class="stats">
    <div class="label">Time</div><div class="value">{fmt(elapsed)}</div>
    <div class="label">Total time worked</div><div class="value">{fmt($concentration.total_time_seconds || 0)}</div>
    {#if ($concentration.concentration_scores || []).length > 0}
      <div class="label">Average concentration score</div><div class="value">{averageConcentrationScore()}</div>
    {/if}
    <div class="label">Total sessions</div><div class="value">{$concentration.total_sessions || 0}</div>
  </div>

  <button type="button" on:click={toggle}>
    {running ? "Finish working" : "Start working"}
  </button>
  
{/if}

<style>
  .stats{display:grid;grid-template-columns:auto auto;gap:.5rem 1rem;align-items:baseline;font-size:1.1rem}
  .label{opacity:.75}
  .value{justify-self:end;font-weight:600}
  @media (max-width: 480px){.stats{grid-template-columns:1fr}.value{justify-self:start}}
</style>
