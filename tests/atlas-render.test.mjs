import test from "node:test";
import assert from "node:assert/strict";
import { atlas } from "../src/atlas.js";
import { setLanguage } from "../src/i18n.js";

// Minimal DOM stub: enough for atlas() to build its SVG markup.
function stubDOM() {
  const world = { innerHTML: "" };
  const svg = {
    querySelector: () => world,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 800, height: 600 }),
    setAttribute() {},
    parentElement: { style: { setProperty() {} } },
  };
  globalThis.document = {
    querySelector: () => svg,
    querySelectorAll: () => [],
  };
  globalThis.ResizeObserver = class {
    observe() {}
    disconnect() {}
  };
  return world;
}
const state = {
  xp: 40,
  rules: { hero_step: 150, hero_max: 100, skill_step: 100, skill_max: 100 },
  profile: { name: "Test" },
  skills: [
    { id: "math", icon: "number", color: "#88cfff", xp: 40, unlocked_at: "x", awakened_at: "x" },
    { id: "english", icon: "compass", color: "#88ffcc", xp: 0, unlocked_at: "x", awakened_at: null },
    { id: "german", icon: "rune", color: "#aa88ff", xp: 0, unlocked_at: null },
  ],
  tasks: [
    { skill_id: "math", accepted_x: 0, y: 8 },
    { skill_id: "math", accepted_x: 8, y: 8 },
  ],
};
test("atlas renders overview and an expanded skill without throwing", () => {
  setLanguage("ru");
  for (const selected of [null, "math"]) {
    const world = stubDOM();
    atlas(state, selected, {}, () => {});
    assert.match(world.innerHTML, /task-badge/);
    if (selected) assert.match(world.innerHTML, /Задания \(1\)/);
  }
});
test("only awakened skills connect to the hero; unlocked ones float dormant", () => {
  const world = stubDOM();
  atlas(state, null, {}, () => {});
  assert.match(world.innerHTML, /data-skill="math" data-state="awake"/);
  assert.match(world.innerHTML, /data-skill="english" data-state="dormant"/);
  assert.match(world.innerHTML, /data-skill="german" data-state="sealed"/);
  // One hero edge for the single awake skill.
  assert.equal((world.innerHTML.match(/<path class="map-edge" stroke="[^"]+" d="M0 0 L/g) || []).length, 1);
});
