import { esc, icon } from "./ui.js";
import { t, name, skillName, number, dictionaries, lang } from "./i18n.js";
import { progress, rank, ranks } from "./progression.js";
import { heroFrame, customArt } from "./themes/heroes.js";

export function milestones(level, cap) {
  return [
    [rank(level), level],
    ...ranks.filter(([, n]) => n > level && n <= cap).slice(0, 3),
  ];
}
// Tasks the player can still submit: not fully accepted and not waiting for review.
export const openTasks = (state, skillId) =>
  state.tasks.filter(
    (task) =>
      task.skill_id === skillId &&
      task.accepted_x < task.y &&
      task.latest?.status !== "pending",
  ).length;
// Random starfield tiles (seeded, so the sky looks the same on every visit).
// Large, mutually non-aligned tile sizes hide the repetition.
const STAR_LAYERS = [
  { depth: 0.06, w: 1031, h: 977, count: 340, r: [0.55, 1.15], seed: 7, colors: ["#8fa3c4", "#7f8fb8", "#a3a9c9"] },
  { depth: 0.18, w: 1283, h: 1201, count: 170, r: [0.8, 1.7], seed: 19, colors: ["#aec8dc", "#a6adcf", "#c4d4f2"] },
  { depth: 0.38, w: 1543, h: 1427, count: 70, r: [1.1, 2.6], seed: 43, colors: ["#e3eeff", "#d6c9ff", "#bfe2ff", "#fff1d6"] },
];
const tileCache = {};
function starTile(l) {
  if (tileCache[l.seed]) return tileCache[l.seed];
  let x = l.seed;
  // Mulberry32 PRNG.
  const rnd = () => {
    x |= 0;
    x = (x + 0x6d2b79f5) | 0;
    let t = Math.imul(x ^ (x >>> 15), 1 | x);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  let dots = "",
    lastX = 0,
    lastY = 0;
  for (let i = 0; i < l.count; i++) {
    // Skewed sizes: many faint specks, few bright stars; occasional loose clusters.
    const big = Math.pow(rnd(), 3);
    const r = l.r[0] + (l.r[1] - l.r[0]) * big;
    const a = 0.5 + 0.5 * Math.pow(rnd(), 0.6);
    let cx = rnd() * l.w,
      cy = rnd() * l.h;
    if (rnd() < 0.18 && i > 0) {
      cx = (cx * 0.15 + lastX * 0.85 + (rnd() - 0.5) * 60 + l.w) % l.w;
      cy = (cy * 0.15 + lastY * 0.85 + (rnd() - 0.5) * 60 + l.h) % l.h;
    }
    lastX = cx;
    lastY = cy;
    const c = l.colors[Math.floor(rnd() * l.colors.length)];
    dots += `<circle cx='${cx.toFixed(1)}' cy='${cy.toFixed(1)}' r='${r.toFixed(2)}' fill='${c}' fill-opacity='${a.toFixed(2)}'/>`;
    if (r > l.r[1] * 0.75)
      dots += `<circle cx='${cx.toFixed(1)}' cy='${cy.toFixed(1)}' r='${(r * 3).toFixed(1)}' fill='${c}' fill-opacity='.12'/>`;
  }
  const svgText = `<svg xmlns='http://www.w3.org/2000/svg' width='${l.w}' height='${l.h}'>${dots}</svg>`;
  return (tileCache[l.seed] = `url("data:image/svg+xml,${encodeURIComponent(svgText)}")`);
}
// Active title, or the rank title when none is chosen.
function heroTitle(state, level) {
  const k = state.profile.active_title;
  if (!k) return t("rank." + rank(level));
  const rw = state.rewards?.find((r) => "reward:" + r.id === k);
  return rw ? name(rw) : t(k);
}
// Theme lore for a skill (or one of its rank steps); empty when the theme has none.
export function skillLore(skill, r) {
  const key = "lore." + skill.id + (r ? "." + r : "");
  return dictionaries[lang][key] || "";
}
// Visible hero layers per rank index (E=0 … Monarch=7); intensity grows within a rank.
const auraColors = ["#4f8cff", "#4f8cff", "#59d0ff", "#6fb7ff", "#8f7bff", "#a46bff", "#b45cff", "#c08bff"];
function heroLayers(level) {
  const r = ranks.findIndex(([k]) => k === rank(level));
  const start = ranks[r][1],
    next = ranks[r + 1]?.[1] ?? start + 1;
  const within = Math.min(1, (level - start) / Math.max(1, next - start));
  const c = auraColors[r];
  const glow = (0.4 + 0.06 * r + 0.2 * within).toFixed(2);
  let back = "",
    front = "";
  if (r >= 1)
    back += `<radialGradient id="hero-aura"><stop offset=".3" stop-color="${c}" stop-opacity=".08"/><stop offset=".72" stop-color="${c}" stop-opacity=".75"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>
      <circle class="hero-aura" cy="6" r="58" fill="url(#hero-aura)" opacity="${glow}"/>
      <ellipse cx="0" cy="58" rx="${26 + 8 * within}" ry="7" fill="${c}" opacity=".55" style="filter:blur(3px)"/>`;
  if (r >= 2) {
    back += `<g class="hero-spin" opacity=".8"><circle r="52" fill="none" stroke="${c}" stroke-width="1.2" stroke-dasharray="1 5 6 5"/></g>`;
    back += `<g class="hero-orbit">${Array.from({ length: 4 + r }, (_, i) => {
      const a = (i / (4 + r)) * Math.PI * 2;
      return `<circle cx="${(46 * Math.cos(a)).toFixed(1)}" cy="${(46 * Math.sin(a)).toFixed(1)}" r="${i % 2 ? 1.2 : 1.8}" fill="${c}"/>`;
    }).join("")}</g>`;
  }
  if (r >= 3)
    front += `<g class="hero-spin-rev"><circle r="83" fill="none" stroke="${c}" stroke-width="1.4" stroke-dasharray="2 9" opacity=".8"/>${[0, 1, 2, 3].map((i) => `<path transform="rotate(${i * 90 + 45}) translate(0 -83)" d="M0 -4 3 0 0 4 -3 0z" fill="${c}"/>`).join("")}</g>`;
  if (r >= 5)
    front += `<g class="hero-bolts" stroke="#e3d4ff" stroke-width="2.2" fill="none" stroke-linejoin="round">${[20, 140, 260].map((d) => `<path transform="rotate(${d})" d="M0 -76 5 -84 -1 -88 6 -97"/>`).join("")}</g>`;
  if (r >= 7)
    front += `<path class="hero-crown" d="M-20 -86 -14 -100 -7 -90 0 -104 7 -90 14 -100 20 -86z" fill="#f2d98a" stroke="#fff3c4" stroke-width="1"/>`;
  return { back, front, ring: r >= 1 ? c : null };
}
export function branchTitle(skill, r) {
  const key = "branch." + skill.id + "." + r;
  return (
    dictionaries[lang][key] ||
    (skill.id === "math" ? t("rank." + r) : name(skill) + " · " + r)
  );
}
export function atlas(state, selected, camera, action) {
  const svg = document.querySelector("#atlas");
  const world = svg.querySelector(".world");
  const points = [];
  const radius = Math.max(235, state.skills.length * 31);
  const heroLevel = progress(
    state.xp,
    state.rules.hero_step,
    state.rules.hero_max,
  ).level;
  const glyph = (key, size) =>
    `<g transform="translate(${-size / 2} ${-size / 2}) scale(${size / 24})">${icon(key).replace("<svg ", '<svg width="24" height="24" ')}</g>`;
  function node(x, y, label, content, attrs) {
    return `<g class="atlas-node" transform="translate(${x} ${y})" tabindex="0" role="button" aria-label="${esc(label)}" ${attrs}><title>${esc(label)}</title>${content}</g>`;
  }
  const ring = (r) =>
    `<circle class="medal" r="${r}"/><circle class="rim" r="${r - 5}"/>`;
  // Two layers instead of paint-order: a dark halo below, light text on top.
  // Some Safari versions ignore paint-order and draw the stroke over the letters.
  const label = (str, y, sub = false) => {
    const cls = sub ? " sub" : "";
    return (
      `<text y="${y}" class="map-halo${cls}" aria-hidden="true">${esc(str)}</text>` +
      `<text y="${y}" class="map-label${cls}" fill="${sub ? "#a9b8d4" : "#eaf3ff"}">${esc(str)}</text>`
    );
  };
  let edges = "",
    nodes = "";
  const overview = [];
  for (const [i, s] of state.skills.entries()) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / state.skills.length;
    const dx = Math.cos(a),
      dy = Math.sin(a);
    const x = radius * dx,
      y = radius * dy;
    overview.push({ x, y });
    const p = progress(s.xp, state.rules.skill_step, state.rules.skill_max);
    const open = openTasks(state, s.id);
    const color = /^#[0-9a-f]{6}$/i.test(s.color) ? s.color : "#88cfff";
    // sealed: condition not met; dormant: unlocked but not yet awakened; awake: connected to the hero.
    const status = !s.unlocked_at ? "sealed" : s.awakened_at ? "awake" : "dormant";
    if (status === "awake")
      edges +=
        camera.awakening === s.id
          ? `<path class="map-edge edge-pending" data-edge="${esc(s.id)}" stroke="${color}" d="M0 0 L${x} ${y}"/>`
          : `<path class="map-edge" stroke="${color}" d="M0 0 L${x} ${y}"/>`;
    const content =
      ring(35) +
      glyph(s.icon, 29) +
      label(name(s), 56) +
      label(
        status === "awake"
          ? rank(p.level) + " · " + t("level") + " " + number(p.level)
          : t(status === "dormant" ? "dormant" : "locked"),
        74,
        true,
      ) +
      (status !== "sealed" && open
        ? `<g class="task-badge" transform="translate(27 -27)"><circle r="13"/><text y="5">${number(open)}</text></g>`
        : "");
    nodes += node(
      x,
      y,
      skillName(s),
      status === "dormant"
        ? `<g class="bob" style="animation-delay:${(-i * 0.7).toFixed(1)}s">${content}</g>`
        : content,
      `data-skill="${esc(s.id)}" data-state="${status}" style="--ink:${color}"`,
    );
    if (selected !== s.id || status !== "awake") continue;
    points.push({ x, y });
    let prev = { x, y };
    milestones(p.level, state.rules.skill_max).forEach(([r, n], j) => {
      const depth = j + 1,
        bend = (j % 2 ? -1 : 1) * 26;
      const px = x + dx * depth * 175 - dy * bend,
        py = y + dy * depth * 175 + dx * bend;
      const opacity = [1, 0.82, 0.57, 0.36][j];
      edges += `<path class="map-edge branch" stroke="${color}" opacity="${opacity}" style="--delay:${(0.2 + j * 0.12).toFixed(2)}s" d="M${prev.x} ${prev.y} L${px} ${py}" ${j ? 'stroke-dasharray="4 6"' : ""}/>`;
      const text = branchTitle(s, r);
      const caption = j
        ? t("level") + " " + number(n)
        : t("quests") + " (" + number(open) + ")";
      nodes += node(
        px,
        py,
        text + " · " + caption,
        ring(27) +
          `<text class="map-rank" y="6">${r === "Monarch" ? "♛" : r}</text>` +
          label(text, 47) +
          label(caption, 64, true),
        `data-step="${n}" data-current="${j === 0}" style="--ink:${color};opacity:${opacity};--delay:${(0.25 + j * 0.12).toFixed(2)}s"`,
      );
      points.push({ x: px, y: py });
      prev = { x: px, y: py };
    });
  }
  const layers = heroLayers(heroLevel);
  const art = heroFrame(state.profile.hero_art, heroLevel, customArt(state.profile.artwork));
  const hero = node(
    0,
    0,
    t("hero"),
    `<defs>
      <clipPath id="portal-opening"><circle r="69"/></clipPath>
      <radialGradient id="portal-depth" cx=".53" cy=".49" r=".54">
        <stop stop-color="#080b20"/><stop offset=".60" stop-color="#0c1230"/>
        <stop offset=".82" stop-color="#253259"/><stop offset=".93" stop-color="#101830"/>
        <stop offset="1" stop-color="#040814"/>
      </radialGradient>
      <linearGradient id="portal-metal" x2=".72" y2="1">
        <stop stop-color="#c4eeff"/><stop offset=".27" stop-color="#48597d"/>
        <stop offset=".58" stop-color="#172139"/><stop offset="1" stop-color="#928acb"/>
      </linearGradient>
      <linearGradient id="portal-feather">
        <stop stop-color="black"/><stop offset=".16" stop-color="white"/>
        <stop offset=".82" stop-color="white"/><stop offset="1" stop-color="black"/>
      </linearGradient>
      <mask id="portal-portrait"><rect x="-35" y="-64" width="70" height="140" fill="url(#portal-feather)"/></mask>
    </defs>
    <circle r="74" fill="url(#portal-metal)"/>
    <g clip-path="url(#portal-opening)" style="isolation:isolate">
      <circle r="69" fill="url(#portal-depth)"/>
      ${layers.back}
      <g fill="none" stroke="#9bbbf3" stroke-width=".7">
        <ellipse cx="2" cy="-1" rx="62" ry="63" opacity=".25"/>
        <ellipse cx="4" cy="-2" rx="53" ry="55" opacity=".15"/>
      </g>
      <g mask="url(#portal-portrait)" style="mix-blend-mode:screen">
        <svg class="hero-art-img" x="-35" y="-64" width="70" height="140" viewBox="0 0 70 140" overflow="hidden">
          ${
            art.sprite
              ? `<image href="${art.sprite}" x="${-art.index * 70}" width="${70 * art.count}" height="140"/>`
              : `<image href="${esc(art.src)}" width="70" height="140" preserveAspectRatio="xMidYMax slice"/>`
          }
        </svg>
      </g>
    </g>
    <circle r="70" fill="none" stroke="#050a18" stroke-width="2"/>
    <circle r="74" class="hero-ring" ${layers.ring ? `style="stroke:${layers.ring}"` : ""}/>
    ${layers.front}` +
      label(state.profile.name, 97) +
      label(`${heroTitle(state, heroLevel)} · ${t("level")} ${number(heroLevel)}`, 114, true),
    'data-open="hero"',
  );
  const satellites = [
    ["collection", "star", -88],
    ["history", "book", 88],
  ]
    .map(([key, symbol, x]) =>
      node(
        x,
        38,
        t(key),
        // Satellites are 1.5x smaller than before (ring 22 -> 15, glyph 18 -> 12).
        ring(15) + glyph(symbol, 12) + label(t(key), 31, true),
        `data-open="${key}"`,
      ),
    )
    .join("");
  world.innerHTML = edges + hero + satellites + nodes;
  const box = () => svg.getBoundingClientRect();
  const apply = () => {
    const { width, height } = box();
    svg.setAttribute(
      "viewBox",
      [
        camera.x - width / 2 / camera.z,
        camera.y - height / 2 / camera.z,
        width / camera.z,
        height / camera.z,
      ].join(" "),
    );
    parallax(width, height);
  };
  // Star layers sit "behind" the map: each moves and scales by a fraction (depth) of the camera.
  const shell = svg.parentElement;
  const starLayers = STAR_LAYERS;
  starLayers.forEach((l, i) => shell.style?.setProperty(`--star-i${i}`, starTile(l)));
  function parallax(width, height) {
    starLayers.forEach((l, i) => {
      const k = Math.pow(camera.z, l.depth);
      const x = width / 2 - camera.x * camera.z * l.depth;
      const y = height / 2 - camera.y * camera.z * l.depth;
      shell.style.setProperty(`--star-s${i}`, `${(l.w * k).toFixed(1)}px ${(l.h * k).toFixed(1)}px`);
      shell.style.setProperty(`--star-p${i}`, `${x.toFixed(1)}px ${y.toFixed(1)}px`);
    });
    // Nebulae drift on the farthest plane.
    shell.style.setProperty("--neb-x", `${(-camera.x * camera.z * 0.03).toFixed(1)}px`);
    shell.style.setProperty("--neb-y", `${(-camera.y * camera.z * 0.03).toFixed(1)}px`);
  }
  // Camera frame that fits a group of points into the viewport.
  function frame(group) {
    const xs = group.map((p) => p.x),
      ys = group.map((p) => p.y);
    const l = Math.min(...xs) - 85,
      r = Math.max(...xs) + 85,
      top = Math.min(...ys) - 55,
      b = Math.max(...ys) + 95;
    const { width, height } = box();
    return {
      x: (l + r) / 2,
      y: (top + b) / 2,
      z: Math.min(1.65, width / (r - l), height / (b - top)),
    };
  }
  // Smooth camera flight; state lives on `camera` so a re-render mid-flight continues it.
  let raf = 0;
  const stopFlight = () => {
    cancelAnimationFrame(raf);
    camera.flight = null;
  };
  function step(now) {
    const f = camera.flight;
    if (!f) return;
    const k = Math.min(1, (now - f.start) / f.duration);
    const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    camera.x = f.from.x + (f.to.x - f.from.x) * e;
    camera.y = f.from.y + (f.to.y - f.from.y) * e;
    // Interpolate zoom logarithmically so zooming feels uniform.
    camera.z = Math.exp(Math.log(f.from.z) + (Math.log(f.to.z) - Math.log(f.from.z)) * e);
    apply();
    if (k < 1) raf = requestAnimationFrame(step);
    else camera.flight = null;
  }
  if (camera.focus !== selected || !camera.z) {
    const target = frame(points.length ? points : [{ x: 0, y: 0 }, ...overview]);
    const animate = camera.z && !document.body.classList.contains("reduced");
    camera.focus = selected;
    if (animate) {
      const dist = Math.hypot(target.x - camera.x, target.y - camera.y) * target.z;
      camera.flight = {
        from: { x: camera.x, y: camera.y, z: camera.z },
        to: target,
        start: performance.now(),
        duration: Math.min(1100, 550 + dist * 0.6),
      };
      if (selected) world.classList.add("entering");
      raf = requestAnimationFrame(step);
    } else {
      Object.assign(camera, target);
      apply();
    }
  } else if (camera.flight) raf = requestAnimationFrame(step);
  else apply();
  function zoom(f, px, py) {
    stopFlight();
    const b = box(),
      x = px - b.left - b.width / 2,
      y = py - b.top - b.height / 2;
    const z = Math.min(4, Math.max(0.15, camera.z * f));
    camera.x += x * (1 / camera.z - 1 / z);
    camera.y += y * (1 / camera.z - 1 / z);
    camera.z = z;
    apply();
  }
  svg.onwheel = (e) => {
    e.preventDefault();
    stopFlight();
    zoom(
      Math.exp(-Math.max(-150, Math.min(150, e.deltaY)) * 0.004),
      e.clientX,
      e.clientY,
    );
  };
  const fingers = new Map();
  let dragged = false,
    start;
  const metrics = () => {
    const [a, b] = fingers.values();
    return b
      ? {
          x: (a.x + b.x) / 2,
          y: (a.y + b.y) / 2,
          d: Math.hypot(a.x - b.x, a.y - b.y),
        }
      : { ...a, d: 0 };
  };
  svg.onpointerdown = (e) => {
    if (e.button !== 0) return;
    stopFlight();
    if (!fingers.size) {
      dragged = false;
      start = { x: e.clientX, y: e.clientY };
    }
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (fingers.size > 1) dragged = true;
  };
  svg.onpointermove = (e) => {
    if (!fingers.has(e.pointerId)) return;
    const before = metrics();
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const after = metrics();
    if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 4)
      dragged = true;
    if (!dragged) return;
    svg.setPointerCapture(e.pointerId);
    if (before.d && after.d) zoom(after.d / before.d, before.x, before.y);
    camera.x -= (after.x - before.x) / camera.z;
    camera.y -= (after.y - before.y) / camera.z;
    apply();
  };
  svg.onpointercancel =
    svg.onpointerup =
    svg.onlostpointercapture =
      (e) => fingers.delete(e.pointerId);
  const activate = (el) => {
    if (el) action(el.dataset);
  };
  svg.onclick = (e) => {
    if (!dragged) activate(e.target.closest("[role=button]"));
  };
  svg.onkeydown = (e) => {
    if (["Enter", " "].includes(e.key)) {
      e.preventDefault();
      activate(e.target.closest("[role=button]"));
    } else if (e.key.startsWith("Arrow")) {
      e.preventDefault();
      stopFlight();
      camera.x += ({ ArrowLeft: -80, ArrowRight: 80 }[e.key] || 0) / camera.z;
      camera.y += ({ ArrowUp: -80, ArrowDown: 80 }[e.key] || 0) / camera.z;
      apply();
    }
  };
  document.querySelectorAll("[data-camera]").forEach(
    (btn) =>
      (btn.onclick = () => {
        const b = box();
        if (btn.dataset.camera === "home") {
          camera.focus = undefined;
          action({ home: true });
        } else
          zoom(
            btn.dataset.camera === "in" ? 1.3 : 1 / 1.3,
            b.left + b.width / 2,
            b.top + b.height / 2,
          );
      }),
  );
  const obs = new ResizeObserver(apply);
  obs.observe(svg);
  return () => {
    cancelAnimationFrame(raf);
    obs.disconnect();
  };
}
