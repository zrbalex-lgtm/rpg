import test from "node:test";
import assert from "node:assert/strict";
import { lore } from "../src/themes/solo-lore.js";

const ranks = ["E", "D", "C", "B", "A", "S", "S+", "Monarch"];
test("every built-in skill and the hero have lore for all ranks in ru/de/en", () => {
  for (const id of ["math", "german", "russian", "french", "english", "sport", "creative", "latain", "biology", "history", "hero"]) {
    if (id !== "hero") assert.ok(lore["lore." + id], id);
    for (const r of ranks) {
      const v = lore[`lore.${id}.${r}`];
      assert.equal(v?.length, 3, `${id}.${r}`);
      v.forEach((s) => assert.ok(s.length > 10, `${id}.${r}`));
      assert.ok(!v[1].includes("ß"), `Swiss spelling in ${id}.${r}`);
    }
  }
});
