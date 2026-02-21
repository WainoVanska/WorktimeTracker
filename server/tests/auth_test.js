import { assertEquals, assert } from "jsr:@std/assert@1.0.14";
import { getApp, truncateDb, makeJsonRequest, json } from "./testUtils.js";

Deno.test({
  name: "auth: register + login succeed",
  sanitizeOps: false,
  sanitizeResources: false,
  fn: async () => {
  await truncateDb();
  const app = await getApp();

  const email = "user@example.com";
  const password = "password123";

  const registerRes = await app.fetch(
    makeJsonRequest("/register", { method: "POST", body: { email, password } }),
  );
  assertEquals(registerRes.status, 201);

  const loginRes = await app.fetch(
    makeJsonRequest("/login", { method: "POST", body: { email, password } }),
  );
  assertEquals(loginRes.status, 200);
  const body = await json(loginRes);
  assert(body.token);
  assertEquals(body.email, email);
  assertEquals(body.id, 1);
  },
});

Deno.test({
  name: "auth: register rejects too short password",
  sanitizeOps: false,
  sanitizeResources: false,
  fn: async () => {
  await truncateDb();
  const app = await getApp();

  const registerRes = await app.fetch(
    makeJsonRequest("/register", {
      method: "POST",
      body: { email: "a@b.com", password: "short" },
    }),
  );
  assertEquals(registerRes.status, 400);
  const body = await json(registerRes);
  assertEquals(body.message, "The password is too short");
  },
});

Deno.test({
  name: "auth: login rejects wrong password",
  sanitizeOps: false,
  sanitizeResources: false,
  fn: async () => {
  await truncateDb();
  const app = await getApp();

  const email = "user@example.com";
  const password = "password123";

  await app.fetch(
    makeJsonRequest("/register", { method: "POST", body: { email, password } }),
  );

  const loginRes = await app.fetch(
    makeJsonRequest("/login", { method: "POST", body: { email, password: "wrongpass" } }),
  );
  assertEquals(loginRes.status, 401);
  },
});
