/* Draft broadcast view — read-only, built for streaming.
   Shows every coach's roster at once, the player on the block, the clock,
   live bids and the most recent sales. Writes nothing to Firebase. */
import { C, NC, D, db, ref, onValue, POOLS, COACH_LEAGUE, poolColor, budgets, watchPlayers, minRestrictedBid } from "./common.js";

const { $, esc } = NC;
const CAPS = D.captains ?? 2, SIDES = D.sidekicks ?? 5;

/* fixed 1920×1080 stage, scaled to whatever window or OBS source it's in */
const stage = $("#stage");
function fit() {
  const s = Math.min(innerWidth / 1920, innerHeight / 1080);
  stage.style.transform = `scale(${s})`;
  stage.style.left = `${(innerWidth - 1920 * s) / 2}px`;
  stage.style.top = `${(innerHeight - 1080 * s) / 2}px`;
}
addEventListener("resize", fit); fit();

let pool = null, players = {}, selected = null, bidsData = {}, timer = null, unsub = null;
let lastSoldKey = "";

function render() { renderTeams(); renderSold(); renderUp(); renderLeft(); }

/* ---------- every roster ---------- */
function renderTeams() {
  const coaches = POOLS[pool]?.coaches || [];
  const money = budgets(coaches, players);
  const rosters = {};
  for (const [name, p] of Object.entries(players)) {
    if (!p.team) continue;
    const r = rosters[p.team] || (rosters[p.team] = { c: [], s: [] });
    (p.role === "Captain" ? r.c : r.s).push({ name, ...p });
  }
  const order = (a, b) => (a.wonTimestamp || 0) - (b.wonTimestamp || 0);
  Object.values(rosters).forEach((r) => { r.c.sort(order); r.s.sort(order); });

  const newest = Object.entries(players).filter(([, p]) => p.team && p.wonTimestamp)
    .sort((a, b) => b[1].wonTimestamp - a[1].wonTimestamp)[0]?.[0];

  // group coaches by home league, in config order
  const groups = [];
  coaches.forEach((c) => {
    const l = COACH_LEAGUE[c] || { name: "", color: "var(--muted)" };
    const g = groups[groups.length - 1];
    if (g && g.l === l) g.c.push(c); else groups.push({ l, c: [c] });
  });

  const slot = (p, label) => p
    ? `<li class="${p.name === newest ? "is-new" : ""}${p.status === "Restricted" ? " is-kept" : ""}">
        <span class="bc-slot__name">${esc(p.name)}</span>
        <span class="bc-slot__char">${esc(p.char || "")}</span>
        <span class="bc-slot__price">${esc(p.price ?? "")}</span></li>`
    : `<li class="is-empty"><span class="bc-slot__name">${label}</span></li>`;

  $("#teams").innerHTML = groups.map((g) => `
    <section class="bc-league" style="--lg:${g.l.color || "var(--muted)"}">
      <h2 class="bc-league__name">${esc(g.l.short || g.l.name || "")}</h2>
      <div class="bc-league__teams">${g.c.map((c) => {
        const r = rosters[c] || { c: [], s: [] };
        const filled = r.c.length + r.s.length;
        return `<article class="bc-team${selected && topBid()?.coach === c ? " is-leading" : ""}">
          <header><strong>${esc(c)}</strong><span class="bc-team__money">🟡 ${money[c] ?? D.budget}</span></header>
          <ol class="bc-slots">
            ${Array.from({ length: CAPS }, (_, i) => slot(r.c[i], "Captain")).join("")}
            <li class="bc-split" aria-hidden="true"></li>
            ${Array.from({ length: SIDES }, (_, i) => slot(r.s[i], "Sidekick")).join("")}
          </ol>
          <footer>${filled}/${CAPS + SIDES}</footer>
        </article>`;
      }).join("")}</div>
    </section>`).join("");
}

/* ---------- player on the block ---------- */
function renderUp() {
  const p = selected && players[selected.name];
  const host = $("#up-body");
  if (!p) { host.innerHTML = '<p class="bc-idle">Waiting for the next player…</p>'; return; }
  const stats = [["GP", p.games], ["Win %", p.winp], ["G/G", p.goals], ["MS-SS", p.msss], ["SI", p.si], ["Impact", p.impact], ["+/-", p.pm]]
    .filter(([, v]) => v !== undefined && v !== "");
  host.innerHTML = `
    <div class="bc-up__head">
      <h2>${esc(selected.name)}</h2>
      <span class="bc-chip">${esc(p.char || "")}</span>
      <span class="bc-chip bc-chip--role">${esc(p.role || "")}</span>
    </div>
    ${p.status === "Restricted" ? `<p class="bc-kept">Kept by ${esc(p.team || "?")} · minimum bid 🟡 ${minRestrictedBid(p.price)}</p>` : ""}
    <dl class="bc-stats">${stats.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`;
  renderTeams();   // refresh "leading" highlight
}

