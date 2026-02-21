import * as authRepository from "../repositories/authRepository.js";
import { hash, verify } from "scrypt";
import * as jwt from "@hono/hono/jwt";
import { JWT_SECRET } from "../middlewares.js";

const isNonEmptyString = (v) => typeof v === "string" && v.trim().length > 0;

const isValidEmail = (email) => {
  if (!isNonEmptyString(email)) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
};

const isReasonablePassword = (password) => isNonEmptyString(password) && password.length >= 8;

const login = async (c) => {
  const body = await c.req.json().catch(() => null);
  const email = body?.email;
  const password = body?.password;
  if (!isValidEmail(email) || !isNonEmptyString(password)) {
    return c.json({ message: "Missing email or password" }, 400);
  }

  const user = await authRepository.findUserForLogin(email);
  if (!user) return c.json({ message: "Invalid credentials" }, 401);

  let isValid = false;
  try {
    isValid = await verify(password, user.password_hash);
  } catch {
    isValid = false;
  }

  if (!isValid && user.password_hash === password) {
    isValid = true;
    try {
      const upgradedHash = await hash(password);
      await authRepository.updatePasswordHash(user.id, upgradedHash);
    } catch (err) {
      console.error("Password hash upgrade failed:", err);
    }
  }

  if (!isValid) return c.json({ message: "Invalid credentials" }, 401);

  const nowSeconds = Math.floor(Date.now() / 1000);
  const tokenPayload = {
    id: user.id,
    email: user.email,
    iat: nowSeconds,
    exp: nowSeconds + 60 * 60,
  };


  const token = await jwt.sign(tokenPayload, JWT_SECRET, "HS256");
  return c.json({ id: user.id, email: user.email, token });
};

const register = async (c) => {
  const body = await c.req.json().catch(() => null);
  const email = body?.email;
  const password = body?.password;

  if (!isValidEmail(email) || !isNonEmptyString(password)) {
    return c.json({ message: "Missing email or password" }, 400);
  }
  if (password.length < 8) {
    return c.json({ message: "The password is too short" }, 400);
  }

  const password_hash = await hash(password);

  if (!password_hash) return c.json({ message: "Missing email or password" }, 400);

  const existingUser = await authRepository.findUserIdByEmail(email);
  if (existingUser) return c.json({ message: "User already exists" }, 409);

  const newUser = await authRepository.createUser(email, password_hash);
  return c.json({ id: newUser.id, email: newUser.email }, 201);
};

export { login, register };
