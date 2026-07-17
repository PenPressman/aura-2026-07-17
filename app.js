// Aura Ledger — DOM wiring. Uses the global `Aura` from aura.js and
// persists a per-day ledger + streak in localStorage.
(function () {
  const STORE_KEY = "auraLedger.v1";

  const els = {
    total: document.getElementById("total"),
    tierEmoji: document.getElementById("tier-emoji"),
    tierLabel: document.getElementById("tier-label"),
    streak: document.getElementById("streak"),
    form: document.getElementById("log-form"),
    entry: document.getElementById("entry"),
    reaction: document.getElementById("reaction"),
    ledger: document.getElementById("ledger"),
    reset: document.getElementById("reset"),
  };

  function today() {
    return new Date().toISOString().slice(0, 10); // YYYY-MM-DD
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {
      /* corrupt or unavailable storage — start fresh */
    }
    return { date: today(), entries: [], streak: 0, lastDate: null };
  }

  function save(state) {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch (e) {
      /* storage unavailable (e.g. private mode) — keep running in-memory */
    }
  }

  let state = load();

  // New calendar day: roll the ledger over but keep the streak info.
  if (state.date !== today()) {
    state = { date: today(), entries: [], streak: state.streak || 0, lastDate: state.lastDate || null };
    save(state);
  }

  function render() {
    const total = Aura.totalOf(state.entries);
    const tier = Aura.tierFor(total);

    els.total.textContent = total > 0 ? "+" + total : String(total);
    els.total.classList.toggle("positive", total > 0);
    els.total.classList.toggle("negative", total < 0);

    els.tierEmoji.textContent = tier.emoji;
    els.tierLabel.textContent = tier.label;
    els.streak.textContent = "🔥 " + (state.streak || 0);

    els.ledger.innerHTML = "";
    for (let i = state.entries.length - 1; i >= 0; i--) {
      const e = state.entries[i];
      const li = document.createElement("li");
      li.className = "ledger-item";

      const text = document.createElement("span");
      text.className = "item-text";
      text.textContent = e.text;

      const pts = document.createElement("span");
      pts.className = "item-points " + (e.points >= 0 ? "gain" : "loss");
      pts.textContent = (e.points >= 0 ? "+" : "") + e.points;

      const note = document.createElement("span");
      note.className = "item-note";
      note.textContent = e.note;

      li.appendChild(text);
      li.appendChild(note);
      li.appendChild(pts);
      els.ledger.appendChild(li);
    }
  }

  function addEntry(text) {
    const result = Aura.scoreEntry(text);

    // Advance the streak on the first log of a new day.
    if (state.lastDate !== today()) {
      state.streak = Aura.updateStreak(state.lastDate, today(), state.streak);
      state.lastDate = today();
    }

    state.entries.push({ text: text.trim(), points: result.points, note: result.note });
    save(state);

    const sign = result.points > 0 ? "+" : "";
    els.reaction.textContent =
      result.points === 0
        ? result.note
        : `${sign}${result.points} aura — ${result.note}`;
    els.reaction.classList.remove("gain", "loss");
    els.reaction.classList.add(result.points >= 0 ? "gain" : "loss");

    render();
  }

  els.form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    const text = els.entry.value.trim();
    if (!text) {
      els.reaction.textContent = "you have to actually do something first 👀";
      els.reaction.classList.remove("gain", "loss");
      return;
    }
    addEntry(text);
    els.entry.value = "";
    els.entry.focus();
  });

  els.reset.addEventListener("click", function () {
    state.entries = [];
    save(state);
    els.reaction.textContent = "";
    render();
  });

  render();
})();
