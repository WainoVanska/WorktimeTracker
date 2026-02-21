<script>
  import { useAuthState } from "$lib/states/authState.svelte.js";
  import { login } from "$lib/apis/authApi.js";
  import Timer from "$lib/components/Timer.svelte";
  import { goto } from "$app/navigation";
  import '../app.css';
  
  const auth = useAuthState();
  const user = $derived(auth.user);

  let email = $state("");
  let password = $state("");
  let message = $state("");

  const handleLogin = async (event) => {
    event.preventDefault();
    message = "";
    try {
      await auth.login(email, password);
      email = "";
      password = "";
    } catch (err) {
      message = err.message || "Login failed";
    }
  };

</script>


<main class="page">

  <h1 class="title">Work-time tracking</h1>
  <section class="content">

    {#if !user}
      <form onsubmit={handleLogin}>
        <input type="email" bind:value={email} placeholder="Email" required />
        <input type="password" bind:value={password} placeholder="Password" required />
        <button type="submit">Login</button>
      </form>
      {#if message}<p>{message}</p>{/if}

      <p>Don't have an account?</p>
      <button type="button" onclick={() => goto("/register")}>Register</button>
    {/if}


    <Timer />


  </section>
</main>


<style>
  .page{min-height:100vh;display:grid;grid-template-rows:auto 1fr;justify-items:center;padding:2rem 1rem}
  .title{margin:0 0 1rem;text-align:center;font-size:clamp(2.25rem,4.5vw,3.25rem);font-weight:300;letter-spacing:-0.03em;display:inline-block;padding:.25rem .85rem;border-radius:999px;background:#fff;border:1px solid #e5e7eb;box-shadow:0 10px 25px rgba(0,0,0,.08)}
  .content{place-self:center;width:min(760px,100%);display:flex;flex-direction:column;gap:1rem;align-items:center}
  @media (prefers-color-scheme: dark){.title{background:#a5a5a5;border-color:#1f2937;box-shadow:0 10px 25px rgba(0,0,0,.35)}}
</style>
