import { PUBLIC_API_URL } from "$env/static/public";
console.log("PUBLIC_API_URL:", PUBLIC_API_URL);

const login = (credentials) =>
  fetch(`${PUBLIC_API_URL}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
  });

const register = (credentials) =>
  fetch(`${PUBLIC_API_URL}/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
  });

export { login, register };
