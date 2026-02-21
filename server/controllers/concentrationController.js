import * as concentrationRepository from "../repositories/concentrationRepository.js";

const isPlainObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const DEFAULT_STATE = { total_time_seconds: 0, total_sessions: 0, concentration_scores: [] };

const parseNonNegativeInt = (value) => {
  const n = Number(value);
  return Number.isInteger(n) && n >= 0 ? n : null;
};

const parseScores = (value) => {
  if (!Array.isArray(value)) return [];
  return value
    .map((n) => Number(n))
    .filter((n) => Number.isInteger(n) && n >= 1 && n <= 7);
};

const createOrUpdate = async (c) => {
  const user = c.get("user");
  if (!user?.id) return c.json({ error: "Authentication required" }, 401);

  const body = await c.req.json().catch(() => null);
  if (!isPlainObject(body)) return c.json({ message: "Invalid JSON body" }, 400);

  const total_time_seconds = parseNonNegativeInt(body.total_time_seconds);
  const total_sessions = parseNonNegativeInt(body.total_sessions);
  const concentration_scores = parseScores(body.concentration_scores);

  if (total_time_seconds === null || total_sessions === null) {
    return c.json({ message: "Invalid payload" }, 400);
  }

  const row = await concentrationRepository.upsertUserConcentration({
    userId: Number(user.id),
    total_time_seconds,
    total_sessions,
    concentration_scores,
  });

  return c.json(row);
};

const getCurrent = async (c) => {
  const user = c.get("user");
  if (!user?.id) return c.json({ error: "Authentication required" }, 401);

  const row = await concentrationRepository.findUserConcentration(Number(user.id));
  return c.json(row ?? DEFAULT_STATE);
};

export { createOrUpdate, getCurrent };
