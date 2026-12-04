// Hero image sets. Built-in sets live in the repo; a profile can also have its own
// artwork stored on the server (profile_artwork), which then takes precedence.
// Sprite images hold the stages side by side, left to right, each frame 1:2 (70×140 in the portal).
import { stage } from "../progression.js";

export const heroArts = {
  hunter: {
    names: { ru: "Охотник (стандартный)", de: "Hunter (Standard)", en: "Hunter (default)" },
    sprite: "assets/hunter-evolution.webp",
  },
};

// Server artwork loaded in this page session: version -> object URL.
const loaded = new Map();
const pending = new Map();
export function customArt(meta) {
  const url = meta && loaded.get(meta.version);
  return url ? { url, levels: meta.levels } : null;
}
// Loads a profile's artwork once per version; resolves true when it became available.
export function loadArtwork(meta, fetcher) {
  if (!meta || loaded.has(meta.version)) return Promise.resolve(false);
  if (!pending.has(meta.version))
    pending.set(
      meta.version,
      fetcher()
        .then((a) => {
          if (!a?.data) return false;
          const bin = atob(a.data);
          const bytes = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
          loaded.set(meta.version, URL.createObjectURL(new Blob([bytes], { type: a.mime })));
          return true;
        })
        .catch(() => false)
        .finally(() => pending.delete(meta.version)),
    );
  return pending.get(meta.version);
}

export function heroFrame(art, level, custom) {
  if (custom) {
    const n = custom.levels.length;
    const index = Math.max(0, custom.levels.filter((l) => level >= l).length - 1);
    return { sprite: custom.url, index, count: n };
  }
  const a = heroArts[art] || heroArts.hunter;
  if (a.sprite) return { sprite: a.sprite, index: stage(level), count: 3, builtin: true };
  const f = [...a.frames].reverse().find((x) => level >= x.from) || a.frames[0];
  return { src: f.src };
}
