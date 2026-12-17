/* =====================================================================
   NO CONSOLATION — SITE CONFIG
   ---------------------------------------------------------------------
   This is the ONE file to edit each season. Everything on the site
   (nav, standings, forms, draft, references) reads from here.

   Quick guide (full version in README.md):
   • New season?           Add a block to `seasons`, bump `currentSeason`.
   • Preds / predictions?  Edit the `references` list.
   • Banner across the top? Set `announcement.enabled = true`.
   • Teams or coaches?     Edit `teams`.
   • Open/close a form?    Flip `enabled` under `forms`.

   Edit on GitHub: open this file → pencil icon → Commit changes.
   The site updates in about a minute.
   ===================================================================== */

window.NC_CONFIG = {

  currentSeason: 7,

  /* ---------- Scrolling banner at the top of every page ---------- */
  announcement: {
    enabled: false,
    text: "All-Star voting is open",
    href: "AllStar.html",
  },

  /* ---------- References hub (references.html) ----------
     Add, remove or reorder freely. Leave `href` empty to show the card
     as "Coming soon". `updated` is optional free text.               */
  references: [
    {
      title: "SPL references",
      description: "The master sheet: rules, characters, maps and league history.",
      href: "https://docs.google.com/spreadsheets/d/1KZlY1RoGfuPpEX2zRT2EjZQVT_PEk-OdKyUAOBkPBfI/edit?gid=1572314173#gid=1572314173",
      updated: "",
    },
    {
      title: "Preds",
      description: "This season's preds.",
      href: "https://docs.google.com/spreadsheets/d/1XuGsxg1iDbLvlrVyu04zOQRb904xZqjr6GrpmgZywd4/edit?gid=263201678#gid=263201678",
      updated: "",
    },
    {
      title: "Season Spreadsheet",
      description: "Season specific stats, standings, and schedule.",
      href: "https://docs.google.com/spreadsheets/d/14PUkY_iiLyyMpmjnWjHP09St04TaxD8BVPMiPVwRLTg/edit",
      updated: "",
    },
  ],

  /* ---------- Leagues for the current season ----------
     `draftPool` is the key the live draft uses in Firebase. Don't
     change it mid-draft.                                             */
  leagues: [
    { id: "esl", name: "Elite Strikers League",       short: "ESL", color: "#B44CFF", streamKey: "League 1", draftPool: "Two"  },
    { id: "gsc", name: "Galactic Strikers Conference", short: "GSC", color: "#2FA8FF", streamKey: "League 2", draftPool: "One"  },
    { id: "bs",  name: "Biker Strikers",              short: "BS",  color: "#3DFF7A", streamKey: "League 3", draftPool: "Bike" },
  ],

  /* ---------- Teams (current season) ----------
     `draftName` is only needed when the draft uses a different spelling
     than `coach` (e.g. "EricA"). Order inside a league = draft board
     column order.                                                     */
  teams: [
    // Season 7. The league sheet lists coaches, so `name` is the coach for now —
    // swap in team names once they're set (the sheet's team column must match).
    // Elite Strikers League
    { name: "Monkey Wrench",      coach: "Tanya",      league: "esl" },
    { name: "Copa Capybaras",     coach: "Eric A",     league: "esl", draftName: "EricA" },
    { name: "Dead Man's Hand",    coach: "Garrett",    league: "esl" },
    { name: "Hammer Bonka Toad",    coach: "Brandon",    league: "esl" },
    { name: "Permatreat Pest Control",     coach: "Austin",     league: "esl" },
    { name: "Brad",       coach: "Brad",       league: "esl" },
    // Galactic Strikers Conference
    { name: "Mutants & Misfits",      coach: "Colin",      league: "gsc" },
    { name: "Spread Triple Option",      coach: "Danny",      league: "gsc" },
    { name: "Come on Mr Monty",       coach: "Jaco",       league: "gsc" },
    { name: "Donkey Kong's Big Ring", coach: "Jake & Ben", league: "gsc", draftName: "JakeBen" },
    { name: "New York Red Boos",     coach: "Eric P",     league: "gsc", draftName: "EricP" },
    { name: "Fredchester United",     coach: "Freddy",     league: "gsc" },
    // Biker Strikers
    { name: "Reid Hot Chili Strikers",       coach: "Reid",       league: "bs" },
    { name: "L7 Walaweenies",   coach: "Hamilton",   league: "bs" },
    { name: "Princess Chuggy FC",    coach: "Charlie",    league: "bs" },
    { name: "Warrior Women",     coach: "Dave C",     league: "bs", draftName: "DaveC" },
    { name: "Blue Ballers",     coach: "Dave A",     league: "bs", draftName: "DaveA" },
    { name: "Peach's BJ",      coach: "Teddy",      league: "bs" },
  ],

  /* ---------- Seasons ----------
     `sheet` is the "published to web" ID: the part after /d/e/ in a
     File → Share → Publish to web link. Row/column numbers below are
     0-based (row 1 in Sheets = 0 here), matching the old site exactly. */
  seasons: {
    7: {
      label: "Season 7",
      // Published ID (File → Share → Publish to web → the part after /d/e/).
      sheet: "2PACX-1vTiZTvloeS_fVH70CR1aMQpSK0INgbPfbkLW0Sw3wfJZ-XBUxoWHcRJ13fAs6D9uB4ZLdcPdtWLUEt0",
      // Season 7 was copied from Season 6, so the tab IDs carried over
      // (Display is still 1520901699). Double-check the others once published.
      gids: { standings: 1520901699, schedule: 1001386983, rosters: 1896446593, waivers: 1166432758 },
      standings: {
        columns: [0, 1, 2, 3, 4, 7, 5, 6],       // Team, Pts, Games, W, L, GD, GF, GA
        cutLines: [1, 4],
        tables: [
          { league: "esl", headerRow: 1,  rows: [2, 8]   },
          { league: "gsc", headerRow: 9,  rows: [10, 16] },
          { league: "bs",  headerRow: 17, rows: [18, 24] },
        ],
      },
      // Schedule tab, long list starting at sheet row 42 (12 weeks × 9 matches × 2 rows).
      // Normal weeks: matches 1–3 ESL, 4–6 GSC, 7–9 BS. Interleague weeks are
      // labelled by each team's league from `teams` above.
      schedule: {
        rows: [41, 257], matchesPerLeague: 3, leagueOrder: ["esl", "gsc", "bs"],
        interleagueWeeks: ["Week 4", "Week 8"],
      },
      rosterGrid: { startRow: 1, startCol: 1, groups: 3, perGroup: 6, boxHeight: 8 },
      bracket: null,
      coaches: "teams",
      // "Next Streams" table on the standings tab (sheet rows 28–30). 0-based
      // rows/cols: A = league name, C = date, F = time (merged cells export their
      // value in the first column). Blank or "TBD" falls back to the
      // Commissioner page's stream times.
      streams: { rows: [27, 29], leagueCol: 0, dateCol: 2, timeCol: 5 },
    },

    6: {
      label: "Season 6",
      sheet: "2PACX-1vSgCY7AFJxG4_LzuYyuQUgE5GHw_aYk9lW9Ua3UKFTb8iiipRxXJSb0TYGrsP5rWgNrfCT9uFX3GKf7",
      gids: { standings: 1520901699, schedule: 1001386983, rosters: 1896446593, waivers: 1166432758 },
      standings: {
        columns: [0, 1, 3, 4, 7, 5, 6],          // Team, Pts, W, L, GD, GF, GA
        cutLines: [1, 4],                         // draw a line under these places
        tables: [
          { league: "esl", headerRow: 1,  rows: [2, 8]   },
          { league: "gsc", headerRow: 9,  rows: [10, 16] },
          { league: "bs",  headerRow: 17, rows: [18, 24] },
        ],
      },
      schedule: { rows: [41, 221], matchesPerLeague: 3, leagueOrder: ["esl", "gsc", "bs"] },
      rosterGrid: { startRow: 1, startCol: 1, groups: 3, perGroup: 6, boxHeight: 8 },
      bracket: { gid: 759357720, height: 700 },
      coaches: null,                              // `teams` is Season 7 now, so hide the S6 coach table

      /* Strikers Premier League — the championship table above the three leagues.
         Reads the "SPL" tab of this season's sheet. Cells are written exactly
         as they appear in Google Sheets (column letter + row number), NOT 0-based.
         Delete this whole `spl` block to hide the section.                    */
      spl: {
        gid: 766553747,
        name: "Strikers Premier League",
        standings: "K3:P7",                               // header row + one row per team
        groupSeries: { range: "K9:N20", bestOf: 3 },      // pairs of rows: team + up to 3 games
        playIn: {
          title: "B2",
          teams: [{ name: "B3", games: "C3:G3" }, { name: "B5", games: "C5:G5" }],
          winner: "I4",
          bestOf: 5,
        },
        finals: {
          title: "B13",
          teams: [
            { seed: "A14", name: "B14", games: "C14:F14" },
            { seed: "A16", name: "B16", games: "C16:F16" },
          ],
          winner: "I15",
          bestOf: 5,
        },
      },
    },

    5: {
      label: "Season 5",
      sheet: "2PACX-1vTTBbsAmgDrEaexoEf4m2B4RDnw_vfzMtgXx111Pxz5GqLKivFdaB-SgBmiJs0-AB3SfZyl8oANoWLA",
      gids: { standings: 1520901699, schedule: 1001386983 },
      leagues: [
        { id: "spl", name: "SPL", color: "#FF5A1F" },
        { id: "mls", name: "MLS", color: "#19D3C5" },
      ],
      standings: {
        columns: [0, 1, 3, 4, 7, 5, 6],
        cutLines: [1, 4],
        tables: [
          { league: "spl", headerRow: 1, rows: [2, 8] },
          { league: "mls", headerRow: 9, rows: [10, 16] },
        ],
      },
      schedule: { rows: [29, 149], matchesPerLeague: 3, leagueOrder: ["mls", "spl"] },
      bracket: { crop: true, gid: 1815967254, width: 1300, height: 800, zoom: 1.2, top: -30, left: -4 },
      coaches: { gid: 1520901699, rows: [33, 46], cols: [13, 17] },
    },

    4: {
      label: "Season 4",
      sheet: "2PACX-1vQ6sNy5NcDFMQJC32VQTJlrnNR-zd5_Jk-cAUGVkLhSUGBUoQywXBZHnyIXeLgJ5lLflK--_CEx0E_u",
      gids: { standings: 1520901699, schedule: 1001386983 },
      leagues: [
        { id: "spl", name: "SPL", color: "#FF5A1F" },
        { id: "mls", name: "MLS", color: "#19D3C5" },
      ],
      standings: {
        columns: [0, 1, 3, 4, 7, 5, 6],
        cutLines: [1, 4],
        tables: [
          { league: "spl", headerRow: 1, rows: [2, 8] },
          { league: "mls", headerRow: 9, rows: [10, 16] },
        ],
      },
      schedule: { rows: [29, 149], matchesPerLeague: 3, leagueOrder: ["mls", "spl"] },
      // The old page showed Season 3's bracket here. Pointing at Season 4's own sheet;
      // if that tab doesn't exist, replace `gid` or set `sheet` to Season 3's ID.
      bracket: { crop: true, gid: 1815967254, width: 900, height: 800, zoom: 1.2, top: -30, left: -4 },
      coaches: null,
    },

    3: {
      label: "Season 3",
      sheet: "2PACX-1vS-bZX5wR8VLB1uNQmIVTkq9VImHnh1v4sKFKroFPxkfWsi0QGiCDXUrqT1FgDQOTEJwFWZ8-_Wha8O",
      gids: { standings: 1520901699, schedule: 1001386983 },
      leagues: [
        { id: "spl", name: "SPL", color: "#FF5A1F" },
        { id: "mls", name: "MLS", color: "#19D3C5" },
      ],
      standings: {
        columns: [0, 1, 3, 4, 7, 5, 6],
        cutLines: [1, 4],
        tables: [
          { league: "spl", headerRow: 1, rows: [2, 8] },
          { league: "mls", headerRow: 9, rows: [10, 16] },
        ],
      },
      schedule: { rows: [29, 149], matchesPerLeague: 3, leagueOrder: ["mls", "spl"] },
      bracket: { crop: true, gid: 1815967254, width: 900, height: 800, zoom: 1.2, top: -30, left: -4 },
      coaches: null,
    },

    2: {
      label: "Season 2",
      sheet: "2PACX-1vTeC5HfoWoUQxwN42AtBg72omZBULnVWAmzgEAvh5E0NYrQhwBLeG22SKvrXfgr1UKDQF82t8KvHxQk",
      gids: { standings: 1520901699, schedule: 1001386983 },
      leagues: [
        { id: "spellcasters", name: "SpellCasters", color: "#FF5A1F" },
        { id: "mfmk",         name: "The MFMK",     color: "#19D3C5" },
      ],
      standings: {
        columns: [0, 2, 4, 7, 5],
        cutLines: [],
        tables: [
          { league: "spellcasters", headerRow: 1, rows: [2, 8] },
          { league: "mfmk",         headerRow: 9, rows: [10, 16] },
        ],
      },
      schedule: { rows: [29, 125], matchesPerLeague: null, leagueOrder: [] },
      bracket: { crop: true, gid: 269961088, width: 1200, height: 500, zoom: 1, top: -30, left: -2, widget: true },
      coaches: null,
      extraLinks: [{ label: "Season 2 stats", href: "spl-statsszn2.html" }],
    },
  },

  /* ---------- Forms ----------
     `enabled: false` hides a form from the menu and shows a
     "closed" message on its page.                                    */
  forms: {
    roster: {
      enabled: true,
      endpoint: "https://script.google.com/macros/s/AKfycbyfFNi0MfKTLcADvpYXP33Cz2iZjg601p3tg7mIXhvvr5UrUrm5ktsTLSF5Z-NVXMJu/exec",
      maps: ["Vanilla", "Thunder Island", "Crystal Canyon", "Lava Pit", "Wastelands", "Dump", "Stormship", "Sand Tomb"],
      fitnessCost: 3,      // fitness a player loses when selected
      freshFitness: 7,     // fitness shown for players who sit out
      rosterweek1customization: false,
    },
    waiver: {
      enabled: true,
      endpoint: "https://script.google.com/macros/s/AKfycbwmeu8aPdMrIrFEhBbXubYfhn6-WZkFvEwa5oOenPCCGNwJeQohHF97IKjxjkCzXllESw/exec",
      // Mega draft: ONE communal waiver list shared by every league.
      // Both lists are read from the Rosters tab, from `firstRow` (1-based,
      // same as Sheets) down to the first blank cell, so they can grow or
      // shrink freely.
      tab: "rosters",      // which `gids` tab to read
      claimCol: 14,        // 0-based column of free agents (column O)
      orderCol: 16,        // 0-based column of waiver order (column Q)
      firstRow: 3,
      claimChoices: 4,     // how many ranked claims a team can submit (sent as option1…optionN)
      droppableCount: 5,   // last N players on a roster can be dropped
    },
    keepers: {
      enabled: false,
      endpoint: "https://script.google.com/macros/s/AKfycby9HM8MHUemXDt34LlTRVgL--qwuefkKDsTDfUZEMHHq_w97ir1b6f3AGO8xetj95e17w/exec",
      sheet: "2PACX-1vQ6sNy5NcDFMQJC32VQTJlrnNR-zd5_Jk-cAUGVkLhSUGBUoQywXBZHnyIXeLgJ5lLflK--_CEx0E_u",
      gid: 1896446593,
      grid: { startRow: 66, startCol: 1, groups: 2, perGroup: 6, boxHeight: 8 },
      maxKeepers: 3,
      releaseMarkup: 0.10,
    },
    allstar: {
      enabled: false,
      title: "Season 6 All-Star voting",
      sheetUrl: "https://docs.google.com/spreadsheets/d/e/2PACX-1vTVd-CJBsAaw-2nKJsf9oxdNY6E2VP33gI78e0xEI38RMSFxT_9SJjxoZRGR05HFpNXozppwABGNq8Z/pub?gid=1784266098&single=true&output=csv",
      endpoint: "https://script.google.com/macros/s/AKfycbwwI5EFyAuMHfNynzALfay0iqIDX9OfNIn1REf__CmDaV5VFm_CvjYzrE-caH1peArh/exec",
    },
  },

  /* ---------- Live auction draft ---------- */
  draft: {
    live: false,               // true shows "Draft" in the nav for everyone

    /* "mega"    → one draft: every coach bids on every player, any league.
       "leagues" → the old way: one draft per league (each league's draftPool). */
    mode: "mega",
    mega: {
      pool: "Mega",            // Firebase key: players load into players/Mega
      name: "Mega Draft",
      color: "#FFD60A",
    },
    /* Where the player list lives in Firebase.
       "flat":   players/<name> with league: "mega" and team: "FA" for free agents
                 (what the current loader writes).
       "nested": players/<pool>/<name> (the old per-league layout).          */
    players: { layout: "flat", freeAgentTeam: "FA" },

    captains: 2,               // draft board rows: captains, then sidekicks
    sidekicks: 5,

    budget: 105,
    countdownSeconds: 40,
    restrictedWindowSeconds: 20,
    restrictedMarkup: 0.10,    // restricted players need a bid ≥ price × 1.1
    saveEndpoint: "https://script.google.com/macros/s/AKfycbwRFAwyhrXDw0xNl2_qepp6zgSquRiFFyfLprguc6fOC2wEm0J-LrVaoFBWmfLrDMUiOQ/exec",
    characters: ["BJ","Bowser","Daisy","Diddy","DK","Luigi","Mario","Peach","Petey","Wario","Waluigi","Yoshi",
                 "Birdo","Dry Bones","Boo","Koopa","Hammer Bro","Monty","Shy Guy","Toad"],
  },

  /* ---------- Who can open the commissioner console ----------
     Google accounts. This hides the controls in the browser; the
     database rules (database.rules.json) are what actually enforce it. */
  admins: [
     "purcell.colin8@gmail.com",
     "thereisnoconsolation@gmail.com",
     "edwardmercer2001@gmail.com",
     "hschattgen@gmail.com",
     "atrapkins@gmail.com",
    // "commish@gmail.com",
  ],

  /* ---------- Firebase (public by design — security lives in the rules) ---------- */
  firebase: {
    apiKey: "AIzaSyBdFLO9Pt8toDPfq3VUFEjMSfghi47tdio",
    authDomain: "spldraft.firebaseapp.com",
    databaseURL: "https://spldraft-default-rtdb.firebaseio.com",
    projectId: "spldraft",
    storageBucket: "spldraft.firebasestorage.app",
    messagingSenderId: "151054562933",
    appId: "1:151054562933:web:a294092e46475fa627ea3c",
  },

  /* ---------- Media & socials ---------- */
  media: {
    youtubeChannelId: "UCE0Y9Niy6KNT27yO7pVjFtw",
    youtubeShorts: "https://www.youtube.com/@thereisnoconsolation/shorts",

    /* Live player on the Watch page.
       • apiKey (recommended): a YouTube Data API key restricted to this site
         (setup in README.md). With it, the big player only appears while the
         channel is live (or has a stream scheduled); otherwise the page shows
         "offline" with the next stream times.
       • Without a key, the page always shows YouTube's channel live player,
         which displays YouTube's own offline message when you're not live.
       • manualVideoId: paste a stream's video ID (the part after watch?v=) to
         force that stream on the page. Leave "" for normal behaviour.        */
    youtubeLive: {
      apiKey: "",
      checkEveryMinutes: 2,
      manualVideoId: "",
    },

    spotifyShowId: "5CCgIC9e6ULAosE6sSSrPx",
    suggestionForm: "https://docs.google.com/forms/d/e/1FAIpQLSeaPBEMQ349MuLmaHvUqy4OzUyS_P6xugEFxLkQj-2VnFVdZw/viewform?usp=header",
    rosterSlides: "https://docs.google.com/presentation/d/e/2PACX-1vROfuRdWp1nlam1LwMpkUOaBJt6cg9-ovCCkdp0AMhtxg68dRQ7G7XWGkH7Z7yVk8E32wJG7VGQPjzw/embed?start=false&loop=false&delayms=3000",
    rosterSheet: "https://docs.google.com/spreadsheets/d/e/2PACX-1vSxpAAvDpSKaUK3B8m3MfWQrS8Ic_yGuXPo_YS2aN_A5pbeH62mPjQDzFYy_oXoMypPUXeAPiiGBecu/pubhtml?gid=0&single=true&widget=true&headers=false",
  },
  socials: {
    discord: "https://discord.gg/dzEZA3Jwm5",
    twitch:  "https://twitch.tv/noconsolation",
    youtube: "https://www.youtube.com/@thereisnoconsolation",
    tiktok:  "https://www.tiktok.com/@noconsolation",
    twitter: "https://twitter.com/NoConsolation_",
  },
};
