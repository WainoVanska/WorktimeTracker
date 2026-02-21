import { PUBLIC_API_URL } from "$env/static/public";
import { browser } from "$app/environment";

const saveConcentration = (payload) => {
  const url = `${PUBLIC_API_URL}/concentration`;
  const headers = { "Content-Type": "application/json" };

  if (browser) {
    const stored = localStorage.getItem("user");
    if (stored) {
      const user = JSON.parse(stored);
      if (user?.token) headers.Authorization = `Bearer ${user.token}`;
    }
  }

  return fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
  });
};

const getConcentration = () => {
  const url = `${PUBLIC_API_URL}/concentration`;
  const headers = { "Content-Type": "application/json" };

  if (browser) {
    const stored = localStorage.getItem("user");
    if (stored) {
      const user = JSON.parse(stored);
      if (user?.token) headers.Authorization = `Bearer ${user.token}`;
    }
  }

  return fetch(url, { method: "GET", headers });
};

export { saveConcentration, getConcentration };
