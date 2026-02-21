import { assertEquals, assert } from "jsr:@std/assert@1.0.14";
import { getApp, truncateDb, makeJsonRequest, json } from "./testUtils.js";

const registerAndLogin = async (app, { email, password }) => {
  const registerRes = await app.fetch(
    makeJsonRequest("/register", { method: "POST", body: { email, password } }),
  );
  assertEquals(registerRes.status, 201);

  const loginRes = await app.fetch(
    makeJsonRequest("/login", { method: "POST", body: { email, password } }),
  );
  assertEquals(loginRes.status, 200);
  const body = await json(loginRes);
  return body.token;
};

Deno.test({
  name: "concentration: rejects missing auth",
  sanitizeOps: false,
  sanitizeResources: false,
  fn: async () => {
  await truncateDb();
  const app = await getApp();

  const res = await app.fetch(
    makeJsonRequest("/concentration", {
      method: "POST",
      body: { total_time_seconds: 10, total_sessions: 1, concentration_scores: [5] },
    }),
  );
  assertEquals(res.status, 401);
  },
});

Deno.test({
  name: "concentration: creates/updates for token user; ignores body userId",
  sanitizeOps: false,
  sanitizeResources: false,
  fn: async () => {
  await truncateDb();
  const app = await getApp();

  const token = await registerAndLogin(app, {
    email: "user@example.com",
    password: "password123",
  });

  const res = await app.fetch(
    makeJsonRequest("/concentration", {
      method: "POST",
      token,
      body: {
        userId: 999,
        total_time_seconds: 120,
        total_sessions: 2,
        concentration_scores: [7, 3],
      },
    }),
  );
  assertEquals(res.status, 200);
  const body = await json(res);

  assertEquals(body.user_id, 1);
  assertEquals(body.total_time_seconds, 120);
  assertEquals(body.total_sessions, 2);
  assert(Array.isArray(body.concentration_scores));
  },
});

Deno.test({
  name: "concentration: rejects invalid payload",
  sanitizeOps: false,
  sanitizeResources: false,
  fn: async () => {
  await truncateDb();
  const app = await getApp();

  const token = await registerAndLogin(app, {
    email: "user@example.com",
    password: "password123",
  });

  const res = await app.fetch(
    makeJsonRequest("/concentration", {
      method: "POST",
      token,
      body: {
        total_time_seconds: -1,
        total_sessions: "nope",
        concentration_scores: ["x"],
      },
    }),
  );
  assertEquals(res.status, 400);
  },
});
