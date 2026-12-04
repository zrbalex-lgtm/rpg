import { t, number } from "./i18n.js";
import { heroFrame, customArt } from "./themes/heroes.js";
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
// XP reward: a comet with a tail flies from the skill to the hero, circles it once,
// dives into the centre and bursts: flash, rays, shaking and blurred map, slow shockwave.
export async function celebrate(event, major) {
  const p = event.payload || {};
  const hero = $('[data-open="hero"]');
  const label =
    p.delta !== undefined
      ? `${p.delta >= 0 ? "+" : ""}${number(p.delta)} XP`
      : t("unlocked");
  if (reduced() || !hero) {
    if (hero) floatText(hero, label, false);
    return;
  }
  await cometScene(p.skill, major || p.new_level > p.old_level);
  floatText(hero, label, false);
  if (p.new_level > p.old_level) {
    await wait(700);
    floatText(hero, `${t("level")} ${number(p.new_level)}`, true, 0.62);
  }
  await wait(900);
}
async function cometScene(skillId, major) {
  const svg = $("#atlas"),
    world = $("#atlas .world"),
    hero = $('[data-open="hero"]');
  const node = skillId ? $(`[data-skill="${skillId}"]`) : null;
  if (!svg || !world) return;
  const color = node?.style.getPropertyValue("--ink").trim() || "#9fd4ff";
  const m = node && /translate\(([-\d.e]+)[ ,]+([-\d.e]+)\)/.exec(node.getAttribute("transform"));
  const P = m ? { x: +m[1], y: +m[2] } : { x: 0, y: -320 };
  if (node) pulse(node, "node-award", 1500);
  const fx = el("g", { class: "awaken-fx" });
  const defs = el("defs");
  const grad = el("radialGradient", { id: "fx-core" });
  grad.append(
    el("stop", { offset: "0", "stop-color": "#ffffff", "stop-opacity": "1" }),
    el("stop", { offset: ".35", "stop-color": color, "stop-opacity": ".8" }),
    el("stop", { offset: "1", "stop-color": color, "stop-opacity": "0" }),
  );
  defs.append(grad);
  const tail = el("g");
  const head = el("circle", { r: "6", fill: "url(#fx-core)" });
  const sparks = el("g");
  fx.append(defs, tail, head, sparks);
  world.append(fx);
  const parts = [];
  const emit = (x, y, n, speed) => {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2,
        v = speed * (0.3 + Math.random());
      parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, decay: 0.015 + Math.random() * 0.025, r: 0.6 + Math.random() * 1.6 });
    }
  };
  let last = performance.now();
  const drawSparks = () => {
    const now = performance.now(),
      dt = Math.min(48, now - last) / 16.7;
    last = now;
    let html = "";
    for (let i = parts.length - 1; i >= 0; i--) {
      const q = parts[i];
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.vx *= 0.95;
      q.vy *= 0.95;
      q.life -= q.decay * dt;
      if (q.life <= 0) parts.splice(i, 1);
      else html += `<circle cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="${(q.r * q.life).toFixed(2)}" fill="${q.life > 0.55 ? "#fff" : color}" opacity="${q.life.toFixed(2)}"/>`;
    }
    sparks.innerHTML = html;
  };
  // The tail is the head's recent positions, drawn as shrinking, fading dots.
  const trail = [];
  const TAIL = 26;
  const place = (x, y, size) => {
    trail.push({ x, y });
    if (trail.length > TAIL) trail.shift();
    head.setAttribute("cx", x.toFixed(1));
    head.setAttribute("cy", y.toFixed(1));
    head.setAttribute("r", size.toFixed(1));
    tail.innerHTML = trail
      .map((q, i) => {
        const k = (i + 1) / trail.length;
        return `<circle cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="${(size * 0.75 * k).toFixed(2)}" fill="${k > 0.85 ? "#fff" : color}" opacity="${(k * 0.85).toFixed(2)}"/>`;
      })
      .join("");
  };
  // Leg 1: curved flight from the skill to the orbit (quadratic Bezier with a side bend).
  const D = Math.hypot(P.x, P.y) || 1;
  const ux = P.x / D,
    uy = P.y / D;
  const ORBIT = 100;
  const start = { x: P.x - ux * 30, y: P.y - uy * 30 };
  const entryAngle = Math.atan2(uy, ux) + 0.9;
  const entry = { x: Math.cos(entryAngle) * ORBIT, y: Math.sin(entryAngle) * ORBIT };
  const ctrl = { x: (start.x + entry.x) / 2 - uy * D * 0.35, y: (start.y + entry.y) / 2 + ux * D * 0.35 };
  await frames(1100, (k) => {
    const e = k * k * (3 - 2 * k);
    const x = (1 - e) * (1 - e) * start.x + 2 * (1 - e) * e * ctrl.x + e * e * entry.x;
    const y = (1 - e) * (1 - e) * start.y + 2 * (1 - e) * e * ctrl.y + e * e * entry.y;
    place(x, y, 5 + 2 * k);
    if (Math.random() < 0.5) emit(x, y, 1, 0.5);
    drawSparks();
  });
  // Leg 2: one accelerating lap around the hero, then a dive into the centre.
  await frames(1300, (k) => {
    const lap = Math.pow(k, 1.8);
    const a = entryAngle + lap * Math.PI * 2.2;
    const r = ORBIT * (k < 0.78 ? 1 : 1 - (k - 0.78) / 0.22);
    const x = Math.cos(a) * r,
      y = Math.sin(a) * r;
    place(x, y, 7 + 3 * k);
    emit(x, y, 1 + Math.round(k * 3), 0.8 + k * 1.6);
    drawSparks();
  });
  head.remove();
  tail.remove();
  // Burst: flash, rays, shaking blurred map, slow shockwave.
  playSound(true);
  pulse(hero, major ? "hero-award major" : "hero-award", 1800);
  const flash = el("circle", { r: "10", fill: "url(#fx-core)" });
  const rays = el("g", { stroke: "#ffffff", "stroke-linecap": "round" });
  const RAYS = major ? 18 : 12;
  const rayData = Array.from({ length: RAYS }, (_, i) => ({
    a: (i / RAYS) * Math.PI * 2 + Math.random() * 0.2,
    len: 110 + Math.random() * (major ? 170 : 110),
    w: 1.5 + Math.random() * 2.5,
  }));
  const shock = el("circle", { r: "60", fill: "none", stroke: color, "stroke-width": "6" });
  const shock2 = el("circle", { r: "60", fill: "none", stroke: "#ffffff", "stroke-width": "2" });
  fx.insertBefore(shock, sparks);
  fx.insertBefore(shock2, sparks);
  fx.insertBefore(rays, sparks);
  fx.insertBefore(flash, sparks);
  emit(0, 0, major ? 90 : 60, major ? 6 : 4.5);
  const power = major ? 1.4 : 1;
  await frames(major ? 2200 : 1800, (k) => {
    const burst = Math.min(1, k / 0.35);
    const eb = 1 - Math.pow(1 - burst, 3);
    flash.setAttribute("r", (10 + 120 * power * eb).toFixed(1));
    flash.setAttribute("opacity", Math.max(0, 1 - burst).toFixed(2));
    rays.innerHTML = rayData
      .map((r) => {
        const inner = 30 + r.len * eb * 0.35,
          outer = 30 + r.len * eb;
        return `<line x1="${(Math.cos(r.a) * inner).toFixed(1)}" y1="${(Math.sin(r.a) * inner).toFixed(1)}" x2="${(Math.cos(r.a) * outer).toFixed(1)}" y2="${(Math.sin(r.a) * outer).toFixed(1)}" stroke-width="${(r.w * (1 - burst)).toFixed(2)}" opacity="${(1 - burst).toFixed(2)}"/>`;
      })
      .join("");
    // The shockwave keeps expanding and fades slowly over the whole phase.
    const ew = 1 - Math.pow(1 - k, 2.2);
    shock.setAttribute("r", (60 + 340 * power * ew).toFixed(1));
    shock.setAttribute("stroke-width", (6 * (1 - k) + 0.5).toFixed(2));
    shock.setAttribute("opacity", Math.pow(1 - k, 1.4).toFixed(2));
    shock2.setAttribute("r", (60 + 300 * power * ew).toFixed(1));
    shock2.setAttribute("opacity", (0.7 * Math.pow(1 - k, 2)).toFixed(2));
    // Everything shakes and blurs at the moment of merging, then settles.
    const quake = Math.max(0, 1 - k / 0.45);
    const amp = 7 * power * quake * quake;
    svg.style.transform = `translate(${((Math.random() - 0.5) * 2 * amp).toFixed(1)}px,${((Math.random() - 0.5) * 2 * amp).toFixed(1)}px)`;
    svg.style.filter = quake > 0 ? `blur(${(2.6 * power * quake * quake).toFixed(2)}px)` : "";
    drawSparks();
  });
  svg.style.transform = "";
  svg.style.filter = "";
  await frames(400, () => drawSparks());
  fx.remove();
}
// Awakening scene on the map (world coordinates, hero at 0,0):
// 1) a snake-like line crawls from the skill to the hero, 2) coils around it ever faster,
// throwing sparks and blurring, 3) explodes, 4) a fresh pulsing link appears and hardens.
const SVGNS = "http://www.w3.org/2000/svg";
const el = (tag, attrs = {}) => {
  const e = document.createElementNS(SVGNS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  return e;
};
const frames = (ms, fn) =>
  new Promise((done) => {
    const start = performance.now();
    const tick = (now) => {
      const k = Math.min(1, (now - start) / ms);
      fn(k, now - start);
      if (k < 1) requestAnimationFrame(tick);
      else done();
    };
    requestAnimationFrame(tick);
  });
export async function awakenScene(skillId, color = "#88cfff") {
  const hero = $('[data-open="hero"]');
  const node = $(`[data-skill="${skillId}"]`);
  const edge = $(`[data-edge="${skillId}"]`);
  const world = $("#atlas .world");
  const finish = () => {
    edge?.classList.remove("edge-pending");
    edge?.classList.add("edge-fresh");
    setTimeout(() => edge?.classList.remove("edge-fresh"), 2400);
    if (hero) floatText(hero, t("awakened"), false);
  };
  if (reduced() || !node || !world) {
    finish();
    return;
  }
  // Geometry: skill centre P, start on its rim, land on the portal rim.
  const m = /translate\(([-\d.e]+)[ ,]+([-\d.e]+)\)/.exec(node.getAttribute("transform"));
  const P = { x: +m[1], y: +m[2] };
  const D = Math.hypot(P.x, P.y),
    ux = P.x / D,
    uy = P.y / D,
    nx = -uy,
    ny = ux;
  const RING = 84;
  const S = { x: ux * (D - 38), y: uy * (D - 38) };
  const B = { x: ux * RING, y: uy * RING };
  const len = D - 38 - RING;
  // FX layer with an adjustable blur filter.
  const fx = el("g", { class: "awaken-fx" });
  const defs = el("defs");
  const filter = el("filter", { id: "fx-blur", x: "-50%", y: "-50%", width: "200%", height: "200%" });
  const blur = el("feGaussianBlur", { stdDeviation: "0" });
  filter.append(blur);
  defs.append(filter);
  const snake = el("path", { fill: "none", stroke: color, "stroke-width": "3.4", "stroke-linecap": "round", "stroke-linejoin": "round", filter: "url(#fx-blur)" });
  const glowLine = el("path", { fill: "none", stroke: "#ffffff", "stroke-width": "1.2", "stroke-linecap": "round", opacity: ".8", filter: "url(#fx-blur)" });
  const sparks = el("g");
  fx.append(defs, snake, glowLine, sparks);
  world.append(fx);
  const parts = [];
  const emit = (x, y, n, speed, spread = Math.PI * 2, dir = 0) => {
    for (let i = 0; i < n; i++) {
      const a = dir + (Math.random() - 0.5) * spread;
      const v = speed * (0.4 + Math.random() * 0.8);
      parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, decay: 0.012 + Math.random() * 0.02, r: 0.8 + Math.random() * 1.8 });
    }
  };
  let last = performance.now();
  const drawSparks = () => {
    const now = performance.now(),
      dt = Math.min(48, now - last) / 16.7;
    last = now;
    let html = "";
    for (let i = parts.length - 1; i >= 0; i--) {
      const q = parts[i];
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.vx *= 0.96;
      q.vy *= 0.96;
      q.life -= q.decay * dt;
      if (q.life <= 0) parts.splice(i, 1);
      else html += `<circle cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="${(q.r * q.life).toFixed(2)}" fill="${q.life > 0.6 ? "#ffffff" : color}" opacity="${q.life.toFixed(2)}"/>`;
    }
    sparks.innerHTML = html;
  };
  // Point on the wavy line at fraction s (0..1), slithering with time.
  const wave = (s, time, amp) => {
    const env = Math.min(1, s * 5) * Math.min(1, (1 - s) * 5);
    const w = Math.sin((s * len) / 30 - time / 130) * amp * env;
    return { x: S.x + (B.x - S.x) * s + nx * w, y: S.y + (B.y - S.y) * s + ny * w };
  };
  const linePts = (upto, time, amp) => {
    const pts = [];
    const n = Math.max(2, Math.ceil((len * upto) / 5));
    for (let i = 0; i <= n; i++) pts.push(wave((upto * i) / n, time, amp));
    return pts;
  };
  const d = (pts) => "M" + pts.map((p) => p.x.toFixed(1) + " " + p.y.toFixed(1)).join("L");
  pulse(node, "node-award", 1500);
  // Phase 1: slow crawl.
  await frames(1700, (k, time) => {
    const h = Math.pow(k, 1.5);
    const pts = linePts(h, time, 18);
    snake.setAttribute("d", d(pts));
    glowLine.setAttribute("d", d(pts.slice(-6)));
    if (Math.random() < 0.25) emit(pts.at(-1).x, pts.at(-1).y, 1, 0.6);
    drawSparks();
  });
  // Phase 2: coil around the hero, accelerating, sparking and blurring.
  const a0 = Math.atan2(B.y, B.x);
  const turns = 3.2;
  await frames(1600, (k, time) => {
    const line = linePts(1, 1700 + time, 18 * (1 - k));
    const ang = turns * Math.PI * 2 * Math.pow(k, 2.1);
    const coil = [];
    for (let a = 0; a <= ang; a += 0.09) {
      const r = RING - 7 * (a / (turns * Math.PI * 2));
      coil.push({ x: Math.cos(a0 + a) * r, y: Math.sin(a0 + a) * r });
    }
    const pts = line.concat(coil);
    snake.setAttribute("d", d(pts));
    glowLine.setAttribute("d", d(pts.slice(-10)));
    snake.setAttribute("stroke-width", (3.4 + 2.5 * k).toFixed(2));
    blur.setAttribute("stdDeviation", (k * k * 5).toFixed(2));
    const head = pts.at(-1);
    const tangent = a0 + ang + Math.PI / 2;
    emit(head.x, head.y, Math.round(1 + k * 6), 0.8 + 2.4 * k, 1.6, tangent + Math.PI);
    drawSparks();
  });
  // Phase 3: explosion.
  playSound(true);
  const grad = el("radialGradient", { id: "fx-flash" });
  grad.append(
    el("stop", { offset: "0", "stop-color": "#ffffff", "stop-opacity": ".55" }),
    el("stop", { offset: ".55", "stop-color": color, "stop-opacity": ".45" }),
    el("stop", { offset: "1", "stop-color": color, "stop-opacity": "0" }),
  );
  defs.append(grad);
  const flash = el("circle", { r: "74", fill: "url(#fx-flash)", opacity: "1" });
  const wave1 = el("circle", { r: "74", fill: "none", stroke: color, "stroke-width": "10" });
  fx.insertBefore(flash, sparks);
  fx.insertBefore(wave1, sparks);
  emit(0, 0, 70, 5);
  pulse(hero, "hero-award major", 1800);
  await frames(650, (k) => {
    const e = 1 - Math.pow(1 - k, 3);
    snake.setAttribute("opacity", Math.max(0, 1 - k * 3).toFixed(2));
    glowLine.setAttribute("opacity", Math.max(0, 1 - k * 3).toFixed(2));
    blur.setAttribute("stdDeviation", (5 + 10 * k).toFixed(2));
    flash.setAttribute("r", (74 + 50 * e).toFixed(1));
    flash.setAttribute("opacity", (1 - k).toFixed(2));
    wave1.setAttribute("r", (74 + 150 * e).toFixed(1));
    wave1.setAttribute("stroke-width", (10 * (1 - k) + 0.5).toFixed(2));
    wave1.setAttribute("opacity", (1 - k).toFixed(2));
    drawSparks();
  });
  // Phase 4: the fresh link pulses and hardens; leftover sparks fade out.
  finish();
  await frames(900, () => drawSparks());
  fx.remove();
}
function rewardCharacter(profile, level, label) {
  const f = heroFrame(profile?.hero_art, level, customArt(profile?.artwork));
  if (f.sprite && !f.builtin)
    return `<div class="reward-character" role="img" aria-label="${esc(label)}" style="background:url('${f.sprite}') ${f.count > 1 ? (f.index / (f.count - 1)) * 100 : 0}% 100% / ${f.count * 100}% 100% no-repeat"></div>`;
  return f.sprite
    ? `<div class="reward-character stage-${f.index}" role="img" aria-label="${esc(label)}"></div>`
    : `<div class="reward-character" role="img" aria-label="${esc(label)}" style="background:url('${esc(f.src)}') center bottom / contain no-repeat"></div>`;
}
export function rewardPresentation(e, skillLabel, titleLabel, profile) {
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
    html: `<div class="reward-scene ${major ? "major" : ""}"><div class="reward-rings"></div>${major ? rewardCharacter(profile, p.new_level || 1, t("rank." + p.new_rank)) : `<div class="reward-glyph">${icon(e.kind === "title_unlocked" ? "star" : e.kind === "skill_unlocked" ? "rune" : "spark")}</div>`}<div class="eyebrow">${t("system")}</div><h2>${title}</h2><strong>${p.delta !== undefined ? `${p.delta >= 0 ? "+" : ""}${number(p.delta)} XP` : p.title ? esc(titleLabel) : esc(skillLabel)}</strong>${p.new_level ? `<p>${t("level")} ${p.old_level} → ${p.new_level} · ${t("rank")} ${p.new_rank}</p>` : ""}${p.new_skill_level > p.old_skill_level ? `<p>${t("skillUp")}: ${p.new_skill_level}</p>` : ""}<button class="primary" id="ack">${t("acceptReward")}</button></div>`,
  };
}
