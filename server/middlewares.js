import * as jwt from "@hono/hono/jwt";

const JWT_SECRET = Deno.env.get("JWT_SECRET");
if (!JWT_SECRET || JWT_SECRET.length < 32) {
  throw new Error(
    "JWT_SECRET env var is missing/too short (set JWT_SECRET to a long random string, e.g. 32+ chars).",
  );
}
const JWT_ALG = "HS256";

const authenticate = async (c, next) => {
  const authHeader = c.req.header("Authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return c.json({ error: "Missing or invalid authorization header" }, 401);
  }

  const token = authHeader.substring(7);

  try {
    const payload = await jwt.verify(token, JWT_SECRET, JWT_ALG);
    c.set("user", payload);
    await next();
  } catch (error) {
    console.error("JWT verification failed:", error);
    return c.json({ error: "Invalid token" }, 401);
  }
};

export { authenticate, JWT_SECRET, JWT_ALG };
