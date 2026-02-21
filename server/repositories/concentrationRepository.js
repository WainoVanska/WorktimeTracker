import postgres from "postgres";

const sql = postgres();

const upsertUserConcentration = async ({
  userId,
  total_time_seconds,
  total_sessions,
  concentration_scores,
}) => {
  const scores = (Array.isArray(concentration_scores) ? concentration_scores : [])
    .map((n) => Number(n))
    .filter((n) => Number.isInteger(n));

  const scoresLiteral = `{${scores.join(",")}}`; 

  const [row] = await sql`
    INSERT INTO user_concentration (user_id, total_time_seconds, total_sessions, concentration_scores)
    VALUES (${userId}, ${total_time_seconds}, ${total_sessions}, ${sql`${scoresLiteral}::int[]`})
    ON CONFLICT (user_id) DO UPDATE SET
      total_time_seconds = EXCLUDED.total_time_seconds,
      total_sessions = EXCLUDED.total_sessions,
      concentration_scores = EXCLUDED.concentration_scores,
      updated_at = now()
    RETURNING *;
  `;

  return row;
};

const findUserConcentration = async (userId) => {
  const [row] = await sql`
    SELECT *
    FROM user_concentration
    WHERE user_id = ${userId}
    LIMIT 1;
  `;
  return row ?? null;
};

export { upsertUserConcentration, findUserConcentration };
