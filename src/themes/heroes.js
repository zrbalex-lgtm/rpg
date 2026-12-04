// Hero image sets. A profile picks one via profiles.hero_art (admin → Profiles).
// Sprite sets: one image with 3 stages side by side (70×140 each), stage by level.
// Frame sets: separate images, each used from its `from` level upward.
import { stage } from "../progression.js";

export const heroArts = {
  hunter: {
    names: { ru: "Охотник (стандартный)", de: "Hunter (Standard)", en: "Hunter (default)" },
    sprite: "assets/hunter-evolution.webp",
  },
};

export function heroFrame(art, level) {
  const a = heroArts[art] || heroArts.hunter;
  if (a.sprite) return { sprite: a.sprite, index: stage(level) };
  const f = [...a.frames].reverse().find((x) => level >= x.from) || a.frames[0];
  return { src: f.src };
}
