/* App bootstrap: hash router, search, theme, sound popover, PWA. */
(function (SN) {
  "use strict";
  var S = SN.store, I = SN.icons, A = SN.anim, D = SN.data;
  var esc = SN.esc;
  var navItems = [
    { key: "dashboard", label: "Dashboard", icon: "home", hash: "#/dashboard" },
    { key: "read", label: "Reading room", icon: "notes", hash: "#/read" },
    { key: "tests", label: "Tests", icon: "questions", hash: "#/tests" },
    { key: "timer", label: "Study timer", icon: "timer", hash: "#/timer" },
    { key: "flashcards", label: "Flashcards", icon: "cards", hash: "#/flashcards" }
  ];
  var STANDALONE = { home: 1, onboarding: 1, privacy: 1, terms: 1, contact: 1 };
  var META = {
    home: "Notes, practice questions, CBT mocks and a study timer for Nigerian students preparing for JAMB UTME, WAEC and NECO.",
    dashboard: "Your StudyNest dashboard: countdowns, today's study rhythm and progress.",
    read: "Lessons for every subject with key points, worked examples and a five-question check.",
    tests: "Practice, topic tests and a CBT-style JAMB mock exam with detailed results.",
    timer: "A timestamp-accurate study timer with ambient sound, streaks and a weekly chart.",
    flashcards: "Spaced-repetition flashcards for quick revision.",
    import: "Import your own practice questions and lessons into StudyNest."
  };

  var lastRoute = null;
  var cleanups = [];

  SN.addCleanup = function (fn) { if (typeof fn === "function") cleanups.push(fn); };
  function runCleanups() {
    var list = cleanups; cleanups = [];
    list.forEach(function (fn) { try { fn(); } catch (e) { if (window.console) console.warn(e); } });
  }

  function buildShell() {
    document.getElementById("rail").innerHTML =
      '<a class="rail__brand" href="#/">' + SN.brandMark(36) + '<span class="brand-name">Study<span>Nest</span></span></a>' +
      '<div class="rail__label">Study space</div>' +
      '<nav class="rail__nav" id="rail-nav" aria-label="Primary">' + navItems.map(function (n) {
        return '<a class="nav-link" data-nav="' + n.key + '" href="' + n.hash + '"><span class="nav-indicator"></span>' + I.icon(n.icon, 20) + n.label + '</a>';
      }).join("") + '</nav>' +
      '<div class="rail__spacer"></div>' +
      '<div class="rail__foot">' +
        '<div class="streak-chip">' + I.icon("flame", 20) + '<span id="rail-streak">0 day streak</span></div>' +
        '<a class="nav-link" href="#/bank" data-nav="bank">' + I.icon("people", 18) + ' Question bank</a>' +
        '<a class="nav-link" href="#/careers" data-nav="careers">' + I.icon("target", 18) + ' Career paths</a>' +
        '<a class="nav-link" href="#/import" data-nav="import">' + I.icon("upload", 18) + ' Import content</a>' +
        '<div class="faint" style="font-size:11px">Local build · your data stays on this device</div>' +
      '</div>';

    document.getElementById("tabbar").innerHTML = navItems.map(function (n) {
      return '<a data-tab="' + n.key + '" href="' + n.hash + '">' + I.icon(n.icon, 22) + '<span>' + n.label.split(" ")[0] + '</span></a>';
    }).join("");

    document.getElementById("search").innerHTML = I.icon("search", 18) +
      '<input id="search-input" type="search" placeholder="Search lessons, questions, cards…" aria-label="Search all content" autocomplete="off">' +
      '<div class="search-results" id="search-results" hidden></div>';
  }

  function parseRoute() {
    var raw = (location.hash || "").replace(/^#\/?/, "");
    var parts;
    try { parts = raw.split("/").filter(Boolean).map(decodeURIComponent); }
    catch (e) { parts = raw.split("/").filter(Boolean); }
    if (!parts.length) return { key: "home", params: [] };
    var key = parts[0];
    if (!SN.views[key]) key = "notfound";
    return { key: key, params: parts.slice(1) };
  }
  SN.parseRoute = parseRoute;

  function render(routeChanged) {
    runCleanups();
    var route = parseRoute();
    var view = SN.views[route.key] || SN.views.notfound;

    if (routeChanged) {
      if (SN.beforeRoute) SN.beforeRoute();
      if (lastRoute && lastRoute.key === "test" && route.key !== "test") SN.audio.resumeAmbient();
      if (route.key === "test" && (!lastRoute || lastRoute.key !== "test")) SN.audio.pauseAmbient();
      if (view.enter) view.enter(route.params);
    }

    var content = document.getElementById("content");
    content.innerHTML = view.render(route.params);

    var title = "";
    try { title = view.title(route.params); } catch (e) { title = ""; }
    document.title = (title ? title + " · " : "") + "StudyNest";
    var meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", META[route.key] || META.home);
    document.getElementById("crumbs").innerHTML = '<b>StudyNest</b> / ' + esc(title || "Home");
    var streak = document.getElementById("rail-streak");
    if (streak) streak.textContent = (S.get("streak") || 0) + " day streak";

    var standalone = !!STANDALONE[route.key];
    document.body.classList.toggle("route-standalone", standalone);
    navItems.forEach(function (n) {
      var on = n.key === route.key;
      Array.prototype.forEach.call(document.querySelectorAll('[data-nav="' + n.key + '"], [data-tab="' + n.key + '"]'), function (el) {
        el.classList.toggle("active", on);
      });
    });

    if (view.mount) view.mount(content, route.params);
    A.pageIn(content.firstElementChild);
    A.observeReveals(content);
    updateThemeButtons();
    window.scrollTo(0, 0);
    lastRoute = route;
  }

  SN.rerender = function () { render(false); };

  function handleRoute() { render(true); }

  /* ---------------- search ---------------- */
  function searchHits(q) {
    q = q.trim().toLowerCase();
    if (!q) return [];
    var hits = [];
    SN.content.allLessons().forEach(function (l) {
      if ((l.title + " " + l.topic + " " + D.subjectName(l.subjectId)).toLowerCase().indexOf(q) >= 0) {
        hits.push({ k: "Lesson · " + D.subjectShort(l.subjectId), t: l.title, r: "#/read/" + l.subjectId + "/" + encodeURIComponent(l.topic) + "/" + l.id });
      }
    });
    SN.content.allQuestions().forEach(function (x) {
      if (x.question.toLowerCase().indexOf(q) >= 0) hits.push({ k: "Practice question · " + D.subjectShort(x.subject), t: x.question.slice(0, 90), r: "#/tests/practice/" + x.subject });
    });
    D.subjects.forEach(function (s) {
      if ((s.name + " " + s.short).toLowerCase().indexOf(q) >= 0) hits.push({ k: "Subject", t: s.name, r: "#/read/" + s.id });
    });
    D.decks.concat(S.get("myDecks") || []).forEach(function (d) {
      if ((d.title + " " + d.description).toLowerCase().indexOf(q) >= 0) hits.push({ k: "Flashcards", t: d.title, r: "#/flashcards" });
    });
    return hits;
  }

  function bindSearch() {
    var input = document.getElementById("search-input");
    var box = document.getElementById("search-results");
    function show() {
      var hits = searchHits(input.value);
      box.innerHTML = "";
      if (!input.value.trim()) { box.hidden = true; return; }
      if (!hits.length) {
        var empty = document.createElement("button");
        empty.disabled = true;
        empty.textContent = "No matches";
        box.appendChild(empty);
      } else {
        hits.slice(0, 8).forEach(function (h) {
          var b = document.createElement("button");
          b.innerHTML = "<small>" + esc(h.k) + "</small>" + esc(h.t);
          b.addEventListener("click", function () { location.hash = h.r; box.hidden = true; input.value = ""; input.blur(); });
          box.appendChild(b);
        });
      }
      box.hidden = false;
    }
    input.addEventListener("input", show);
    input.addEventListener("focus", function () { if (input.value.trim()) show(); });
    input.addEventListener("keydown", function (e) { if (e.key === "Escape") { box.hidden = true; input.blur(); } });
    document.addEventListener("click", function (e) { if (!e.target.closest(".searchbox")) box.hidden = true; });
  }

  /* ---------------- theme ---------------- */
  function updateThemeButtons() {
    var dark = document.documentElement.getAttribute("data-theme") === "dark";
    Array.prototype.forEach.call(document.querySelectorAll("[data-theme-toggle]"), function (b) {
      b.innerHTML = I.icon(dark ? "sun" : "moon", 16);
      b.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
      if (b.classList.contains("btn--ghost") || b.classList.contains("btn--secondary")) b.innerHTML += " <span>" + (dark ? "Light mode" : "Dark mode") + "</span>";
    });
  }
  function bindTheme() {
    document.addEventListener("click", function (e) {
      var b = e.target.closest("[data-theme-toggle]");
      if (!b) return;
      S.set("theme", document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark");
      S.applyTheme();
      updateThemeButtons();
    });
  }

  /* ---------------- sound popover ---------------- */
  function bindSound() {
    var pop = document.getElementById("sound-pop");
    var open = function () {
      pop.innerHTML = SN.mixer.html();
      SN.mixer.mount(pop);
      pop.hidden = false;
    };
    document.addEventListener("click", function (e) {
      var b = e.target.closest("[data-sound-open]");
      if (b) { if (pop.hidden) open(); else pop.hidden = true; return; }
      if (!pop.hidden && !e.target.closest("#sound-pop")) pop.hidden = true;
    });
  }

  /* ---------------- network status ---------------- */
  function bindNetwork() {
    var chip = document.getElementById("net-status");
    function update() {
      var off = !navigator.onLine;
      chip.hidden = !off;
    }
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    update();
  }

  /* ---------------- service worker ---------------- */
  function registerSW() {
    if (!("serviceWorker" in navigator) || !/^https?:/.test(location.protocol)) return;
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () { /* offline support is optional */ });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    S.load();
    buildShell();
    bindTheme();
    bindSearch();
    bindSound();
    bindNetwork();
    updateThemeButtons();

    window.addEventListener("hashchange", handleRoute);
    handleRoute();
    registerSW();
    if (!S.get("visited")) {
      setTimeout(function () { A.toast("Tip: everything is labelled practice content. Explore freely."); }, 900);
    }
  });
})(window.SN);