/* ---------- bids ---------- */
function allBids() {
  const out = [];
  for (const c in bidsData) for (const k in bidsData[c]) out.push({ coach: c, bid: Number(bidsData[c][k].bid), ts: bidsData[c][k].timestamp, id: c + k });
  return out.sort((a, b) => b.bid - a.bid || a.ts - b.ts);
}
function topBid() { return allBids()[0]; }
const seen = new Set();
function renderBids() {
  const list = allBids().slice(0, 5);
  if (!list.length) seen.clear();
  $("#bids").innerHTML = list.length ? list.map((b, i) => {
    const fresh = !seen.has(b.id); seen.add(b.id);
    const col = COACH_LEAGUE[b.coach]?.color || "var(--volt)";
    return `<div class="bc-bid${i === 0 ? " is-top" : ""}${fresh ? " is-new" : ""}" style="--lg:${col}">
      <span>${esc(b.coach)}</span><strong>${b.bid}</strong></div>`;
  }).join("") : '<p class="bc-idle">No bids yet</p>';
}

/* ---------- clock ---------- */
setInterval(tick, 250);
function tick() {
  const el = $("#clock");
  const running = timer?.running;
  const elapsed = running ? Math.floor((Date.now() - timer.startTime) / 1000) : 0;
  const left = running ? Math.max(0, D.countdownSeconds - elapsed) : null;
  const p = selected && players[selected.name];
  const restrictedWindow = running && p?.status === "Restricted" && !allBids().length;
  if (restrictedWindow) {
    $("#clock-label").textContent = "Unlock window";
    el.textContent = Math.max(0, D.restrictedWindowSeconds - elapsed);
  } else {
    $("#clock-label").textContent = "Bid clock";
    el.textContent = running ? left : "–";
  }
  el.classList.toggle("is-low", !!running && left <= 10);
  el.classList.toggle("is-idle", !running);
  el.classList.toggle("is-restricted", !!restrictedWindow);
}

/* ---------- recent sales + flash on a new one ---------- */
function renderSold() {
  const sold = Object.entries(players).filter(([, p]) => p.team && p.wonTimestamp)
    .sort((a, b) => b[1].wonTimestamp - a[1].wonTimestamp).slice(0, 6);
  $("#sold").innerHTML = sold.map(([n, p], i) => {
    const col = COACH_LEAGUE[p.team]?.color || "var(--volt)";
    return `<span class="bc-sale${i === 0 ? " is-latest" : ""}" style="--lg:${col}"><b>${esc(n)}</b> → ${esc(p.team)} <em>${esc(p.price)}</em></span>`;
  }).join("") || '<span class="bc-idle">Nothing sold yet</span>';

  const key = sold[0] ? sold[0][0] + sold[0][1].wonTimestamp : "";
  if (lastSoldKey && key && key !== lastSoldKey) flash(sold[0][0], sold[0][1]);
  lastSoldKey = key;
}
function flash(name, p) {
  const el = document.createElement("div");
  el.className = "bc-flash";
  el.style.setProperty("--lg", COACH_LEAGUE[p.team]?.color || "var(--volt)");
  el.innerHTML = `<p>Sold</p><h2>${esc(name)}</h2><p><strong>${esc(p.team)}</strong> · 🟡 ${esc(p.price)}</p>`;
  stage.appendChild(el);
  setTimeout(() => el.remove(), 3600);
}

/* ---------- players left ---------- */
function renderLeft() {
  const avail = Object.values(players).filter((p) => !p.team && p.status !== "Locked");
  const caps = avail.filter((p) => p.role === "Captain").length;
  $("#left").innerHTML = `<span><b>${avail.length}</b> left</span><span><b>${caps}</b> captains</span><span><b>${avail.length - caps}</b> sidekicks</span>`;
}

/* ---------- live subscriptions (last, so everything above exists) ---------- */
onValue(ref(db, "currentLeague"), (snap) => {
  pool = snap.val();
  const name = POOLS[pool]?.name || pool || "Draft";
  $("#pool-name").textContent = /draft$/i.test(name) ? name : `${name} draft`;
  document.documentElement.style.setProperty("--league", poolColor(pool));
  if (unsub) unsub();
  players = {};
  if (pool) unsub = watchPlayers(pool, (p) => { players = p; render(); });
  render();
});
onValue(ref(db, "selectedPlayer"), (s) => { selected = s.val(); renderUp(); });
onValue(ref(db, "bids"), (s) => { bidsData = s.val() || {}; renderBids(); renderUp(); });
onValue(ref(db, "timer"), (s) => { timer = s.val(); tick(); });
