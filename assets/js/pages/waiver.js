/* Waivers: one communal waiver order + free-agent pool shared by every
   league (mega draft), and a claim form.
   Sends team, option1 … optionN (N = forms.waiver.claimChoices; blanks
   are sent empty) and droppedPlayer, form-encoded. */
(function () {
  const { C, esc, $, season, csvUrl, fetchSheet, parseRosterGrid, teamByName, teamByCoach, myTeam, postScript, toast, message } = window.NC;
  const cfg = C.forms.waiver;
  const s = season();
  const form = $("#waiver-form");
  const boards = $("#boards");
  const N = Math.max(1, cfg.claimChoices || 2);
  const optIds = Array.from({ length: N }, (_, i) => "option" + (i + 1));
  const ordinal = (n) => ["First", "Second", "Third", "Fourth", "Fifth", "Sixth", "Seventh", "Eighth", "Ninth", "Tenth"][n - 1] || n + "th";

  if (!cfg.enabled) { form.outerHTML = '<p class="note note--warn">Waivers are closed right now.</p>'; }
  else {
    // Build the claim dropdowns (one per choice) ahead of "Player to drop".
    $("#claim-fields").outerHTML = optIds.map((id, i) =>
      `<label class="field"><span>${ordinal(i + 1)} choice${i ? " (optional)" : ""}</span><select id="${id}" name="${id}"${i ? "" : " required"}><option value="">Choose your team first</option></select></label>`).join("");
  }

  // Column c from 1-based sheet row r0 down to the first blank cell.
  const col = (rows, c, r0) => {
    const out = [];
    for (let r = r0 - 1; r < rows.length; r++) { const v = (rows[r]?.[c] || "").trim(); if (!v) break; out.push(v); }
    return out;
  };

  let freeAgents = [], rosters = {};

  fetchSheet(csvUrl(s.sheet, s.gids[cfg.tab || "rosters"]))
    .then((r) => {
      const order = col(r, cfg.orderCol, cfg.firstRow);
      freeAgents = col(r, cfg.claimCol, cfg.firstRow);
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
    optIds.forEach((id, i) => {
      $("#" + id).innerHTML = `<option value="">${i ? "No " + ordinal(i + 1).toLowerCase() + " choice" : "Choose a player"}</option>` + fa.map((p) => `<option>${esc(p)}</option>`).join("");
    });
    const players = [...new Set((rosters[team]?.players || []).map((p) => p.name))].slice(-cfg.droppableCount);
    $("#droppedPlayer").innerHTML = '<option value="">Choose a player to drop</option>' + players.map((p) => `<option>${esc(p)}</option>`).join("");
    validate();
  }

  // Filled-in choices in priority order (blank ones in between are skipped).
  const claims = () => optIds.map((id) => $("#" + id).value).filter(Boolean);

  function validate() {
    const team = $("#team").value, picks = claims(), d = $("#droppedPlayer").value;
    const msgs = [];
    if (!team) msgs.push("Choose your team");
    if (!picks.length) msgs.push("Choose your first claim");
    if (new Set(picks).size !== picks.length) msgs.push("Each choice must be a different player");
    if (!d) msgs.push("Choose who you'd drop");
    $("#form-errors").innerHTML = msgs.map((m) => `<li>${esc(m)}</li>`).join("");
    $("#submit").disabled = msgs.length > 0;
    return !msgs.length;
  }

  if (!cfg.enabled) return;
  $("#team").addEventListener("change", () => { if ($("#team").value) myTeam.set($("#team").value); onTeam(); });
  [...optIds, "droppedPlayer"].forEach((id) => $("#" + id).addEventListener("change", validate));

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!validate()) return;
    const picks = claims();
    const data = { team: $("#team").value };
    optIds.forEach((id, i) => { data[id] = picks[i] || ""; });
    data.droppedPlayer = $("#droppedPlayer").value;
    const btn = $("#submit"); btn.disabled = true; btn.querySelector("span").textContent = "Submitting…";
    try {
      await postScript(cfg.endpoint, data, true);
      toast("Waiver claim submitted");
      $("#done").hidden = false;
      $("#done").innerHTML = `<p class="note note--ok">Claim submitted for <strong>${esc(data.team)}</strong>: ${picks.map(esc).join(", then ")}, dropping ${esc(data.droppedPlayer)}.</p>`;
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
