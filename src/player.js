import {
  reduced,
  armSound,
  playSound,
  celebrate,
  awakenScene,
  rewardPresentation,
} from "./events.js";
import { atlas, branchTitle, skillLore } from "./atlas.js";
import { api, mutate } from "./api.js";
import {
  t,
  lang,
  setLanguage,
  number,
  date,
  name,
  skillName,
  errorText,
} from "./i18n.js";
import { progress, rank, stage, leaders, ranks } from "./progression.js";
import {
  esc,
  $,
  $$,
  button,
  input,
  languages,
  bar,
  icon,
  toast,
  dialog,
  values,
} from "./ui.js";
import { xp } from "./progression.js";
import { loadArtwork, heroFrame, customArt } from "./themes/heroes.js";
let state = null,
  profileID = null,
  selected = null,
  camera = {},
  detachAtlas = () => {},
  generation = 0,
  polling = false;
const app = $("#app");
// While a reward plays out the map must not be rebuilt under the animation.
let celebrating = false;
$("#dialog").addEventListener("close", () => {
  if (state && !celebrating) render();
});
setLanguage(
  localStorage.getItem("hunter.language") || navigator.language.slice(0, 2),
);
function chrome() {
  return `<header class="topbar"><a class="brand" href="./"><span class="brand-mark">${icon("spark")}</span>HUNTER<span class="brand-sub">${t("system")}</span></a><div class="top-actions"><span class="connection-dot" title="${t("system")}"></span><button id="profiles">${t("profiles")}</button><button id="settings" class="icon-button" aria-label="${t("settings")}">⚙</button></div></header>`;
}
function chromeEvents() {
  if ($("#profiles"))
    $("#profiles").onclick = () => {
      history.pushState({}, "", location.pathname);
      showProfiles();
    };
  if ($("#settings")) $("#settings").onclick = settings;
}
async function showProfiles() {
  const epoch = ++generation;
  detachAtlas();
  state = null;
  profileID = null;
  selected = null;
  setLanguage(
    localStorage.getItem("hunter.language") || navigator.language.slice(0, 2),
  );
  app.innerHTML = chrome() + `<div class="loading">${t("loading")}</div>`;
  chromeEvents();
  try {
    const profiles = await api("profiles");
    if (epoch !== generation) return;
    app.innerHTML =
      chrome() +
      `<main class="choose"><div class="eyebrow">${t("system")}</div><h1>${t("choose")}</h1><p class="muted">${t("chooseHint")}</p><div class="profile-grid">${profiles.map((p) => `<button class="profile-card" data-profile="${p.id}"><div class="mini-hero" style="${miniHeroStyle(p)}"></div><span>${esc(p.name)}</span><small>${t("enter")} →</small></button>`).join("") || `<p>${t("emptyProfiles")}</p>`}</div><div class="choose-footer">${languages()}</div></main>`;
    chromeEvents();
    $$("[data-profile]").forEach(
      (b) => (b.onclick = () => loadProfile(b.dataset.profile)),
    );
    // Profiles with their own artwork: swap the card picture in once it is loaded.
    for (const p of profiles)
      loadArtwork(p.artwork, () => api("artwork", { profile_id: p.id })).then(() => {
        const el = $(`[data-profile="${p.id}"] .mini-hero`);
        if (el && epoch === generation) el.setAttribute("style", miniHeroStyle(p));
      });
    $("select[name=language]").onchange = (e) => {
      localStorage.setItem("hunter.language", e.target.value);
      // An explicit choice here is carried into the profile the player enters next.
      sessionStorage.setItem("hunter.pickedLanguage", e.target.value);
      showProfiles();
    };
  } catch (e) {
    fail(e, showProfiles);
  }
}
// Current hero picture for a profile card (built-in sprite or the profile's own artwork).
function miniHeroStyle(p) {
  const f = heroFrame(p.hero_art, p.level || 1, customArt(p.artwork));
  if (!f.sprite) return `background:url('${f.src}') center bottom / contain no-repeat`;
  const x = f.count > 1 ? (f.index / (f.count - 1)) * 100 : 0;
  // The built-in sprite has a dark backdrop, so it is screen-blended; profile art is transparent.
  return `background:url('${f.sprite}') ${x}% 100% / ${f.count * 100}% 100% no-repeat${f.builtin ? ";mix-blend-mode:screen" : ""}`;
}
async function loadProfile(id) {
  const epoch = ++generation;
  detachAtlas();
  state = null;
  profileID = id;
  selected = null;
  camera = {};
  app.innerHTML = `<div class="loading">HUNTER · ${t("loading")}</div>`;
  try {
    const data = await api("state", { profile_id: id });
    if (epoch !== generation) return;
    state = data;
    const picked = sessionStorage.getItem("hunter.pickedLanguage");
    sessionStorage.removeItem("hunter.pickedLanguage");
    if (picked && picked !== state.profile.language) {
      try {
        await mutate("settings", { profile_id: id, language: picked });
        state.profile.language = picked;
      } catch {
        // Keep the stored language if saving fails; it can be changed in settings.
      }
    }
    setLanguage(state.profile.language);
    localStorage.setItem("hunter.language", lang);
    history.replaceState({}, "", location.pathname + "?profile=" + id);
    render();
  } catch (e) {
    if (epoch === generation) fail(e, () => loadProfile(id));
  }
}
function fail(e, retry) {
  app.innerHTML = `<main class="error-page"><h1>HUNTER</h1><p>${esc(errorText(e))}</p><button id="retry">${t("retry")}</button><a href="./">${t("profiles")}</a></main>`;
  $("#retry").onclick = retry;
}
async function refresh() {
  if (!profileID || polling) return;
  polling = true;
  const epoch = generation;
  try {
    const data = await api("state", { profile_id: profileID });
    if (epoch !== generation) return;
    if (JSON.stringify(data) !== JSON.stringify(state)) {
      state = data;
      setLanguage(state.profile.language);
      if (
        !celebrating &&
        !$("#dialog").open &&
        !document.activeElement?.closest("form")
      )
        render();
    }
    $(".connection-dot")?.classList.remove("offline");
  } catch {
    $(".connection-dot")?.classList.add("offline");
  } finally {
    polling = false;
  }
}
function render() {
  if (!state) return;
  // Profile artwork from the server: show the map now, re-render once the image is in.
  const meta = state.profile.artwork;
  loadArtwork(meta, () => api("artwork", { profile_id: profileID })).then(
    (ready) => ready && state?.profile.artwork?.version === meta.version && !celebrating && render(),
  );
  renderMap();
  questAfterRender();
}
function renderMap() {
  document.body.classList.toggle("reduced", reduced());
  const h = progress(state.xp, state.rules.hero_step, state.rules.hero_max);
  const lead = leaders(state.skills);
  const title = state.profile.active_title
    ? titleName(state.profile.active_title)
    : t("rank." + rank(h.level));
  detachAtlas();
  app.innerHTML =
    chrome() +
    `<main class="atlas-shell"><svg id="atlas" aria-label="${t("skills")}" tabindex="0"><g class="world"></g></svg>
    <div class="atlas-hud"><strong>${esc(state.profile.name)}</strong> <b>${rank(h.level)}</b><small>${t("level")} ${number(h.level)} · ${number(state.xp)} XP</small></div>
    ${questTrackerHTML()}
    <div class="map-tools">${[
      ["out", "zoomOut", "−"],
      ["home", "mapHome", "⌖"],
      ["in", "zoomIn", "+"],
    ]
      .map(
        ([key, k, symbol]) =>
          `<button data-camera="${key}" aria-label="${t(k)}" title="${t(k)}">${symbol}</button>`,
      )
      .join("")}</div>
    ${state.events.length ? `<button class="atlas-claim primary" id="claim">${t("reward")} · ${number(state.events.length)}</button>` : ""}</main>`;
  chromeEvents();
  detachAtlas = atlas(state, selected, camera, (item) => {
    if (item.home) {
      selected = null;
      render();
      return;
    }
    if (item.skill) {
      const skill = state.skills.find((s) => s.id === item.skill);
      if (!skill.unlocked_at) {
        skillPanel(skill.id);
        return;
      }
      if (!skill.awakened_at) {
        awakenDialog(skill);
        return;
      }
      if (selected === skill.id) {
        skillPanel(skill.id);
        return;
      }
      selected = skill.id;
      render();
      document
        .querySelector("[data-current='true']")
        ?.focus({ preventScroll: true });
      return;
    }
    if (item.step) {
      if (item.current === "true") skillPanel(selected);
      else {
        const skill = state.skills.find((s) => s.id === selected);
        dialog(
          `<div class="eyebrow">${esc(skillName(skill))}</div><h2>${esc(branchTitle(skill, rank(+item.step)))}</h2><p>${t("level")} ${number(+item.step)} · ${number((item.step - 1) * state.rules.skill_step)} XP</p>${loreHTML(skillLore(skill, rank(+item.step)), skill.color)}`,
        );
      }
      return;
    }
    if (item.open === "hero") {
      const d = dialog(
        `<h2>${esc(state.profile.name)}</h2><p>${esc(title)} · ${t("level")} ${number(h.level)}</p>${bar(h)}<p>${esc(lead.length ? t("leaderDescription", { skills: lead.map(skillName).join(" + ") }) : t("startDescription"))}</p>${loreHTML(t("lore.hero." + rank(h.level)))}<p class="lore-next">${nextLook(h.level)}</p><button id="path">${t("path")}</button>`,
      );
      $("#path", d).onclick = pathPanel;
    } else if (item.open === "collection") {
      const d = dialog(`<h2>${t("collection")}</h2>${collectionHTML()}`);
      $$("[data-title]", d).forEach(
        (b) => (b.onclick = () => setTitle(b.dataset.title)),
      );
    } else if (item.open === "history")
      dialog(`<h2>${t("history")}</h2>${historyHTML()}`);
  });
  if ($("#claim")) $("#claim").onclick = claimReward;
}
// First step of every skill: the player chooses to awaken it, then it connects to the hero.
function awakenDialog(s) {
  const d = dialog(
    `<section class="skill-detail awaken" style="--color:${esc(s.color)}"><div class="skill-detail-heading">${icon(s.icon)}<div class="eyebrow">${esc(name(s))}</div><h2>${esc(skillName(s))}</h2></div></section>${loreHTML(skillLore(s), s.color)}<h3>${t("awakenQuestion")}</h3><p class="muted">${t("awakenHint")}</p><div class="button-row"><button class="primary" id="awaken">${t("awakenButton")}</button><button id="later">${t("later")}</button></div>`,
  );
  $("#later", d).onclick = () => d.close();
  $("#awaken", d).onclick = async () => {
    armSound();
    const b = $("#awaken", d);
    b.disabled = true;
    celebrating = true;
    try {
      await mutate("awaken_skill", { profile_id: profileID, skill_id: s.id });
      d.close();
      state = await api("state", { profile_id: profileID });
      selected = null;
      camera.awakening = s.id;
      render();
      playSound(false);
      await awakenScene(s.id, s.color);
    } catch (err) {
      toast(errorText(err), true);
      b.disabled = false;
    } finally {
      camera.awakening = null;
      celebrating = false;
      questAfterRender();
    }
  };
}
// Intro quest "Awakening": steps are derived from real progress; the server grants the title.
const QUEST = "quest:awakening";
let questShown = false,
  questBusy = false;
