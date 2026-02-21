import postgres from "postgres";

const BASE_URL = "http://localhost";

const makeJsonRequest = (path, { method = "GET", token, body } = {}) => {
  const headers = new Headers();
  if (body !== undefined) headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);

  return new Request(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
};

const truncateDb = async () => {
  const sql = postgres();
  try {
    await sql`TRUNCATE TABLE user_concentration, users RESTART IDENTITY CASCADE`;
  } finally {
    await sql.end({ timeout: 5 });
  }
};

const getApp = async () => {
  if (!Deno.env.get("JWT_SECRET")) {
    Deno.env.set("JWT_SECRET", "test_secret_test_secret_test_secret_32chars");
  }
  const mod = await import(`../app.js?ts=${Date.now()}`);
  return mod.default;
};

const json = async (res) => {
  const text = await res.text();
  try {
    return text ? JSON.parse(text) : null;
  } catch {
    return text;
  }
};

export { getApp, truncateDb, makeJsonRequest, json };

