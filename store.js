/* Local persistence. In a hosted version this maps to API calls + the database
   schema in docs/03-database-schema.md. No data leaves the device. */
window.SN = window.SN || {};

(function (SN) {
  "use strict";
  var KEY = "studynest.v2";
  var LEGACY = "studynest.v1";

  var defaults = {
    version: 2,
    profile: null,
    theme: "light",
    readerTheme: "paper",
    fontScale: 1,
    lineSpacing: 1.65,
    bookmarks: [],
    highlights: {},
    notes: [],
    lessonProgress: {},
    lastLesson: null,
    checkScores: {},
    attempts: [],
    mockDraft: null,
    sessions: [],
    timer: { running: false, phase: "focus", mode: "pomodoro", endAt: 0, startedAt: 0, focusMin: 25, breakMin: 5, subjectId: "", topic: "", goalMinutes: 60 },
    points: 0,
    streak: 0,
    lastActive: null,
    reviews: {},
    myDecks: [],
    planDone: [],
    sounds: { rain: 0, hum: 0, crickets: 0, brown: 0, muted: false, enabled: false },
    imported: { questions: [], lessons: [] },
    visited: false
  };

  var state = null;

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function migrate() {
    try {
      var old = localStorage.getItem(LEGACY);
      if (!old) return null;
      var v1 = JSON.parse(old);
      var s = clone(defaults);
      if (v1.profile) {
        s.profile = v1.profile;
        if (s.profile.subjects) s.profile.subjects = s.profile.subjects.map(function (x) { return x === "civic" ? "government" : x; });
      }
      ["bookmarks", "highlights", "attempts", "points", "streak", "lastActive", "reviews", "myDecks", "planDone", "theme", "visited"].forEach(function (k) {
        if (v1[k] !== undefined) s[k] = v1[k];
      });
      return s;
    } catch (e) { return null; }
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) state = Object.assign(clone(defaults), JSON.parse(raw));
      else state = migrate() || clone(defaults);
    } catch (e) { state = clone(defaults); }
    if (!state.imported) state.imported = { questions: [], lessons: [] };
    if (!state.timer) state.timer = clone(defaults.timer);
    if (!state.sounds) state.sounds = clone(defaults.sounds);
    applyTheme();
    touchStreak();
    return state;
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage full or blocked */ }
  }

  function get(k) { return state[k]; }
  function set(k, v) { state[k] = v; save(); return v; }
  function patch(obj) { Object.assign(state, obj); save(); }

  function applyTheme() {
    var theme = state.theme || "light";
    if (theme === "system") theme = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", theme);
  }

  function todayStr(d) {
    d = d || new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function touchStreak() {
    var today = todayStr();
    if (state.lastActive === today) return;
    var y = new Date(); y.setDate(y.getDate() - 1);
    state.streak = state.lastActive === todayStr(y) ? (state.streak || 0) + 1 : 1;
    state.lastActive = today;
    save();
  }

  function addPoints(n) { state.points = (state.points || 0) + n; save(); return state.points; }

  function recordAttempt(entry) {
    entry.id = "a" + Date.now();
    entry.date = new Date().toISOString();
    state.attempts.unshift(entry);
    if (state.attempts.length > 80) state.attempts.length = 80;
    addPoints(Math.max(2, Math.round((entry.score / (entry.max || 1)) * 15)));
    save();
    return entry;
  }

  function toggleBookmark(id) {
    var i = state.bookmarks.indexOf(id);
    if (i >= 0) state.bookmarks.splice(i, 1); else state.bookmarks.push(id);
    save();
    return i < 0;
  }
  function isBookmarked(id) { return state.bookmarks.indexOf(id) >= 0; }

  function addHighlight(lessonId, text, color) {
    (state.highlights[lessonId] = state.highlights[lessonId] || []).push({ text: text, color: color, at: Date.now() });
    save();
  }
  function clearHighlights(lessonId) { delete state.highlights[lessonId]; save(); }

  function addNote(lessonId, text) {
    var n = { id: "n" + Date.now(), lessonId: lessonId, text: text, at: Date.now() };
    state.notes.unshift(n);
    save();
    return n;
  }
  function deleteNote(id) {
    state.notes = state.notes.filter(function (n) { return n.id !== id; });
    save();
  }

  function markLesson(lessonId, pct, seconds, done) {
    var prev = state.lessonProgress[lessonId] || { pct: 0, seconds: 0, done: false };
    state.lessonProgress[lessonId] = {
      pct: Math.max(prev.pct || 0, Math.round(pct || 0)),
      seconds: (prev.seconds || 0) + (seconds || 0),
      lastAt: Date.now(),
      done: !!(done || prev.done || (pct || 0) >= 95)
    };
    save();
  }

  function gradeCard(key, rating) {
    var r = state.reviews[key] || { interval: 0, ease: 2.5, due: 0 };
    if (rating === "again") { r.interval = 0; r.ease = Math.max(1.3, r.ease - 0.2); }
    else if (rating === "good") { r.interval = r.interval === 0 ? 1 : Math.round(r.interval * r.ease); }
    else { r.interval = r.interval === 0 ? 3 : Math.round(r.interval * (r.ease + 0.5)); }
    r.due = Date.now() + r.interval * 86400000;
    state.reviews[key] = r;
    save();
    return r;
  }

  function dueCount(decks) {
    var n = 0, now = Date.now();
    decks.forEach(function (d) {
      d.cards.forEach(function (c, i) {
        var r = state.reviews[d.id + ":" + i];
        if (!r || r.due <= now) n++;
      });
    });
    return n;
  }

  function upsertDeck(deck) {
    var i = state.myDecks.findIndex(function (d) { return d.id === deck.id; });
    if (i >= 0) state.myDecks[i] = deck; else state.myDecks.push(deck);
    save();
  }

  function logSession(s) {
    s.id = "s" + Date.now();
    s.endedAt = Date.now();
    state.sessions.unshift(s);
    if (state.sessions.length > 400) state.sessions.length = 400;
    addPoints(Math.max(1, Math.round(s.minutes || 1)));
    save();
    return s;
  }

  function minutesToday() {
    var t = todayStr();
    return state.sessions.reduce(function (a, s) {
      return a + (todayStr(new Date(s.endedAt)) === t ? (s.minutes || 0) : 0);
    }, 0);
  }

  function reset() { state = clone(defaults); save(); }

  SN.store = {
    load: load, save: save, get: get, set: set, patch: patch, applyTheme: applyTheme,
    todayStr: todayStr, addPoints: addPoints, recordAttempt: recordAttempt,
    toggleBookmark: toggleBookmark, isBookmarked: isBookmarked,
    addHighlight: addHighlight, clearHighlights: clearHighlights,
    addNote: addNote, deleteNote: deleteNote, markLesson: markLesson,
    gradeCard: gradeCard, dueCount: dueCount, upsertDeck: upsertDeck,
    logSession: logSession, minutesToday: minutesToday, reset: reset
  };
})(window.SN);
