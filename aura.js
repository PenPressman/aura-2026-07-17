// Aura Ledger — core scoring logic.
// Pure functions, no DOM. Loaded both in the browser (as a global `Aura`)
// and in Node (via module.exports) so the same code powers the app and its tests.

(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.Aura = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  // Each rule matches a keyword in the logged entry. First matching rule per
  // category wins, but positive and negative matches stack.
  const RULES = [
    // gains
    { match: ["gym", "workout", "run", "lift", "exercise"], points: 200, note: "moving the body, respect" },
    { match: ["water", "hydrat"], points: 120, note: "hydration is aura" },
    { match: ["read", "book"], points: 180, note: "big brain energy" },
    { match: ["cook", "cooked", "meal prep"], points: 150, note: "chef mode" },
    { match: ["clean", "tidy", "laundry", "dishes"], points: 140, note: "clean space, clean aura" },
    { match: ["help", "helped", "gave", "donat"], points: 260, note: "kindness pays" },
    { match: ["early", "woke up", "sunrise"], points: 160, note: "early bird glow" },
    { match: ["meditat", "breathe", "journal"], points: 170, note: "inner peace unlocked" },
    { match: ["walk", "outside", "nature", "sun"], points: 130, note: "touched grass" },
    { match: ["learn", "studied", "practice", "coded"], points: 190, note: "leveling up" },
    { match: ["thank", "compliment", "smiled"], points: 110, note: "good vibes broadcast" },
    // losses
    { match: ["doomscroll", "scroll", "tiktok", "instagram"], points: -220, note: "the feed took your aura" },
    { match: ["snooze", "overslept", "late"], points: -150, note: "snooze tax applied" },
    { match: ["skipped", "forgot", "procrastinat"], points: -170, note: "oof, minus points" },
    { match: ["junk", "fast food", "candy", "soda"], points: -120, note: "the fries whisper apologies" },
    { match: ["tripped", "spilled", "dropped", "fell"], points: -90, note: "gravity: 1, you: 0" },
    { match: ["argued", "yelled", "gossip"], points: -140, note: "drama drains the glow" },
  ];

  const NEUTRAL_NOTES = [
    "the universe shrugs, but notes it",
    "a modest ripple in the aura field",
    "neutral, yet undeniably you",
    "the aura gods are undecided",
    "quietly logged into the cosmos",
  ];

  // Deterministic small integer from a string so blank/unknown entries still
  // get a stable, repeatable score (no randomness — keeps tests reliable).
  function hash(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) {
      h = (h * 31 + str.charCodeAt(i)) | 0;
    }
    return Math.abs(h);
  }

  // Score a single entry. Returns { points, note }.
  function scoreEntry(text) {
    const t = String(text || "").toLowerCase().trim();
    if (!t) {
      return { points: 0, note: "you have to actually do something first" };
    }

    let points = 0;
    let notes = [];
    for (const rule of RULES) {
      if (rule.match.some((kw) => t.includes(kw))) {
        points += rule.points;
        notes.push(rule.note);
      }
    }

    if (notes.length === 0) {
      // Unknown activity: nudge it a little based on a stable hash so every
      // entry feels alive but the same text always scores the same.
      const h = hash(t);
      points = ((h % 21) - 10) * 10; // -100 .. +100 in steps of 10
      const note = NEUTRAL_NOTES[h % NEUTRAL_NOTES.length];
      return { points, note };
    }

    return { points, note: notes.join(" · ") };
  }

  // Rank a running total into a playful tier.
  function tierFor(total) {
    if (total >= 2000) return { label: "Radiant", emoji: "🌟" };
    if (total >= 1000) return { label: "Glowing", emoji: "✨" };
    if (total >= 300) return { label: "Warm", emoji: "🔆" };
    if (total > -300) return { label: "Flickering", emoji: "🕯️" };
    if (total > -1000) return { label: "Dim", emoji: "🌫️" };
    return { label: "Void", emoji: "🕳️" };
  }

  // Compute the total of an array of entries ({ points }).
  function totalOf(entries) {
    return (entries || []).reduce((sum, e) => sum + (e.points || 0), 0);
  }

  // Streak logic. Given the last logged date (YYYY-MM-DD), today's date, and
  // the current streak, return the updated streak count.
  // - same day  -> unchanged
  // - next day  -> +1
  // - any gap   -> reset to 1
  // - no history -> 1
  function updateStreak(lastDate, today, currentStreak) {
    if (!lastDate) return 1;
    if (lastDate === today) return currentStreak || 1;
    const oneDay = 24 * 60 * 60 * 1000;
    const diff = Math.round((Date.parse(today) - Date.parse(lastDate)) / oneDay);
    if (diff === 1) return (currentStreak || 0) + 1;
    return 1;
  }

  return { scoreEntry, tierFor, totalOf, updateStreak, RULES };
});
