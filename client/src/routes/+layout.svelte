<script>
  import { useAuthState } from "$lib/states/authState.svelte.js";
  import '../app.css';

  const auth = useAuthState();
  const user = $derived(auth.user);
  const logout = () => auth.logout();
</script>

<style>
  :global(html, body) {
    background: grey;
    color: black;
  }
  .userbar{display:flex;align-items:center;gap:.5rem;font-size:1.05rem;font-weight:600;padding:.4rem .75rem;border-radius:999px;background:#a5a5a5;border:1px solid rgba(0,0,0,.12);width:fit-content}
</style>

{#if user}
  <div class="userbar">
    Logged in as {user.email}
    <button on:click={logout}>Logout</button>
  </div>
{/if}




<slot />
