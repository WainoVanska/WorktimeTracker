import { browser } from "$app/environment";
import { writable } from "svelte/store";
import * as concentrationApi from "$lib/apis/concentrationApi.js";

const CONCENTRATION_KEY_PREFIX = "concentration";
const DEFAULT_STATE = {
  total_time_seconds: 0,
  total_sessions: 0,
  concentration_scores: [],
};

const safeParseJson = (raw) => {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

const keyFor = (userKey) =>
  userKey ? `${CONCENTRATION_KEY_PREFIX}:${userKey}` : `${CONCENTRATION_KEY_PREFIX}:anon`;

const getCurrentUserKey = () => {
  if (!browser) return null;
  const stored = localStorage.getItem("user");
  const user = stored ? safeParseJson(stored) : null;
  return user?.email ?? null;
};

const loadForUser = (userKey) => {
  if (!browser) return { ...DEFAULT_STATE };
  const stored = localStorage.getItem(keyFor(userKey));
  return stored ? safeParseJson(stored) ?? { ...DEFAULT_STATE } : { ...DEFAULT_STATE };
};

const createConcentrationState = () => {
  let activeUserKey = getCurrentUserKey();
  const { subscribe, set, update } = writable(loadForUser(activeUserKey));

  const persist = (value) => {
    if (browser) {
      localStorage.setItem(keyFor(activeUserKey), JSON.stringify(value));
    }
  };

  return {
    subscribe,
    setUser: (userKey) => {
      activeUserKey = userKey ?? null;
      const blank = { ...DEFAULT_STATE };
      set(blank);
      persist(blank);
      if (activeUserKey) {
        concentrationApi.getConcentration()
          .then((res) => (res.ok ? res.json() : null))
          .then((data) => {
            if (!data) return;
            set(data);
            persist(data);
          })
          .catch(() => {});
      }
    },
    reset: () => {
      const next = { ...DEFAULT_STATE };
      set(next);
      if (browser) localStorage.removeItem(keyFor(activeUserKey));
    },
    setLocal: (payload) => {
      update((curr) => {
        const next = { ...curr, ...payload };
        persist(next);
        return next;
      });
    },
    saveRemote: async (payload) => {
      const res = await concentrationApi.saveConcentration(payload);
      if (!res.ok) {
        const err = await res.text().catch(() => "Save failed");
        throw new Error(err);
      }
      const data = await res.json();
      set(data);
      persist(data);
      return data;
    },
  };
};

const concentrationState = createConcentrationState();

const useConcentrationState = () => concentrationState;

export { useConcentrationState, concentrationState };
