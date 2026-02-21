import postgres from "postgres";

const sql = postgres();

const findUserForLogin = async (email) => {
  const [user] = await sql`
    SELECT id, email, password_hash
    FROM users
    WHERE lower(trim(email)) = lower(trim(${email}))
  `;
  return user;
};

const findUserIdByEmail = async (email) => {
  const [row] = await sql`
    SELECT id
    FROM users
    WHERE lower(trim(email)) = lower(trim(${email}))
  `;
  return row;
};

const createUser = async (email, password_hash) => {
  const result = await sql`
    INSERT INTO users (email, password_hash)
    VALUES (${email}, ${password_hash})
    RETURNING id, email
  `;
  const [newUser] = result;
  return newUser;
};

const updatePasswordHash = async (userId, password_hash) => {
  await sql`
    UPDATE users
    SET password_hash = ${password_hash}
    WHERE id = ${userId}
  `;
};

export { findUserForLogin, findUserIdByEmail, createUser, updatePasswordHash };