function quest() {
  const has = (k) => state.collection.includes(k);
  if (has(QUEST + ":done")) return null;
  const awakened = state.skills.filter((s) => s.awakened_at);
  const accepted = state.history.some((h) => h.delta > 0);
  const submitted = accepted || state.tasks.some((x) => x.latest);
  // Steps count strictly in order: a later step is done only after the earlier ones.
  const raw = [awakened.length > 0, submitted, accepted && !state.events.length];
  const steps = raw.map((v, i) => raw.slice(0, i + 1).every(Boolean));
  const current = steps.indexOf(false);
  const openSkill = awakened.find((s) =>
    state.tasks.some((x) => x.skill_id === s.id && x.accepted_x < x.y && x.latest?.status !== "pending"),
  );
  const hint = [
    t("questHint1"),
    openSkill ? t("questHint2") : t("questHint2Wait"),
    accepted ? t("questHint3") : t("questHintReview"),
  ][current];
  const target = [
    "dormant",
    openSkill ? openSkill.id : null,
    accepted ? "claim" : null,
  ][current];
  return { started: has(QUEST + ":start"), steps, current, hint, target };
}
function questTrackerHTML() {
  const q = quest();
  if (!q || !q.started || q.current < 0) return "";
  return `<button class="quest-tracker" id="quest-tracker"><span class="eyebrow">${t("questSystem")} · ${t("questTitle")} · ${q.current + 1}/3</span><strong>${t("questStep" + (q.current + 1))}</strong><small>${esc(q.hint)}</small></button>`;
}
function questStepsHTML(q) {
  return `<ol class="quest-steps">${q.steps.map((done, i) => `<li class="${done ? "done" : i === q.current ? "current" : ""}"><span>${done ? "✓" : i + 1}</span>${t("questStep" + (i + 1))}</li>`).join("")}</ol>`;
}
function questAfterRender() {
  const q = quest();
  if (!q) return;
  $("#quest-tracker")?.addEventListener("click", () => questWindow(false));
  // Point at what to tap next.
  if (q.target === "dormant")
    document.querySelectorAll('[data-state="dormant"]').forEach((n) => n.classList.add("quest-target"));
  else if (q.target === "claim") $("#claim")?.classList.add("quest-target");
  else if (q.target) $(`[data-skill="${q.target}"]`)?.classList.add("quest-target");
  if (celebrating || $("#dialog").open) return;
  if (!q.started && !questShown) {
    questShown = true;
    questWindow(true);
  } else if (q.started && q.current < 0 && !questBusy) completeQuest();
}
function questWindow(intro) {
  const q = quest();
  if (!q) return;
  const d = dialog(
    `<section class="system-window"><div class="eyebrow">${t("questSystem")}</div><h2>${t("questTitle")}</h2><p>${t("questIntro")}</p>${questStepsHTML(q)}${intro ? "" : `<p class="muted">${esc(q.hint || "")}</p>`}<div class="button-row"><button class="primary" id="quest-ok">${intro ? t("questAccept") : t("close")}</button></div></section>`,
  );
  $("#quest-ok", d).onclick = async () => {
    if (!intro) return d.close();
    armSound();
    $("#quest-ok", d).disabled = true;
    try {
      await mutate("intro_quest", { profile_id: profileID, step: "start" });
      state = await api("state", { profile_id: profileID });
      playSound(false);
      d.close();
      render();
    } catch (err) {
      toast(errorText(err), true);
      $("#quest-ok", d).disabled = false;
    }
  };
}
async function completeQuest() {
  questBusy = true;
  try {
    await mutate("intro_quest", { profile_id: profileID, step: "complete" });
    state = await api("state", { profile_id: profileID });
    render();
    playSound(true);
    const d = dialog(
      `<section class="system-window done"><div class="eyebrow">${t("questSystem")}</div><h2>${t("questDone")}</h2><p>${t("questDoneText")}</p><div class="quest-reward">${icon("star")}<span><small>${t("questReward")}</small><strong>${esc(titleName("title:awakened"))}</strong></span></div><div class="button-row"><button class="primary" id="quest-title">${t("takeTitle")}</button><button id="quest-close">${t("close")}</button></div></section>`,
    );
    $("#quest-close", d).onclick = () => d.close();
    $("#quest-title", d).onclick = async () => {
      try {
        await mutate("settings", { profile_id: profileID, active_title: "title:awakened" });
        state = await api("state", { profile_id: profileID });
        d.close();
      } catch (err) {
        toast(errorText(err), true);
      }
    };
  } catch (err) {
    // Not complete on the server yet (e.g. a reward is still unseen): try again later.
  } finally {
    questBusy = false;
  }
}
function loreHTML(text, color) {
  return text && !text.startsWith("lore.")
    ? `<p class="lore"${color ? ` style="--color:${esc(color)}"` : ""}>${esc(text)}</p>`
    : "";
}
function nextLook(level) {
  const next = ranks.find(([, n]) => n > level && n <= state.rules.hero_max);
  return next
    ? `${t("nextLook")}: ${t("rank")} ${next[0]} · ${t("level")} ${number(next[1])}`
    : t("lookMax");
}
function tasksHTML(tasks) {
  // Fully accepted tasks collapse into one line; tap it to see the list.
  const done = tasks.filter((x) => x.accepted_x >= x.y);
  const active = tasks.filter((x) => x.accepted_x < x.y);
  const doneHTML = done.length
    ? `<details class="done-tasks"><summary><span class="done-mark">✓</span>${t("doneTasks")} (${number(done.length)})<span class="done-xp">${number(done.reduce((sum, x) => sum + x.accepted_xp, 0))} XP</span></summary><ul>${done.map((x) => `<li><span class="code">${esc(x.code)}</span><span class="done-title">${esc(x.title)}</span><small>${x.accepted_x}/${x.y} · ${number(x.accepted_xp)} XP</small></li>`).join("")}</ul></details>`
    : "";
  return (
    (active.length || !done.length ? activeTasksHTML(active) : "") + doneHTML
  );
}
function activeTasksHTML(tasks) {
  return (
    tasks
      .map(
        (x) =>
          `<article class="task-card"><div class="row"><span class="code">${esc(x.code)}</span><span class="status ${x.latest?.status || "new"}">${t(x.latest?.status || "new")}</span></div><h3>${esc(x.title)}</h3><p>${esc(name(state.skills.find((s) => s.id === x.skill_id) || { id: x.skill_id }))} <span>· ${number(x.max_xp)} XP</span></p><div class="row"><small>${t("acceptedResult")}: ${x.accepted_x}/${x.y} · ${x.accepted_xp} XP</small>${x.latest?.status === "pending" ? `<small>${x.latest.x}/${x.y}</small>` : x.accepted_x < x.y ? button(t("result") + " →", `data-task="${x.id}"`) : ""}</div>${x.latest?.feedback ? `<p class="feedback">${esc(x.latest.feedback)}</p>` : ""}</article>`,
      )
      .join("") ||
    `<div class="empty">${icon("book")}<p>${t("emptyTasks")}</p></div>`
  );
}
function conditionHTML(s) {
  const parts = s.condition.items.map((c) =>
    c.type === "manual"
      ? t("manual")
      : c.type === "total"
        ? `${t("total")}: ${number(state.xp)}/${number(c.value)}`
        : `${t("skillLevel")} · ${esc(name(state.skills.find((x) => x.id === c.skill) || { id: c.skill }))}: ${progress(state.skills.find((x) => x.id === c.skill)?.xp || 0, state.rules.skill_step, state.rules.skill_max).level}/${c.value}`,
  );
  return parts.length
    ? `<strong>${t(s.condition.mode)}</strong><ul>${parts.map((x) => `<li>${x}</li>`).join("")}</ul>`
    : t("immediate");
}
function skillPanel(id) {
  const s = state.skills.find((s) => s.id === id);
  const p = progress(s.xp, state.rules.skill_step, state.rules.skill_max);
  const d = dialog(
    `<section class="skill-detail" style="--color:${s.color}"><div class="skill-detail-heading">${icon(s.icon)}<div class="eyebrow">${esc(name(s))}</div><h2>${esc(branchTitle(s, rank(p.level)))}</h2><span>${t("level")} ${p.level} · ${t("rank")} ${rank(p.level)}</span></section>${loreHTML(skillLore(s, rank(p.level)) || skillLore(s), s.color)}${bar(p)}<p class="skill-next">${t("nextReward")}: ${nextSkillReward(s, p.level)}</p>${s.unlocked_at ? "" : `${loreHTML(skillLore(s), s.color)}<div class="locked-condition"><h3>${t("locked")}</h3>${conditionHTML(s)}</div>`}<h3>${t("quests")}</h3><div class="task-list single">${tasksHTML(state.tasks.filter((x) => x.skill_id === id))}</div><h3>${t("history")}</h3>${historyHTML(id)}`,
  );
  $$("[data-task]", d).forEach(
    (b) =>
      (b.onclick = () => {
        d.close();
        resultForm(b.dataset.task);
      }),
  );
}
function nextSkillReward(s, level) {
  const rr = ranks
    .filter(([, n]) => n > level && n <= state.rules.skill_max)
    .map(([r, n]) => ({ level: n, label: branchTitle(s, r) }));
  const custom = (state.rewards || [])
    .filter(
      (r) =>
        r.skill_id === s.id &&
        !r.archived &&
        r.level > level &&
        r.level <= state.rules.skill_max,
    )
    .map((r) => ({ level: r.level, label: name(r) }));
  const next = [...rr, ...custom].sort((a, b) => a.level - b.level)[0];
  return next
    ? esc(next.label) + " · " + t("level") + " " + next.level
    : t("maxLevel");
}
function rankPath(level, max = 100) {
  return `<div class="rank-path">${ranks
    .filter(([, n]) => n <= max)
    .map(
      ([r, n]) =>
        `<div class="${level >= n ? "achieved" : ""}"><b>${r}</b><span>${t("rank." + r)}</span><small>${t("level")} ${n}</small></div>`,
    )
    .join("")}</div>`;
}
function pathPanel() {
  dialog(
    `<h2>${t("path")}</h2>${rankPath(progress(state.xp, state.rules.hero_step, 100).level)}<h3>${t("collection")}</h3><div class="title-path">${Array.from({ length: 10 }, (_, i) => `<p>${(i + 1) * 10} · ${t("title:" + (i + 1) * 10)}</p>`).join("")}</div>`,
  );
}
function historyHTML(id) {
  const h = state.history.filter((x) => !id || x.skill_id === id);
  return `<section class="history-list">${h.map((x) => `<div><span class="history-symbol">${icon(x.kind === "correction" ? "rune" : "spark")}</span><span><strong>${t(x.kind)}</strong><small>${esc(name(state.skills.find((s) => s.id === x.skill_id) || { id: x.skill_id }))} · ${date(x.created_at)}</small></span><b>${x.delta >= 0 ? "+" : ""}${number(x.delta)} XP</b></div>`).join("") || `<p class="empty">${t("emptyHistory")}</p>`}</section>`;
}
function titleName(k) {
  const rw = state.rewards?.find((r) => "reward:" + r.id === k);
  return rw ? name(rw) : t(k);
}
function collectionHTML() {
  const titles = state.collection.filter(
    (x) => x.startsWith("title:") || x.startsWith("reward:"),
  );
  return `<section class="collection-grid">${titles.map((k) => `<button class="panel title-card ${state.profile.active_title === k ? "selected" : ""}" data-title="${k}">${icon("star")}<strong>${esc(titleName(k))}</strong><span>${state.profile.active_title === k ? t("active") : t("selectTitle")}</span></button>`).join("") || `<p class="empty">${t("emptyCollection")}</p>`}${titles.length ? button(t("defaultTitle"), 'data-title=""') : ""}</section>`;
}
async function setTitle(title) {
  try {
    await mutate("settings", {
      profile_id: profileID,
      active_title: title || null,
    });
    $("#dialog").close();
    await refresh();
    render();
    toast(t("saved"));
  } catch (e) {
    toast(errorText(e), true);
  }
}
function resultForm(id) {
  const task = state.tasks.find((x) => x.id === id);
  const s = state.skills.find((s) => s.id === task.skill_id);
  if (!s?.unlocked_at) {
    toast(t("error.skill_locked"), true);
    return;
  }
  const d = dialog(
    `<div class="eyebrow">${esc(task.code)}</div><h2>${esc(task.title)}</h2><form id="result-form">${input("x", t("result") + ` / ${task.y}`, "number", task.accepted_x, `min="${task.accepted_x}" max="${task.y}" step="1" required`)}<label>${t("comment")}<textarea name="comment" maxlength="2000"></textarea></label><div class="xp-preview" id="xp-preview"></div><button class="primary" type="submit">${t("send")}</button></form>`,
  );
  const f = $("#result-form");
  const preview = () => {
    let x = Number(f.elements.x.value);
    $("#xp-preview").textContent =
      Number.isInteger(x) && x >= 0 && x <= task.y
        ? `${t("previewXP")}: ${xp(x, task.y, task.max_xp)} XP · +${Math.max(0, xp(x, task.y, task.max_xp) - task.accepted_xp)} XP ${t("deltaXP")}`
        : "";
  };
  f.elements.x.oninput = preview;
  preview();
  f.onsubmit = async (e) => {
    e.preventDefault();
    const b = $("button[type=submit]", f);
    b.disabled = true;
    try {
      await mutate("submit", {
        profile_id: profileID,
        task_id: id,
        x: Number(f.elements.x.value),
        comment: f.elements.comment.value,
      });
      d.close();
      toast(t("sent"));
      await refresh();
      render();
    } catch (e) {
      toast(errorText(e), true);
    } finally {
      b.disabled = false;
    }
  };
}
function settings() {
  if (!state) {
    dialog(`<h2>${t("settings")}</h2><p>${t("choose")}</p>`);
    return;
  }
  const d = dialog(
    `<h2>${t("settings")}</h2><div class="settings-grid">${languages()}<label>${t("sound")}<input id="sound" type="checkbox" ${localStorage.getItem("hunter.sound") !== "off" ? "checked" : ""}></label><label>${t("motion")}<input id="motion" type="checkbox" ${reduced() ? "checked" : ""}></label></div><h3>${t("theme")}</h3><p>${t("solo")}</p><p class="muted">${t("oneTheme")}</p>`,
  );
  $("select[name=language]", d).onchange = async (e) => {
    try {
      await mutate("settings", {
        profile_id: profileID,
        language: e.target.value,
      });
      d.close();
      await refresh();
      render();
      settings();
    } catch (err) {
      toast(errorText(err), true);
    }
  };
  $("#sound").onchange = (e) =>
    localStorage.setItem("hunter.sound", e.target.checked ? "on" : "off");
  $("#motion").onchange = (e) => {
    localStorage.setItem("hunter.motion", e.target.checked ? "on" : "off");
    document.body.classList.toggle("reduced", reduced());
  };
}
async function claimReward() {
  armSound();
  const event = state.events[0];
  if (!event) return;
  const b = $("#claim");
  if (b) b.disabled = true;
  // Any open dialog closes before the reward flow starts.
  if ($("#dialog").open) $("#dialog").close();
  try {
    const e = await mutate("claim_event", {
      profile_id: profileID,
      event_id: event.id,
    });
    const p = e.payload;
    const scene = rewardPresentation(
      e,
      skillName(
        state.skills.find((s) => s.id === p.skill) || { id: p.skill || "" },
      ),
      p.title ? titleName(p.title) : "",
      state.profile,
    );
    // 1) The reward card; 2) after "accept" it closes; 3) the map animation plays.
    const d = dialog(scene.html);
    $("#close-dialog").hidden = true;
    $("#ack").focus();
    d.oncancel = (ev) => ev.preventDefault();
    d.onclick = null;
    $("#ack").onclick = async () => {
      const ack = $("#ack");
      ack.disabled = true;
      armSound();
      celebrating = true;
      try {
        await mutate("ack_event", { profile_id: profileID, event_id: e.id });
        d.oncancel = null;
        d.close();
        const flying = selected !== null;
        selected = null;
        const data = await api("state", { profile_id: profileID });
        state = data;
        render();
        // Let the camera return to the hero before the energy flies.
        if (flying && !reduced()) await new Promise((r) => setTimeout(r, 950));
        playSound(scene.major);
        await celebrate(e, scene.major);
      } catch (err) {
        toast(errorText(err), true);
        ack.disabled = false;
      } finally {
        celebrating = false;
      questAfterRender();
      }
    };
  } catch (e) {
    toast(errorText(e), true);
  } finally {
    if (b) b.disabled = false;
  }
}
setInterval(() => {
  if (!document.hidden) refresh();
}, 12000);
window.addEventListener("online", refresh);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) refresh();
});
window.addEventListener("popstate", () => {
  let id = new URLSearchParams(location.search).get("profile");
  id ? loadProfile(id) : showProfiles();
});
const id = new URLSearchParams(location.search).get("profile");
id ? loadProfile(id) : showProfiles();
