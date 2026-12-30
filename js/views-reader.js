/* Reading room: subject > topic > lesson, with reader preferences and checks. */
window.SN = window.SN || {};

(function (SN) {
  "use strict";
  var D = SN.data, I = SN.icons, A = SN.anim, S = SN.store, C = SN.content;
  var esc = SN.esc;
  var icon = I.icon;

  var active = null;          // { lessonId, startedAt, pct }
  var checkState = null;      // { lessonId, answers, checked }
  var readSearch = "";
  var speaking = false;
  var focusMode = false;

  function subjectIcon(subjectId) {
    var s = D.subjectById(subjectId);
    return icon(s ? s.icon : "book", 20);
  }

  function lessonProgress(id) { return (S.get("lessonProgress") || {})[id] || null; }

  function saveProgress() {
    if (!active) return;
    var seconds = Math.round((Date.now() - active.startedAt) / 1000);
    S.markLesson(active.lessonId, active.pct, seconds, active.pct >= 95);
    active.startedAt = Date.now();
  }
  function flush() {
    if (!active) return;
    saveProgress();
    active = null;
  }
  SN.beforeRoute = function () {
    flush();
    stopSpeech();
    document.body.classList.remove("focus-mode");
  };
  window.addEventListener("beforeunload", saveProgress);
  document.addEventListener("visibilitychange", function () { if (document.hidden) saveProgress(); });

  function stopSpeech() {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    speaking = false;
  }

  /* ---------------- Reading room home ---------------- */
  function subjectCards(group) {
    var prog = S.get("lessonProgress") || {};
    return D.subjects.filter(function (s) { return !group || s.group === group; }).map(function (s) {
      var ls = C.lessonsBySubject(s.id);
      var qs = C.questionsBySubject(s.id);
      var done = ls.filter(function (l) { return (prog[l.id] || {}).done; }).length;
      var pct = ls.length ? Math.round(done / ls.length * 100) : 0;
      return '<article class="card card--pad note-card reveal" data-subject="' + s.id + '">' +
        '<div class="note-card__top"><span class="chip">' + ls.length + ' lesson' + (ls.length === 1 ? "" : "s") + '</span>' +
        (pct ? '<span class="chip chip--verified">' + pct + '%</span>' : "") + '</div>' +
        '<h3 style="display:flex;gap:8px;align-items:center">' + subjectIcon(s.id) + ' ' + esc(s.name) + '</h3>' +
        '<p>' + (ls.length ? esc(ls[0].summary.slice(0, 96)) + '…' : 'No lessons yet.') + '</p>' +
        '<div class="progress-bar" style="margin-top:12px"><span style="width:' + pct + '%"></span></div>' +
        '<div class="note-card__meta"><span>' + qs.length + ' practice questions</span><span>' + icon("right", 14) + '</span></div>' +
        '</article>';
    }).join("");
  }

  function lessonMatches(q) {
    q = q.trim().toLowerCase();
    if (!q) return null;
    return C.allLessons().filter(function (l) {
      return (l.title + " " + l.topic + " " + D.subjectName(l.subjectId)).toLowerCase().indexOf(q) >= 0;
    });
  }

  function readHome() {
    var prog = S.get("lessonProgress") || {};
    var last = S.get("lastLesson");
    var lastLesson = last ? C.lessonById(last.lessonId) : null;
    var matches = lessonMatches(readSearch);

    return '<section class="page-enter">' +
      '<div class="page-head"><div class="eyebrow">Reading room</div><h1>Learn it properly.</h1>' +
        '<p>Short lessons with key points, a worked example and a five-question check. Your progress is saved as you read.</p></div>' +
      (lastLesson ? '<div class="card card--pad card--accent" style="margin-bottom:20px"><div class="card__title"><h3>Continue where you stopped</h3>' +
        '<span class="chip">' + Math.round((prog[lastLesson.id] || {}).pct || 0) + '% read</span></div>' +
        '<p style="margin-bottom:12px"><b>' + esc(lastLesson.title) + '</b> · ' + esc(D.subjectName(lastLesson.subjectId)) + ' · ' + esc(lastLesson.topic) + '</p>' +
        '<a class="btn btn--primary btn--sm" href="#/read/' + lastLesson.subjectId + '/' + encodeURIComponent(lastLesson.topic) + '/' + lastLesson.id + '">Resume ' + icon("right", 14) + '</a></div>' : '') +
      '<div class="field" style="max-width:420px"><label for="read-search" class="sr-only">Search lessons</label>' +
        '<div style="position:relative"><span style="position:absolute;left:12px;top:12px;color:var(--ink-faint)">' + icon("search", 18) + '</span>' +
        '<input id="read-search" type="search" placeholder="Search lessons, topics, subjects…" value="' + esc(readSearch) + '" style="padding-left:40px"></div></div>' +
      '<div id="read-search-results"' + (matches ? "" : " hidden") + ' style="margin-top:16px">' +
        (matches ? (matches.length ? matches.map(function (l) {
          return '<a class="list-row" href="#/read/' + l.subjectId + '/' + encodeURIComponent(l.topic) + '/' + l.id + '">' +
            '<span class="list-row__icon">' + subjectIcon(l.subjectId) + '</span><span class="list-row__body"><b>' + esc(l.title) + '</b>' +
            '<small>' + esc(D.subjectName(l.subjectId)) + ' · ' + esc(l.topic) + '</small></span><span class="list-row__end">' + icon("right", 16) + '</span></a>';
        }).join("") : '<div class="card card--pad muted">No lessons match that search. Try a subject or topic name.</div>') : "") +
      '</div>' +
      '<div id="read-subjects" style="margin-top:20px"' + (matches ? " hidden" : "") + '>' +
        D.groups.map(function (g) {
          var cards = subjectCards(g);
          if (!cards) return "";
          return '<div class="read-group"><div class="read-group__head">' + esc(g) + '</div><div class="card-grid">' + cards + '</div></div>';
        }).join("") + '</div>' +
    '</section>';
  }

  /* ---------------- Subject page ---------------- */
  function subjectPage(subjectId) {
    var s = D.subjectById(subjectId);
    if (!s) return missingSubject();
    var topics = C.topicsForSubject(subjectId);
    var ls = C.lessonsBySubject(subjectId);
    var prog = S.get("lessonProgress") || {};
    return '<section class="page-enter">' +
      '<div class="breadcrumbs"><a href="#/read">← Reading room</a></div>' +
      '<div class="page-head"><div class="eyebrow">' + esc(s.name) + ' · ' + esc(s.group) + '</div><h1>' + esc(s.name) + '</h1>' +
      '<p>' + ls.length + ' lesson' + (ls.length === 1 ? "" : "s") + ' · ' + C.questionsBySubject(subjectId).length + ' practice questions. Pick a topic to begin.</p>' +
      (function () {
        var used = (window.SN_CAREERS || []).filter(function (c) { return c.subjects.indexOf(subjectId) >= 0; });
        return used.length ? '<div class="career-links"><span class="faint" style="font-size:12px;align-self:center">Career paths:</span>' +
          used.map(function (c) { return '<a class="chip" href="#/careers">' + esc(c.name) + '</a>'; }).join("") + '</div>' : "";
      })() + '</div>' +
      (topics.length ? "" : '<div class="card card--pad" style="margin-bottom:16px"><b>Coming soon.</b> <span class="muted">No lessons or questions for this subject yet. Its topics will appear here once the syllabus content is added.</span></div>') +
      '<div class="card">' + topics.map(function (t) {
        var lessons = ls.filter(function (l) { return l.topic === t; });
        var done = lessons.filter(function (l) { return (prog[l.id] || {}).done; }).length;
        return '<div class="list-row" data-topic="' + esc(t) + '" role="link" tabindex="0">' +
          '<span class="list-row__icon">' + icon("notes", 20) + '</span>' +
          '<span class="list-row__body"><b>' + esc(t) + '</b><small>' + lessons.length + ' lesson' + (lessons.length === 1 ? "" : "s") + ' · ' + done + ' done</small></span>' +
          '<span class="list-row__end">' + icon("right", 16) + '</span></div>';
      }).join("") + '</div></section>';
  }

  /* ---------------- Topic page ---------------- */
  function topicPage(subjectId, topic) {
    var s = D.subjectById(subjectId);
    if (!s) return missingSubject();
    var lessons = C.lessonsBySubject(subjectId).filter(function (l) { return l.topic === topic; });
    var qs = C.questionsBySubject(subjectId).filter(function (q) { return q.topic === topic; });
    var prog = S.get("lessonProgress") || {};
    return '<section class="page-enter">' +
      '<div class="breadcrumbs"><a href="#/read">Reading room</a><span>/</span><a href="#/read/' + subjectId + '">' + esc(s.name) + '</a></div>' +
      '<div class="page-head"><div class="eyebrow">Topic</div><h1>' + esc(topic) + '</h1><p>' + esc(s.name) + ' · ' + lessons.length + ' lesson' + (lessons.length === 1 ? "" : "s") + ' · ' + qs.length + ' practice questions</p></div>' +
      (lessons.length ? '<div class="card">' + lessons.map(function (l) {
        var p = prog[l.id];
        return '<a class="list-row" href="#/read/' + subjectId + '/' + encodeURIComponent(topic) + '/' + l.id + '">' +
          '<span class="list-row__icon">' + icon(p && p.done ? "check" : "notes", 20) + '</span>' +
          '<span class="list-row__body"><b>' + esc(l.title) + '</b><small>' + l.minutes + ' min · ' + (p ? Math.round(p.pct) + '% read' : "not started") + '</small></span>' +
          '<span class="list-row__end">' + icon("right", 16) + '</span></a>';
      }).join("") + '</div>' : '<div class="card card--pad" style="text-align:center"><p class="muted">No lesson for this topic yet.</p></div>') +
      (qs.length ? '<div style="margin-top:20px"><a class="btn btn--secondary" href="#/tests/practice?subject=' + subjectId + '&topic=' + encodeURIComponent(topic) + '">' + icon("questions", 16) + ' Practise this topic (' + qs.length + ')</a></div>' : '') +
    '</section>';
  }

  function missingSubject() {
    return '<section class="page-enter page-head"><div class="eyebrow">Not found</div><h1>That subject does not exist.</h1>' +
      '<p>Pick another subject from the reading room.</p><a class="btn btn--primary" href="#/read">Back to reading room</a></section>';
  }

  /* ---------------- Reader ---------------- */
  function applyHighlights(root, lessonId) {
    var list = (S.get("highlights") || {})[lessonId] || [];
    if (!list.length) return;
    var article = root.querySelector(".lesson-prose");
    if (!article) return;
    var walker = document.createTreeWalker(article, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        var p = node.parentElement;
        if (!node.nodeValue.trim() || !p || p.closest("mark") || ["STYLE", "SCRIPT"].indexOf(p.tagName) >= 0) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (node) {
      list.forEach(function (h) {
        if (!h.text || !node.parentNode) return;
        var text = node.nodeValue, idx = text.indexOf(h.text);
        if (idx < 0) return;
        var frag = document.createDocumentFragment();
        if (idx) frag.appendChild(document.createTextNode(text.slice(0, idx)));
        var m = document.createElement("mark");
        m.style.background = h.color + "80";
        m.textContent = h.text;
        frag.appendChild(m);
        var rest = text.slice(idx + h.text.length);
        if (rest) frag.appendChild(document.createTextNode(rest));
        node.parentNode.replaceChild(frag, node);
      });
    });
  }

  function fiveQs(lesson) {
    return lesson.check.map(function (id) { return C.questionById(id); }).filter(Boolean);
  }

  function checkSection(lesson) {
    var qs = fiveQs(lesson);
    if (!qs.length) return '<div class="card card--pad muted">No check questions are available for this lesson yet.</div>';
    if (!checkState || checkState.lessonId !== lesson.id) checkState = { lessonId: lesson.id, answers: {}, checked: {} };
    var answered = qs.filter(function (q) { return checkState.checked[q.id]; });
    var score = answered.filter(function (q) { return checkState.answers[q.id] === q.answer; }).length;
    var complete = answered.length === qs.length;
    return '<div class="card card--pad" id="lesson-check" style="margin-top:32px">' +
      '<div class="card__title"><h3>Quick check</h3><span class="chip">' + answered.length + ' / ' + qs.length + ' answered</span></div>' +
      '<p class="muted" style="font-size:14px">Five questions on this lesson. You get feedback immediately.</p>' +
      qs.map(function (q, qi) {
        var checked = checkState.checked[q.id];
        var chosen = checkState.answers[q.id];
        return '<div style="padding:16px 0;border-bottom:1px solid var(--rule)" data-check-q="' + q.id + '">' +
          '<div style="display:flex;gap:12px;align-items:baseline"><b class="faint" style="font-family:var(--font-display)">' + (qi + 1) + '.</b>' +
          '<div style="flex:1"><div style="font-weight:600;margin-bottom:10px">' + esc(q.question) + '</div>' +
          q.options.map(function (o, oi) {
            var cls = "";
            if (checked) cls = oi === q.answer ? "correct" : oi === chosen ? "wrong" : "";
            else if (chosen === oi) cls = "selected";
            return '<button class="q-option ' + cls + '" data-check-opt="' + q.id + ":" + oi + '"><span class="key">' + "ABCD"[oi] + '</span><span>' + esc(o) + '</span>' +
              (checked && oi === q.answer ? '<span class="result-mark">' + icon("check", 16) + '</span>' : checked && oi === chosen ? '<span class="result-mark">' + icon("x", 16) + '</span>' : "") + '</button>';
          }).join("") +
          (checked ? '<div class="feedback ' + (chosen === q.answer ? "" : "bad") + '"><b>' + (chosen === q.answer ? "Correct." : "Not quite.") + '</b>' + esc(q.explanation) + '</div>' : "") +
          '</div></div></div>';
      }).join("") +
      (complete ? '<div class="btn-row" style="margin-top:16px"><span class="chip chip--verified">' + icon("check", 12) + ' Score ' + score + ' / ' + qs.length + '</span>' +
        '<button class="btn btn--secondary btn--sm" data-check-retry>' + icon("refresh", 14) + ' Try again</button></div>' : "") +
    '</div>';
  }

  function reader(lesson) {
    var subjectId = lesson.subjectId;
    var prog = lessonProgress(lesson.id) || { pct: 0 };
    var bookmarked = S.isBookmarked(lesson.id);
    var notes = (S.get("notes") || []).filter(function (n) { return n.lessonId === lesson.id; });
    var rTheme = S.get("readerTheme") || "paper";
    var scale = S.get("fontScale") || 1;
    var spacing = S.get("lineSpacing") || 1.65;
    var hl = (S.get("highlights") || {})[lesson.id] || [];

    return '<section class="page-enter reader" data-reader-theme="' + rTheme + '" style="--reader-scale:' + scale + ';--reader-lh:' + spacing + '">' +
      '<div class="breadcrumbs"><a href="#/read">Reading room</a><span>/</span><a href="#/read/' + subjectId + '">' + esc(D.subjectName(subjectId)) + '</a><span>/</span><a href="#/read/' + subjectId + '/' + encodeURIComponent(lesson.topic) + '">' + esc(lesson.topic) + '</a></div>' +
      '<div class="reader-toolbar" role="toolbar" aria-label="Reading options">' +
        '<div class="reader-tools-group" aria-label="Text size"><button class="btn btn--icon btn--sm" data-font="-1" aria-label="Smaller text">A−</button>' +
          '<button class="btn btn--icon btn--sm" data-font="1" aria-label="Larger text">A+</button></div>' +
        '<div class="reader-tools-group" aria-label="Line spacing"><button class="btn btn--icon btn--sm" data-spacing="-1" aria-label="Tighter lines">' + icon("filter", 14) + '</button>' +
          '<button class="btn btn--icon btn--sm" data-spacing="1" aria-label="Looser lines">' + icon("notes", 14) + '</button></div>' +
        '<select data-reader-theme aria-label="Reading theme"><option value="paper" ' + (rTheme === "paper" ? "selected" : "") + '>Paper</option><option value="sepia" ' + (rTheme === "sepia" ? "selected" : "") + '>Sepia</option><option value="night" ' + (rTheme === "night" ? "selected" : "") + '>Night</option></select>' +
        '<button class="btn btn--sm btn--secondary ' + (focusMode ? "on" : "") + '" data-focus aria-pressed="' + focusMode + '">' + icon("target", 14) + ' Focus</button>' +
        '<button class="btn btn--sm btn--secondary ' + (bookmarked ? "on" : "") + '" data-bookmark="' + lesson.id + '" aria-pressed="' + bookmarked + '">' + icon("bookmark", 14) + ' ' + (bookmarked ? "Saved" : "Save") + '</button>' +
        (window.speechSynthesis ? '<button class="btn btn--sm btn--secondary" data-speak>' + icon(speaking ? "x" : "play", 14) + ' ' + (speaking ? "Stop" : "Read aloud") + '</button>' : '') +
        '<div class="reader-tools-group swatches" aria-label="Highlight colour"><span class="faint" style="font-size:11px;align-self:center">Highlight:</span>' +
          ["#f2d07a", "#8fd6c9", "#f4b8a6"].map(function (c) { return '<button class="swatch" data-color="' + c + '" aria-label="Highlight ' + c + '" style="background:' + c + '"></button>'; }).join("") +
          (hl.length ? '<button class="btn btn--ghost btn--sm" data-clear-highlights>Clear</button>' : "") + '</div>' +
      '</div>' +
      '<div class="reader-progress" aria-hidden="true"><span id="reader-progress-bar" style="width:' + Math.round(prog.pct) + '%"></span></div>' +
      '<article class="lesson-prose">' +
        '<div class="lesson-head">' +
          '<div class="eyebrow">' + esc(D.subjectName(subjectId)) + ' · ' + esc(lesson.topic) + '</div>' +
          '<h1>' + esc(lesson.title) + '</h1>' +
          '<div class="lesson-meta"><span>' + icon("clock", 14) + ' ' + lesson.minutes + ' min</span><span>' + icon("questions", 14) + ' 5-question check</span>' +
            '<span>' + icon("check", 14) + ' ' + Math.round(prog.pct) + '% read</span></div>' +
        '</div>' +
        '<div class="lesson-hero">' + icon((D.subjectById(subjectId) || {}).icon || "book", 44) + '</div>' +
        '<h2>Summary</h2><p class="lead">' + esc(lesson.summary) + '</p>' +
        '<h2>Key points</h2><ul>' + lesson.keyPoints.map(function (k) { return '<li>' + esc(k) + '</li>'; }).join("") + '</ul>' +
        (lesson.worked ? '<h2>Worked example</h2><div class="worked"><div class="worked__head">' + esc(lesson.worked.title) + '</div><div class="worked__body">' +
          lesson.worked.steps.map(function (s, i) { return '<div class="step"><b>' + (i + 1) + '.</b><span>' + esc(s) + '</span></div>'; }).join("") + '</div></div>' : "") +
        (lesson.body || []).map(function (para) { return '<p>' + esc(para) + '</p>'; }).join("") +
        '<div class="faint" style="font-size:12px;margin-top:16px">Source: StudyNest original lesson · labelled practice content</div>' +
      '</article>' +
      '<div style="max-width:760px">' + checkSection(lesson) + '</div>' +
      '<div class="card card--pad" style="max-width:760px;margin-top:20px">' +
        '<div class="card__title"><h3>My notes</h3><span class="chip">' + notes.length + '</span></div>' +
        '<div class="field"><label for="note-input" class="sr-only">Add a note</label><textarea id="note-input" placeholder="Write a note for this lesson…" style="min-height:70px"></textarea></div>' +
        '<button class="btn btn--secondary btn--sm" data-add-note>Save note</button>' +
        (notes.length ? '<div style="margin-top:16px">' + notes.map(function (n) {
          return '<div class="plan-item"><div class="plan-item__body"><b>' + esc(n.text) + '</b><small>' + new Date(n.at).toLocaleString() + '</small></div>' +
            '<button class="btn btn--ghost btn--sm" data-del-note="' + n.id + '" aria-label="Delete note">' + icon("trash", 14) + '</button></div>';
        }).join("") + '</div>' : '<p class="faint" style="font-size:13px;margin-top:12px">No notes yet. Highlights and notes are saved on this device.</p>') +
      '</div>' +
    '</section>';
  }

  var readView = {
    title: function (p) { return p && p.length ? "Reading" : "Reading room"; },
    enter: function (params) {
      flush(); stopSpeech();
      focusMode = false;
      checkState = null;
      var lesson = params && params[2] ? C.lessonById(params[2]) : null;
      if (lesson) {
        var prog = lessonProgress(lesson.id);
        active = { lessonId: lesson.id, startedAt: Date.now(), pct: prog ? prog.pct : 0 };
      } else active = null;
    },
    render: function (p) {
      if (!p || !p.length) return readHome();
      if (p.length === 1) return subjectPage(p[0]);
      if (p.length === 2) return topicPage(p[0], p[1]);
      var lesson = C.lessonById(p[2]);
      if (!lesson) {
        return '<section class="page-enter page-head"><div class="eyebrow">Not found</div><h1>That lesson does not exist.</h1>' +
          '<a class="btn btn--primary" href="#/read">Back to reading room</a></section>';
      }
      return reader(lesson);
    },
    mount: function (root, p) {
      if (!p || !p.length) {
        var search = root.querySelector("#read-search");
        var results = root.querySelector("#read-search-results");
        var subjects = root.querySelector("#read-subjects");
        if (search) search.addEventListener("input", function () {
          readSearch = search.value;
          var q = readSearch.trim().toLowerCase();
          if (!q) { results.hidden = true; subjects.hidden = false; return; }
          var subjHits = D.subjects.filter(function (s) { return (s.name + " " + s.short).toLowerCase().indexOf(q) >= 0; });
          var lessonHits = lessonMatches(readSearch) || [];
          var html = subjHits.map(function (s) {
            return '<a class="list-row" href="#/read/' + s.id + '"><span class="list-row__icon">' + subjectIcon(s.id) + '</span>' +
              '<span class="list-row__body"><b>' + esc(s.name) + '</b><small>Subject · ' + esc(s.group) + '</small></span><span class="list-row__end">' + icon("right", 16) + '</span></a>';
          }).join("") + lessonHits.map(function (l) {
            return '<a class="list-row" href="#/read/' + l.subjectId + '/' + encodeURIComponent(l.topic) + '/' + l.id + '">' +
              '<span class="list-row__icon">' + subjectIcon(l.subjectId) + '</span><span class="list-row__body"><b>' + esc(l.title) + '</b>' +
              '<small>' + esc(D.subjectName(l.subjectId)) + ' · ' + esc(l.topic) + '</small></span><span class="list-row__end">' + icon("right", 16) + '</span></a>';
          }).join("");
          results.innerHTML = html || '<div class="card card--pad muted">No subjects or lessons match that search.</div>';
          results.hidden = false; subjects.hidden = true;
        });
        root.querySelectorAll("[data-subject]").forEach(function (el) {
          el.addEventListener("click", function () { location.hash = "#/read/" + el.getAttribute("data-subject"); });
        });
        return;
      }
      if (p.length === 1) {
        root.querySelectorAll("[data-topic]").forEach(function (el) {
          function go() { location.hash = "#/read/" + p[0] + "/" + encodeURIComponent(el.getAttribute("data-topic")); }
          el.addEventListener("click", go);
          el.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
        });
        return;
      }
      if (p.length !== 3) return;
      var lesson = C.lessonById(p[2]);
      if (!lesson) return;

      applyHighlights(root, lesson.id);

      /* progress on scroll */
      var article = root.querySelector(".lesson-prose");
      var bar = root.querySelector("#reader-progress-bar");
      var ticking = false;
      function updateProgress() {
        ticking = false;
        if (!article || !active) return;
        var rect = article.getBoundingClientRect();
        var total = rect.height - window.innerHeight * 0.4;
        var seen = Math.min(Math.max(0, window.innerHeight * 0.6 - rect.top), Math.max(total, 1));
        var pct = Math.min(100, Math.round(seen / Math.max(total, 1) * 100));
        if (pct > active.pct) {
          active.pct = pct;
          if (bar) bar.style.width = pct + "%";
          flushKeepAlive();
        }
      }
      function flushKeepAlive() {
        if (!active) return;
        S.markLesson(active.lessonId, active.pct, 0, active.pct >= 95);
      }
      function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(updateProgress); } }
      window.addEventListener("scroll", onScroll, { passive: true });
      root._cleanup = function () { window.removeEventListener("scroll", onScroll); };
      updateProgress();

      /* toolbar */
      root.querySelectorAll("[data-font]").forEach(function (b) {
        b.addEventListener("click", function () {
          var v = Math.min(1.4, Math.max(0.85, (S.get("fontScale") || 1) + Number(b.getAttribute("data-font")) * 0.08));
          S.set("fontScale", Math.round(v * 100) / 100);
          var prose = root.querySelector(".lesson-prose");
          if (prose) prose.style.setProperty("--reader-scale", S.get("fontScale"));
          root.querySelector(".reader").style.setProperty("--reader-scale", S.get("fontScale"));
        });
      });
      root.querySelectorAll("[data-spacing]").forEach(function (b) {
        b.addEventListener("click", function () {
          var v = Math.min(2.1, Math.max(1.4, (S.get("lineSpacing") || 1.65) + Number(b.getAttribute("data-spacing")) * 0.1));
          S.set("lineSpacing", Math.round(v * 100) / 100);
          root.querySelector(".reader").style.setProperty("--reader-lh", S.get("lineSpacing"));
        });
      });
      var themeSel = root.querySelector("[data-reader-theme]");
      if (themeSel) themeSel.addEventListener("change", function () {
        S.set("readerTheme", themeSel.value);
        root.querySelector(".reader").setAttribute("data-reader-theme", themeSel.value);
      });
      var focus = root.querySelector("[data-focus]");
      if (focus) focus.addEventListener("click", function () {
        focusMode = !focusMode;
        document.body.classList.toggle("focus-mode", focusMode);
        focus.setAttribute("aria-pressed", String(focusMode));
        focus.classList.toggle("on", focusMode);
      });
      var bm = root.querySelector("[data-bookmark]");
      if (bm) bm.addEventListener("click", function () {
        S.toggleBookmark(lesson.id);
        A.toast(S.isBookmarked(lesson.id) ? "Lesson saved" : "Bookmark removed");
        SN.rerender();
      });
      var speak = root.querySelector("[data-speak]");
      if (speak) speak.addEventListener("click", function () {
        if (speaking) { stopSpeech(); SN.rerender(); return; }
        var parts = [lesson.title, lesson.summary].concat(lesson.keyPoints);
        if (lesson.worked) parts.push(lesson.worked.title).push(lesson.worked.steps.join(" "));
        (lesson.body || []).forEach(function (b) { parts.push(b); });
        window.speechSynthesis.cancel();
        parts.forEach(function (t, i) {
          var u = new SpeechSynthesisUtterance(t);
          u.rate = 0.98; u.pitch = 1;
          if (i === parts.length - 1) u.onend = function () { speaking = false; };
          window.speechSynthesis.speak(u);
        });
        speaking = true;
        A.toast("Reading aloud");
        SN.rerender();
      });

      /* highlights */
      root.querySelectorAll(".swatch[data-color]").forEach(function (b) {
        b.addEventListener("click", function () {
          var sel = window.getSelection();
          var text = sel ? String(sel).trim().replace(/\s+/g, " ") : "";
          if (!text) { A.toast("Select some text first, then pick a colour.", "bad"); return; }
          if (text.length > 400) text = text.slice(0, 400);
          S.addHighlight(lesson.id, text, b.getAttribute("data-color"));
          sel.removeAllRanges();
          A.toast("Highlighted");
          SN.rerender();
        });
      });
      var clear = root.querySelector("[data-clear-highlights]");
      if (clear) clear.addEventListener("click", function () { S.clearHighlights(lesson.id); SN.rerender(); });

      /* check */
      root.querySelectorAll("[data-check-opt]").forEach(function (b) {
        b.addEventListener("click", function () {
          if (!checkState) return;
          var parts = b.getAttribute("data-check-opt").split(":");
          var qid = parts[0], oi = Number(parts[1]);
          if (checkState.checked[qid]) return;
          checkState.answers[qid] = oi;
          checkState.checked[qid] = true;
          var qs = fiveQs(lesson);
          var q = qs.filter(function (x) { return x.id === qid; })[0];
          if (q && oi === q.answer) S.addPoints(1);
          if (qs.every(function (x) { return checkState.checked[x.id]; })) {
            var score = qs.filter(function (x) { return checkState.answers[x.id] === x.answer; }).length;
            var prev = (S.get("checkScores") || {})[lesson.id];
            if (!prev || score > prev.score) {
              var cs = S.get("checkScores") || {};
              cs[lesson.id] = { score: score, max: qs.length, at: Date.now() };
              S.set("checkScores", cs);
              S.addPoints(score * 2);
              A.announce("Check complete. Score " + score + " out of " + qs.length);
            }
          }
          SN.rerender();
          var target = document.querySelector("#lesson-check");
          if (target) target.scrollIntoView({ block: "nearest" });
        });
      });
      var retry = root.querySelector("[data-check-retry]");
      if (retry) retry.addEventListener("click", function () { checkState = { lessonId: lesson.id, answers: {}, checked: {} }; SN.rerender(); });

      /* notes */
      var addNote = root.querySelector("[data-add-note]");
      if (addNote) addNote.addEventListener("click", function () {
        var input = root.querySelector("#note-input");
        var text = input.value.trim();
        if (!text) { A.toast("Write something first.", "bad"); return; }
        S.addNote(lesson.id, text);
        A.toast("Note saved"); SN.rerender();
      });
      root.querySelectorAll("[data-del-note]").forEach(function (b) {
        b.addEventListener("click", function () { S.deleteNote(b.getAttribute("data-del-note")); SN.rerender(); });
      });

      /* remember where the student is */
      S.set("lastLesson", { subjectId: lesson.subjectId, topic: lesson.topic, lessonId: lesson.id, at: Date.now() });
    }
  };

  SN.views = SN.views || {};
  SN.views.read = readView;
  SN.stopSpeech = stopSpeech;
})(window.SN);
