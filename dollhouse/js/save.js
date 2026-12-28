import { SAVE_KEY, SAVE_VERSION, DEFAULT_AVATAR } from "./data.js";

export function defaultSave() {
  return {
    version: SAVE_VERSION,
    started: false,
    avatar: { ...DEFAULT_AVATAR },
    planet: "land",
    currentHouse: "small",
    unlocked: ["small"],
    stars: 0,
    points: 0,
    earned: { small: [], medium: [], grand: [] },
    layouts: { small: [], medium: [], grand: [] },
    avatarPos: {
      small: { x: -1.5, z: 0.35, rot: 0.3, floor: 0 },
      medium: { x: -1.8, z: 0.5, rot: 0.3, floor: 0 },
      grand: { x: -2.4, z: 0.6, rot: 0.3, floor: 0 }
    },
    muted: false,
    seenUnlock: { medium: false, grand: false }
  };
}

export function loadSave() {
  const base = defaultSave();
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return base;
    const data = JSON.parse(raw);
    if (!data || typeof data !== "object") return base;
    const points = typeof data.points === "number" ? data.points : (typeof data.stars === "number" ? data.stars : 0);
    return {
      ...base,
      ...data,
      points,
      stars: points,
      avatar: { ...base.avatar, ...(data.avatar || {}) },
      unlocked: Array.isArray(data.unlocked) ? data.unlocked : base.unlocked,
      earned: { ...base.earned, ...(data.earned || {}) },
      layouts: { ...base.layouts, ...(data.layouts || {}) },
      avatarPos: { ...base.avatarPos, ...(data.avatarPos || {}) },
      seenUnlock: { ...base.seenUnlock, ...(data.seenUnlock || {}) }
    };
  } catch (e) {
    return base;
  }
}

export function writeSave(state) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch (e) {}
}
