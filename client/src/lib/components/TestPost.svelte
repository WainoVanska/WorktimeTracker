<script>
  const testPost = async () => {
    const stored = localStorage.getItem("user");
    const user = stored ? JSON.parse(stored) : null;
    const token = user?.token;

    const res = await fetch("http://localhost:8000/concentration", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        total_time_seconds: 10,
        total_sessions: 1,
        concentration_scores: [5],  // must be an array of numbers
      }),
    });

    console.log("concentration test", res.status, await res.text());
  };
</script>

<button type="button" on:click={testPost}>Test concentration POST</button>
