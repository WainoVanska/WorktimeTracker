import { Hono } from "@hono/hono";
import { cors } from "@hono/hono/cors";
import { logger } from "@hono/hono/logger";
import * as authController from "./controllers/authController.js";
import * as concentrationController from "./controllers/concentrationController.js";
import * as middlewares from "./middlewares.js";

const app = new Hono();

app.use("/*", cors({
  origin: ["https://worktimetracker2.wainovanska.deno.net"],
  allowHeaders: ["Content-Type", "Authorization"],
  allowMethods: ["GET", "POST", "OPTIONS"],
  maxAge: 86400,
}));

app.use("/*", logger());

app.get("/", (c) => c.json({ status: "ok" }));

app.post("/login", authController.login);
app.post("/register", authController.register);
app.get("/concentration", middlewares.authenticate, concentrationController.getCurrent);
app.post("/concentration", middlewares.authenticate, concentrationController.createOrUpdate);



export default app;
