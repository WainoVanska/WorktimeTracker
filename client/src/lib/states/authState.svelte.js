import * as authApi from "$lib/apis/authApi.js";
import { browser } from "$app/environment";

const USER_KEY = "user";
let user = $state(null);

if (browser) {
  const stored = localStorage.getItem(USER_KEY);
  if (stored) user = JSON.parse(stored);
}

const useAuthState = () => ({
  get user() { return user; },
  login: async (email, password) => {
    const res = await authApi.login({ email, password });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.error || body.message || "Login failed");
    }
    const data = await res.json();
    user = data;
    localStorage.setItem(USER_KEY, JSON.stringify(data));
    return data;
  },
  register: async (email, password) => {
    const res = await authApi.register({ email, password });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.error || body.message || "Registration failed");
    }
    return await res.json();
  },
  logout: () => { user = null; localStorage.removeItem(USER_KEY); },
});

export { useAuthState };
