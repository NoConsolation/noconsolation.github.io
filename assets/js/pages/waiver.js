/* Waivers: one communal waiver order + free-agent pool shared by every
   league (mega draft), and a claim form.
   Sends team, option1, option2, droppedPlayer (form-encoded, as before). */
(function () {
  const { C, esc, $, season, csvUrl, fetchSheet, parseRosterGrid, teamByName, teamByCoach, myTeam, postScript, toast, message } = window.NC;
  const cfg = C.forms.waiver;
  const s = season();
  const form = $("#waiver-form");
  const boards = $("#boards");

  if (!cfg.enabled) { form.outerHTML = '<p class="note note--warn">Waivers are closed right now.</p>'; }

  // Column c from 1-based sheet row r0 down to the first blank cell.
  const col = (rows, c, r0) => {
    const out = [];
    for (let r = r0 - 1; r < rows.length; r++) { const v = (rows[r]?.[c] || "").trim(); if (!v) break; out.push(v); }
    return out;
  };

  let freeAgents = [], rosters = {};

  Promise.all([fetchSheet(csvUrl(s.sheet, s.gids.waivers)), fetchSheet(csvUrl(s.sheet, s.gids.rosters))])
    .then(([w, r]) => {
      const order = col(w, cfg.orderCol, cfg.firstRow);
      freeAgents = col(w, cfg.claimCol, cfg.firstRow);
      boards.innerHTML = `<section class="panel" style="--league:var(--volt)">
          <h3 class="panel__title">Waiver order · all leagues</h3>
          <ol class="order">${order.map((t) => `<li${myTeam.is(t) ? ' class="is-mine"' : ""}>${esc(t)}</li>`).join("") || "<li class='muted'>Not set</li>"}</ol>
        </section>
        <section class="panel" style="--league:var(--volt)">
          <h3 class="panel__title">Free agents</h3>
          <p class="muted" style="margin:0 0 .5rem">One shared pool: any team in any league can claim these.</p>
          <ul class="order order--plain">${freeAgents.map((p) => `<li>${esc(p)}</li>`).join("") || "<li class='muted'>None available</li>"}</ul>
        </section>`;

      parseRosterGrid(r, s.rosterGrid).flat().forEach((b) => {
        const t = teamByName(b.header) || teamByCoach(b.header);
        rosters[t ? t.name : b.header] = b;
      });

      if (!cfg.enabled) return;
      const keep = myTeam.get();
      // Team names come from the Rosters tab, so they always match the sheet.
      const teams = Object.keys(rosters).filter(Boolean).sort((a, b) => a.localeCompare(b));
      $("#team").innerHTML = '<option value="">Choose your team</option>' + teams.map((t) => `<option>${esc(t)}</option>`).join("");
      if (keep && teams.includes(keep)) { $("#team").value = keep; onTeam(); }
    })
    .catch((err) => { console.error(err); message(boards, "Waiver info didn't load. Refresh to try again.", "error"); });

  function onTeam() {
    const team = $("#team").value;
    const fa = team ? freeAgents : [];
    ["option1", "option2"].forEach((id, i) => {
      $("#" + id).innerHTML = `<option value="">${i ? "No second choice" : "Choose a player"}</option>` + fa.map((p) => `<option>${esc(p)}</option>`).join("");
    });
    const players = [...new Set((rosters[team]?.players || []).map((p) => p.name))].slice(-cfg.droppableCount);
    $("#droppedPlayer").innerHTML = '<option value="">Choose a player to drop</option>' + players.map((p) => `<option>${esc(p)}</option>`).join("");
    validate();
  }

  function validate() {
    const team = $("#team").value, o1 = $("#option1").value, o2 = $("#option2").value, d = $("#droppedPlayer").value;
    const msgs = [];
    if (!team) msgs.push("Choose your team");
    if (!o1) msgs.push("Choose your first claim");
    if (o1 && o1 === o2) msgs.push("Your two claims must be different players");
    if (!d) msgs.push("Choose who you'd drop");
    $("#form-errors").innerHTML = msgs.map((m) => `<li>${esc(m)}</li>`).join("");
    $("#submit").disabled = msgs.length > 0;
    return !msgs.length;
  }

  if (!cfg.enabled) return;
  $("#team").addEventListener("change", () => { if ($("#team").value) myTeam.set($("#team").value); onTeam(); });
  ["option1", "option2", "droppedPlayer"].forEach((id) => $("#" + id).addEventListener("change", validate));

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!validate()) return;
    const data = { team: $("#team").value, option1: $("#option1").value, option2: $("#option2").value, droppedPlayer: $("#droppedPlayer").value };
    const btn = $("#submit"); btn.disabled = true; btn.querySelector("span").textContent = "Submitting…";
    try {
      await postScript(cfg.endpoint, data, true);
      toast("Waiver claim submitted");
      $("#done").hidden = false;
      $("#done").innerHTML = `<p class="note note--ok">Claim submitted for <strong>${esc(data.team)}</strong>: ${esc(data.option1)}${data.option2 ? " then " + esc(data.option2) : ""}, dropping ${esc(data.droppedPlayer)}.</p>`;
    } catch (err) {
      console.error(err);
      toast("Claim didn't submit. Check your connection and try again.", "error");
    } finally {
      btn.querySelector("span").textContent = "Submit claim";
      validate();
    }
  });
  validate();
})();
