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
    earned: { small: [], medium: [], grand: [] },
    layouts: { small: [], medium: [], grand: [] },
    avatarPos: {
      small: { x: -1.4, z: 0.6, rot: 0.3, floor: 0 },
      medium: { x: -2.4, z: 0.6, rot: 0.3, floor: 0 },
      grand: { x: -3.2, z: 0.8, rot: 0.3, floor: 0 }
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
    return {
      ...base,
      ...data,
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
