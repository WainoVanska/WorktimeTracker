import postgres from "postgres";

const sql = postgres();

const findAllUsers = async () => {
  return await sql`SELECT id, email, created_at FROM users`;
};

export { findAllUsers };
