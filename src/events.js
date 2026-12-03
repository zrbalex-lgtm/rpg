import { t, number } from "./i18n.js";
import { stage } from "./progression.js";
import { esc, icon, $ } from "./ui.js";
import { solo } from "./themes/solo.js";
let audioContext;
// The in-game toggle wins; without it, follow the OS reduced-motion setting.
export const reduced = () => {
  const own = localStorage.getItem("hunter.motion");
  if (own === "on" || own === "off") return own === "on";
  return matchMedia("(prefers-reduced-motion: reduce)").matches;
};
// Call directly in the click handler, before the first network await (Safari autoplay).
export function armSound() {
  if (localStorage.getItem("hunter.sound") === "off") return;
  try {
    const C = window.AudioContext || window.webkitAudioContext;
    audioContext ??= new C();
    audioContext.resume().catch(() => {});
  } catch {}
}
export function playSound(major) {
  if (localStorage.getItem("hunter.sound") === "off" || !audioContext) return;
  const ac = audioContext;
  try {
    [...solo.sound.notes, ...(major ? [solo.sound.majorNote] : [])].forEach(
      (freq, i) => {
        const o = ac.createOscillator(),
          g = ac.createGain();
        o.connect(g);
        g.connect(ac.destination);
        o.type = "sine";
        o.frequency.value = freq;
        g.gain.setValueAtTime(0, ac.currentTime + i * 0.1);
        g.gain.linearRampToValueAtTime(0.08, ac.currentTime + i * 0.1 + 0.02);
        g.gain.exponentialRampToValueAtTime(
          0.001,
          ac.currentTime + i * 0.1 + 0.5,
        );
        o.start(ac.currentTime + i * 0.1);
        o.stop(ac.currentTime + i * 0.1 + 0.6);
      },
    );
  } catch {}
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
function pulse(el, cls, ms) {
  if (!el) return;
  const list = cls.split(" ");
  el.classList.remove(...list);
  // Restart the CSS animation even if the class was just removed.
  void el.getBoundingClientRect();
  el.classList.add(...list);
  setTimeout(() => el.classList.remove(...list), ms);
}
function floatText(target, text, major, dy = 0.3) {
  const r = target.getBoundingClientRect();
  const el = document.createElement("div");
  el.className = "float-award" + (major ? " major" : "");
  el.textContent = text;
  el.style.left = r.x + r.width / 2 + "px";
  el.style.top = r.y + r.height * dy + "px";
  document.body.append(el);
  setTimeout(() => el.remove(), 2200);
}
// Energy travels from the skill node into the hero, then the hero reacts.
export async function celebrate(event, major) {
  const p = event.payload || {};
  const hero = $('[data-open="hero"]');
  const node = p.skill ? $(`[data-skill="${p.skill}"]`) : null;
  const label =
    p.delta !== undefined
      ? `${p.delta >= 0 ? "+" : ""}${number(p.delta)} XP`
      : t("unlocked");
  if (reduced() || !hero) {
    if (hero) floatText(hero, label, false);
    return;
  }
  if (node) {
    pulse(node, "node-award", 1500);
    await wait(250);
    const a = node.getBoundingClientRect(),
      b = hero.getBoundingClientRect();
    const dot = document.createElement("i");
    dot.className = "energy-travel";
    document.body.append(dot);
    try {
      await dot.animate(
        [
          { left: a.x + a.width / 2 + "px", top: a.y + a.height / 2 + "px", opacity: 1, transform: "scale(.6)" },
          { left: b.x + b.width / 2 + "px", top: b.y + b.height / 2 + "px", opacity: 1, transform: "scale(2)" },
          { left: b.x + b.width / 2 + "px", top: b.y + b.height / 2 + "px", opacity: 0, transform: "scale(5)" },
        ],
        { duration: 800, easing: "cubic-bezier(.5,0,.75,0)" },
      ).finished;
    } finally {
      dot.remove();
    }
  }
  pulse(hero, major ? "hero-award major" : "hero-award", 1800);
  floatText(hero, label, false);
  if (p.new_level > p.old_level) {
    await wait(700);
    floatText(hero, `${t("level")} ${number(p.new_level)}`, true, 0.62);
  }
  await wait(900);
}
// The connection line draws itself (CSS), then the node and the hero light up.
export async function awakenScene(skillId) {
  const hero = $('[data-open="hero"]');
  const node = $(`[data-skill="${skillId}"]`);
  if (reduced()) {
    if (hero) floatText(hero, t("awakened"), false);
    return;
  }
  pulse(node, "node-award", 1500);
  await wait(1000);
  pulse(hero, "hero-award", 1800);
  if (hero) floatText(hero, t("awakened"), false);
  await wait(900);
}
export function rewardPresentation(e, skillLabel, titleLabel) {
  const p = e.payload;
  const major = p.new_rank !== p.old_rank || p.new_level > p.old_level;
  const title =
    e.kind === "skill_unlocked"
      ? t("unlocked")
      : e.kind === "title_unlocked"
        ? t("titleUp")
        : e.kind === "correction"
          ? t("correction")
          : e.kind === "theme_changed"
            ? t("themeChanged")
            : p.new_rank !== p.old_rank
              ? t("rankUp")
              : p.new_level > p.old_level
                ? t("heroLevel")
                : p.new_skill_level > p.old_skill_level
                  ? t("skillUp")
                  : t("xpAward");
  return {
    major,
    html: `<div class="reward-scene ${major ? "major" : ""}"><div class="reward-rings"></div>${major ? `<div class="reward-character stage-${stage(p.new_level || 1)}" role="img" aria-label="${esc(t("rank." + p.new_rank))}"></div>` : `<div class="reward-glyph">${icon(e.kind === "title_unlocked" ? "star" : e.kind === "skill_unlocked" ? "rune" : "spark")}</div>`}<div class="eyebrow">${t("system")}</div><h2>${title}</h2><strong>${p.delta !== undefined ? `${p.delta >= 0 ? "+" : ""}${number(p.delta)} XP` : p.title ? esc(titleLabel) : esc(skillLabel)}</strong>${p.new_level ? `<p>${t("level")} ${p.old_level} → ${p.new_level} · ${t("rank")} ${p.new_rank}</p>` : ""}${p.new_skill_level > p.old_skill_level ? `<p>${t("skillUp")}: ${p.new_skill_level}</p>` : ""}<button class="primary" id="ack">${t("acceptReward")}</button></div>`,
  };
}
