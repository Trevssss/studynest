/* Tests: practice, topic test, JAMB mock, CBT runner and results. */
window.SN = window.SN || {};

(function (SN) {
  "use strict";
  var D = SN.data, I = SN.icons, A = SN.anim, S = SN.store, C = SN.content, esc = SN.esc;
  var icon = I.icon;

  var runner = null;       // active test session (mirrored to store.mockDraft)
  var setup = null;        // setup form state
  var keyHandler = null;
  var ticker = null;
  var confirmOpen = false;
  var soundOnInTest = false;
  var online = { subject: "math", loading: false, error: "", result: null };

  function fmt(sec) {
    sec = Math.max(0, Math.round(sec));
    var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(s).padStart(2, "0");
  }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function profileSubs() {
    var p = S.get("profile") || {};
    var subs = (p.subjects || []).slice();
    ["english", "math", "physics", "chemistry"].forEach(function (x) { if (subs.length < 4 && subs.indexOf(x) < 0) subs.push(x); });
    if (subs.indexOf("english") > 0) { subs.splice(subs.indexOf("english"), 1); subs.unshift("english"); }
    return subs.slice(0, 4);
  }
  function defaultSetup() {
    return {
      practice: { subject: "math", topic: "", count: 10 },
      topic: { subject: "math", topics: [], count: 10, minutes: 10 },
      mock: { subjects: profileSubs() }
    };
  }
  function persist() { S.set("mockDraft", runner ? runner : null); }
  function loadDraft() { var d = S.get("mockDraft"); if (d && !d.submittedAt) runner = d; }
  function currentQ() { return runner ? C.questionById(runner.questions[runner.index].qid) : null; }
  function answeredCount() { return runner.questions.filter(function (x) { return runner.answers[x.qid] !== undefined; }).length; }

  /* ---------------- selection ---------------- */
  function startSession(kind, title, items, durationMin) {
    if (!items.length) { A.toast("No questions available for that choice yet.", "bad"); return; }
    var subs = [];
    items.forEach(function (x) { if (subs.indexOf(x.subject) < 0) subs.push(x.subject); });
    runner = {
      id: "r" + Date.now(), kind: kind, title: title, subjects: subs, questions: items,
      answers: {}, flags: [], checked: {}, index: 0, startedAt: Date.now(),
      deadline: durationMin ? Date.now() + durationMin * 60000 : 0,
      durationMin: durationMin || 0, full: items.length >= 180
    };
    confirmOpen = false;
    persist();
    location.hash = "#/test";
  }

  function startPractice(subject, topic, count) {
    var pool = C.questionsBySubject(subject).filter(function (q) { return !topic || q.topic === topic; });
    pool = shuffle(pool.slice());
    if (count && count < pool.length) pool = pool.slice(0, count);
    startSession("practice", "Practice · " + D.subjectName(subject), pool.map(function (q) { return { qid: q.id, subject: q.subject }; }), 0);
  }
  function startTopic(subject, topics, count, minutes) {
    var pool = C.questionsBySubject(subject).filter(function (q) { return !topics.length || topics.indexOf(q.topic) >= 0; });
    pool = shuffle(pool.slice());
    if (count && count < pool.length) pool = pool.slice(0, count);
    startSession("topic", "Topic test · " + D.subjectName(subject), pool.map(function (q) { return { qid: q.id, subject: q.subject }; }), minutes);
  }
  function startMock() {
    var subs = setup.mock.subjects;
    var unique = subs.filter(function (x, i) { return subs.indexOf(x) === i; });
    if (subs.length !== 4 || unique.length !== 4) { A.toast("Pick four different subjects.", "bad"); return; }
    if (subs[0] !== "english") { A.toast("Use of English is compulsory in the mock.", "bad"); return; }
    var items = [];
    subs.forEach(function (sid) {
      var need = sid === "english" ? SN.config.mock.englishCount : SN.config.mock.otherCount;
      var pool = shuffle(C.questionsBySubject(sid).slice()).slice(0, need);
      pool.forEach(function (q) { items.push({ qid: q.id, subject: sid }); });
    });
    if (!items.length) { A.toast("The question bank is empty.", "bad"); return; }
    var minutes = items.length >= 180 ? 120 : Math.max(30, Math.round(120 * items.length / 180));
    startSession("mock", "JAMB mock", items, minutes);
  }
  function startRetry(qids) {
    var items = qids.map(function (id) { var q = C.questionById(id); return q ? { qid: q.id, subject: q.subject } : null; }).filter(Boolean);
    startSession("practice", "Retry mistakes", items, 0);
  }

  /* ---------------- scoring ---------------- */
  function evaluate(r) {
    var perSubject = {}, perTopicMap = {};
    var correctTotal = 0;
    r.questions.forEach(function (item) {
      var q = C.questionById(item.qid);
      if (!q) return;
      var ok = r.answers[item.qid] === q.answer;
      if (ok) correctTotal++;
      var s = perSubject[item.subject] = perSubject[item.subject] || { correct: 0, asked: 0 };
      s.asked++; if (ok) s.correct++;
      var tk = item.subject + "|" + q.topic;
      var t = perTopicMap[tk] = perTopicMap[tk] || { subject: item.subject, topic: q.topic, correct: 0, asked: 0 };
      t.asked++; if (ok) t.correct++;
    });
    var perTopic = Object.keys(perTopicMap).map(function (k) { return perTopicMap[k]; });
    var score = correctTotal, max = r.questions.length, marks = null;
    if (r.kind === "mock") {
      marks = 0;
      Object.keys(perSubject).forEach(function (sid) {
        var s = perSubject[sid];
        s.mark = s.asked ? Math.round(s.correct / s.asked * 100) : 0;
        marks += s.mark;
      });
      score = marks; max = 400;
    }
    var timeSpent = Math.round((Date.now() - r.startedAt) / 1000);
    return { score: score, max: max, rawCorrect: correctTotal, rawMax: r.questions.length, perSubject: perSubject, perTopic: perTopic, timeSpent: timeSpent };
  }

  function finalize(auto) {
    if (!runner || runner.submittedAt) return;
    var r = runner;
    r.submittedAt = Date.now();
    var res = evaluate(r);
    var attempt = S.recordAttempt({
      kind: r.kind, title: r.title, mode: r.deadline ? "timed" : "practice",
      score: res.score, max: res.max, rawCorrect: res.rawCorrect, rawMax: res.rawMax,
      perSubject: res.perSubject, perTopic: res.perTopic, timeSpent: res.timeSpent,
      questions: r.questions.map(function (x) { return x.qid; }), answers: r.answers, durationMin: r.durationMin
    });
    runner = null;
    persist();
    confirmOpen = false;
    A.toast(auto ? "Time is up. Your test was submitted." : "Test submitted");
    location.hash = "#/test/result/" + attempt.id;
  }

  /* ---------------- CBT runner ---------------- */
  function choose(oi) {
    var item = runner.questions[runner.index], q = C.questionById(item.qid);
    if (runner.kind === "practice" && runner.checked[item.qid]) return;
    if (oi >= q.options.length) return;
    runner.answers[item.qid] = oi;
    if (runner.kind === "practice") {
      runner.checked[item.qid] = true;
      if (oi === q.answer) S.addPoints(1);
    }
    persist();
    SN.rerender();
  }
  function go(delta) {
    var next = runner.index + delta;
    if (next >= 0 && next < runner.questions.length) { runner.index = next; persist(); SN.rerender(); }
  }
  function jump(i) { runner.index = i; persist(); SN.rerender(); }
  function toggleFlag() {
    var qid = runner.questions[runner.index].qid;
    var i = runner.flags.indexOf(qid);
    if (i >= 0) runner.flags.splice(i, 1); else runner.flags.push(qid);
    persist(); SN.rerender();
  }

  function questionGrid() {
    var groups = {};
    runner.questions.forEach(function (it, idx) {
      (groups[it.subject] = groups[it.subject] || []).push({ idx: idx, qid: it.qid });
    });
    return '<div class="cbt-grid card card--pad">' + Object.keys(groups).map(function (sid) {
      return '<div class="cbt-grid__group"><div class="cbt-grid__label">' + esc(D.subjectShort(sid)) +
        '<span>' + groups[sid].filter(function (x) { return runner.answers[x.qid] !== undefined; }).length + '/' + groups[sid].length + '</span></div>' +
        '<div class="cbt-grid__nums">' + groups[sid].map(function (x) {
          var cls = (runner.answers[x.qid] !== undefined ? " answered" : "") + (runner.flags.indexOf(x.qid) >= 0 ? " flagged" : "") + (runner.index === x.idx ? " current" : "");
          return '<button class="' + cls + '" data-jump="' + x.idx + '" aria-label="Question ' + (x.idx + 1) + '">' + (x.idx + 1) + '</button>';
        }).join("") + '</div></div>';
    }).join("") +
    '<div class="cbt-legend"><span><i class="lg answered"></i>Answered</span><span><i class="lg flagged"></i>Flagged</span><span><i class="lg current"></i>Current</span></div></div>';
  }

  function cbtScreen() {
    var item = runner.questions[runner.index];
    var q = C.questionById(item.qid);
    if (!q) { runner.index = Math.min(runner.index, runner.questions.length - 1); q = C.questionById(runner.questions[runner.index].qid); item = runner.questions[runner.index]; }
    var chosen = runner.answers[item.qid];
    var checked = runner.kind === "practice" && runner.checked[item.qid];
    var correct = checked && chosen === q.answer;
    var left = runner.deadline ? Math.max(0, Math.ceil((runner.deadline - Date.now()) / 1000)) : 0;
    var subjectIdx = runner.subjects.indexOf(item.subject);

    return '<section class="page-enter cbt">' +
      '<div class="cbt-top">' +
        '<div><button class="btn btn--ghost btn--sm" data-exit>' + icon("left", 16) + ' Save & exit</button>' +
        '<h1 class="cbt-title">' + esc(runner.title) + '</h1>' +
        '<div class="cbt-sub">' + answeredCount() + ' of ' + runner.questions.length + ' answered' +
          (runner.kind !== "practice" ? ' · ' + runner.durationMin + ' min' : ' · untimed practice') + '</div></div>' +
        '<div class="cbt-top__right">' +
          (runner.deadline ? '<div class="cbt-timer" id="cbt-timer" role="timer" aria-live="off">' + fmt(left) + '</div>' : '<span class="chip">Practice</span>') +
          '<button class="btn btn--secondary btn--sm" data-test-sound>' + icon(soundOnInTest ? "star" : "moon", 14) + ' ' + (soundOnInTest ? "Sound on" : "Sound off") + '</button>' +
          '<button class="btn btn--primary btn--sm" data-submit>Submit</button>' +
        '</div>' +
      '</div>' +
      (runner.kind === "mock" ? '<div class="cbt-tabs" role="tablist" aria-label="Subjects">' + runner.subjects.map(function (sid, i) {
        return '<button role="tab" aria-selected="' + (i === subjectIdx) + '" class="' + (i === subjectIdx ? "active" : "") + '" data-subject-tab="' + sid + '">' + esc(D.subjectShort(sid)) + '</button>';
      }).join("") + '</div>' : '') +
      '<div class="cbt-layout">' +
        '<div class="cbt-main">' +
          '<div class="card card--pad cbt-q">' +
            '<div class="cbt-q__head"><span class="q-num">Question ' + (runner.index + 1) + ' of ' + runner.questions.length + '</span>' +
              '<span class="chip">' + esc(D.subjectShort(item.subject)) + '</span>' +
              '<span class="chip chip--sample">' + icon("info", 12) + ' Practice question</span>' +
              '<button class="btn btn--ghost btn--sm" data-report-q style="margin-left:auto">' + icon("alert", 14) + ' Report</button>' +
              '<button class="btn btn--ghost btn--sm" data-flag>' + icon("flag", 14) + ' ' + (runner.flags.indexOf(item.qid) >= 0 ? "Flagged" : "Flag") + '</button></div>' +
            '<div class="cbt-q__text">' + esc(q.question) + '</div>' +
            q.options.map(function (o, oi) {
              var cls = "";
              if (checked) cls = oi === q.answer ? "correct" : oi === chosen ? "wrong" : "";
              else if (chosen === oi) cls = "selected";
              return '<button class="q-option ' + cls + '" data-opt="' + oi + '"><span class="key">' + "ABCD"[oi] + '</span><span>' + esc(o) + '</span>' +
                (checked && oi === q.answer ? '<span class="result-mark">' + icon("check", 16) + '</span>' : checked && oi === chosen ? '<span class="result-mark">' + icon("x", 16) + '</span>' : "") + '</button>';
            }).join("") +
            (checked ? '<div class="feedback ' + (correct ? "" : "bad") + '"><b>' + (correct ? "Correct." : "Not quite.") + '</b>' + esc(q.explanation) + '</div>' : '') +
            '<div class="cbt-nav">' +
              '<button class="btn btn--secondary btn--sm" data-prev ' + (runner.index === 0 ? "disabled" : "") + '>' + icon("left", 14) + ' Previous <kbd>P</kbd></button>' +
              (runner.index === runner.questions.length - 1 ?
                '<button class="btn btn--primary btn--sm" data-submit>Finish ' + icon("check", 14) + '</button>' :
                '<button class="btn btn--primary btn--sm" data-next>Next ' + icon("right", 14) + ' <kbd>N</kbd></button>') +
            '</div>' +
            (runner.kind !== "practice" ? '<div class="cbt-keys faint">Keyboard: <kbd>A</kbd>–<kbd>D</kbd> choose · <kbd>N</kbd> next · <kbd>P</kbd> previous</div>' : '') +
          '</div>' +
        '</div>' +
        questionGrid() +
      '</div>' +
      (confirmOpen ? '<div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="confirm-title">' +
        '<div class="modal"><h3 id="confirm-title">Submit this test?</h3>' +
        '<p class="muted">' + answeredCount() + ' answered · ' + (runner.questions.length - answeredCount()) + ' unanswered · ' + runner.flags.length + ' flagged.</p>' +
        '<p class="faint" style="font-size:13px">You cannot change answers after submitting.</p>' +
        '<div class="btn-row" style="justify-content:flex-end"><button class="btn btn--secondary" data-cancel-submit>Keep working</button>' +
        '<button class="btn btn--primary" data-confirm-submit>Submit now</button></div></div></div>' : "") +
    '</section>';
  }

  /* ---------------- results ---------------- */
  function attemptById(id) { return (S.get("attempts") || []).filter(function (a) { return a.id === id; })[0] || null; }

  function resultView(id) {
    var attempts = S.get("attempts") || [];
    var a = id ? attemptById(id) : attempts[0];
    if (!a) {
      return '<section class="page-enter page-head"><div class="eyebrow">Results</div><h1>No results yet.</h1>' +
        '<p>Take a practice set, a topic test or a mock and your score will appear here.</p><a class="btn btn--primary" href="#/tests">Go to tests</a></section>';
    }
    var pct = Math.round(a.score / (a.max || 1) * 100);
    var wrong = (a.questions || []).filter(function (qid) {
      var q = C.questionById(qid);
      return q && a.answers[qid] !== q.answer;
    });
    var subjEntries = Object.keys(a.perSubject || {});
    return '<section class="page-enter">' +
      '<div class="breadcrumbs"><a href="#/tests">← Tests</a></div>' +
      '<div class="result-hero">' +
        '<div class="progress-ring" data-ring="' + (a.kind === "mock" ? Math.round(a.score / 400 * 100) : pct) + '"><svg viewBox="0 0 100 100"><circle class="track" cx="50" cy="50" r="42"/><circle class="bar" cx="50" cy="50" r="42"/></svg></div>' +
        '<div><div class="eyebrow">' + esc(a.kind === "mock" ? "Mock exam" : a.kind === "topic" ? "Topic test" : "Practice") + ' · ' + new Date(a.date).toLocaleDateString() + '</div>' +
        '<h2>' + a.score + ' / ' + a.max + (a.kind === "mock" ? ' <small style="font-family:var(--font-body);font-size:14px;color:var(--ink-soft)">(' + a.rawCorrect + '/' + a.rawMax + ' correct)</small>' : ' · ' + pct + '%') + '</h2>' +
        '<p class="muted">Time spent: ' + fmt(a.timeSpent) + (a.mode === "timed" ? ' · timed' : ' · practice') + '</p>' +
        '<div class="btn-row">' + (wrong.length ? '<button class="btn btn--primary btn--sm" data-retry-mistakes>' + icon("refresh", 14) + ' Retry my mistakes (' + wrong.length + ')</button>' : '') +
        '<a class="btn btn--secondary btn--sm" href="#/tests">New test</a></div></div></div>' +
      (a.kind === "mock" && subjEntries.length ? '<h3 style="margin:8px 0 12px">By subject</h3><div class="card card--pad" style="margin-bottom:24px">' +
        subjEntries.map(function (sid) {
          var s = a.perSubject[sid];
          return '<div class="freq-row" style="grid-template-columns:120px 1fr 96px"><span>' + esc(D.subjectShort(sid)) + '</span>' +
            '<div class="progress-bar"><span style="width:' + (s.mark || 0) + '%"></span></div><b>' + (s.mark || 0) + '/100</b>' +
            '<small class="faint" style="grid-column:2/4;margin-top:-4px">' + s.correct + ' of ' + s.asked + ' correct</small></div>';
        }).join("") + '</div>' : '') +
      '<h3 style="margin:8px 0 12px">By topic</h3>' +
      '<div class="table-wrap card" style="padding:8px 16px;margin-bottom:24px"><table class="table"><thead><tr><th>Topic</th><th>Correct</th><th>Accuracy</th><th></th></tr></thead><tbody>' +
        (a.perTopic || []).map(function (t) {
          var acc = t.asked ? Math.round(t.correct / t.asked * 100) : 0;
          return '<tr><td><b>' + esc(t.topic) + '</b><div class="faint" style="font-size:11px">' + esc(D.subjectName(t.subject)) + '</div></td>' +
            '<td>' + t.correct + ' / ' + t.asked + '</td><td>' + acc + '%</td>' +
            '<td>' + (acc < 60 ? '<a class="btn btn--ghost btn--sm" href="' + topicLink(t.subject, t.topic) + '">Review ' + icon("right", 12) + '</a>' : '<span class="chip chip--verified">Strong</span>') + '</td></tr>';
        }).join("") + '</tbody></table></div>' +
      '<h3 style="margin:8px 0 12px">' + (wrong.length ? "Every missed question, explained" : "No missed questions") + '</h3>' +
      (wrong.length ? wrong.map(function (qid) {
        var q = C.questionById(qid);
        var chosen = a.answers[qid];
        return '<div class="card card--pad" style="margin-bottom:12px"><div class="eyebrow">' + esc(D.subjectShort(q.subject)) + ' · ' + esc(q.topic) + '</div>' +
          '<b>' + esc(q.question) + '</b>' +
          '<div style="margin-top:10px">' + q.options.map(function (o, oi) {
            return '<div class="review-opt ' + (oi === q.answer ? "correct" : oi === chosen ? "wrong" : "") + '">' +
              '<span class="key">' + "ABCD"[oi] + '</span><span>' + esc(o) + '</span>' +
              (oi === q.answer ? '<span class="result-mark">' + icon("check", 14) + ' correct</span>' : oi === chosen ? '<span class="result-mark">' + icon("x", 14) + ' your answer</span>' : "") + '</div>';
          }).join("") + (chosen === undefined ? '<div class="faint" style="font-size:12px;margin-top:6px">You did not answer this one.</div>' : "") + '</div>' +
          '<div class="feedback" style="margin-top:12px"><b>Why</b>' + esc(q.explanation) + '</div></div>';
      }).join("") : '<div class="notice">' + icon("check", 20) + '<div>Every question in this test was correct. Try a harder topic or a mock.</div></div>') +
    '</section>';
  }

  function topicLink(subjectId, topic) {
    var lesson = C.lessonForTopic(subjectId, topic);
    return lesson ? "#/read/" + subjectId + "/" + encodeURIComponent(topic) + "/" + lesson.id : "#/read/" + subjectId + "/" + encodeURIComponent(topic);
  }

  /* ---------------- setup screens ---------------- */
  function subjectOptions(sel) {
    return D.subjects.map(function (s) { return '<option value="' + s.id + '" ' + (sel === s.id ? "selected" : "") + '>' + esc(s.name) + '</option>'; }).join("");
  }

  function testsHub() {
    var attempts = S.get("attempts") || [];
    var draft = S.get("mockDraft");
    var weak = {};
    attempts.forEach(function (a) {
      (a.perTopic || []).forEach(function (t) {
        var k = t.subject + "|" + t.topic;
        var w = weak[k] = weak[k] || { subject: t.subject, topic: t.topic, correct: 0, asked: 0 };
        w.correct += t.correct; w.asked += t.asked;
      });
    });
    var weakList = Object.keys(weak).map(function (k) { return weak[k]; })
      .filter(function (w) { return w.asked && w.correct / w.asked < 0.6; })
      .sort(function (a, b) { return a.correct / a.asked - b.correct / b.asked; }).slice(0, 5);

    return '<section class="page-enter">' +
      '<div class="page-head"><div class="eyebrow">Practise</div><h1>Tests</h1><p>Practice with instant answers, drill chosen topics under a clock, or sit a full CBT-style JAMB mock.</p></div>' +
      (draft ? '<div class="card card--pad card--accent" style="margin-bottom:16px"><div class="card__title"><h3>Test in progress</h3><span class="chip chip--sample">Resume</span></div>' +
        '<p class="muted" style="margin-bottom:12px">' + esc(draft.title) + ' · ' + Object.keys(draft.answers || {}).length + ' answered · ' +
        (draft.deadline ? fmt(Math.max(0, Math.ceil((draft.deadline - Date.now()) / 1000))) + ' left' : "untimed") + '</p>' +
        '<a class="btn btn--primary btn--sm" href="#/test">Resume test ' + icon("right", 14) + '</a></div>' : '') +
      '<div class="card-grid" style="margin-bottom:28px">' +
        '<article class="card card--pad reveal"><div class="list-row__icon" style="margin-bottom:12px">' + icon("notes", 20) + '</div>' +
          '<h3>Practice</h3><p class="muted" style="font-size:14px">One question at a time with the answer and explanation straight away.</p>' +
          '<a class="btn btn--secondary btn--sm" href="#/tests/practice">Start practice</a></article>' +
        '<article class="card card--pad reveal"><div class="list-row__icon" style="margin-bottom:12px">' + icon("timer", 20) + '</div>' +
          '<h3>Topic test</h3><p class="muted" style="font-size:14px">Choose topics, question count and time. Timed, CBT-style.</p>' +
          '<a class="btn btn--secondary btn--sm" href="#/tests/topic">Set up a test</a></article>' +
        '<article class="card card--pad reveal"><div class="list-row__icon" style="margin-bottom:12px">' + icon("target", 20) + '</div>' +
          '<h3>JAMB mock</h3><p class="muted" style="font-size:14px">Four subjects, CBT screen, scored out of 400. Uses what the bank has.</p>' +
          '<a class="btn btn--primary btn--sm" href="#/tests/mock">Configure mock</a></article>' +
      '</div>' +
      onlineSection() +
      '<div class="dash-grid">' +
        '<div class="card card--pad"><div class="card__title"><h3>Recent results</h3><span class="chip">' + attempts.length + '</span></div>' +
          (attempts.length ? '<div>' + attempts.slice(0, 5).map(function (a) {
            return '<a class="list-row" href="#/test/result/' + a.id + '">' +
              '<span class="list-row__icon">' + icon(a.kind === "mock" ? "target" : a.kind === "topic" ? "timer" : "notes", 20) + '</span>' +
              '<span class="list-row__body"><b>' + esc(a.title || a.kind) + '</b><small>' + new Date(a.date).toLocaleString() + ' · ' + a.score + '/' + a.max + '</small></span>' +
              '<span class="list-row__end">' + icon("right", 16) + '</span></a>';
          }).join("") + '</div>' : '<p class="muted">No tests yet. Start with a practice set.</p>') +
        '</div>' +
        '<div class="card card--pad"><div class="card__title"><h3>Weak topics</h3></div>' +
          (weakList.length ? weakList.map(function (w) {
            return '<a class="list-row" href="' + topicLink(w.subject, w.topic) + '">' +
              '<span class="list-row__icon" style="color:var(--vermilion)">' + icon("alert", 20) + '</span>' +
              '<span class="list-row__body"><b>' + esc(w.topic) + '</b><small>' + esc(D.subjectName(w.subject)) + ' · ' + Math.round(w.correct / w.asked * 100) + '% correct</small></span>' +
              '<span class="list-row__end">Review ' + icon("right", 14) + '</span></a>';
          }).join("") : '<p class="muted">Finish a test and topics you find hard will appear here, linked to lessons.</p>') +
        '</div>' +
      '</div></section>';
  }

  function onlineSection() {
    var r = online.result;
    return '<div class="card card--pad" style="margin-bottom:24px">' +
      '<div class="card__title"><h3>Past questions online</h3><span class="chip">ALOC / SdashAPI</span></div>' +
      '<p class="muted" style="font-size:13px;margin-bottom:12px">Fetched by the StudyNest server, so API keys never reach this page. Sandbox content is development-only and is never stored.</p>' +
      '<div class="btn-row" style="margin-bottom:12px">' +
        '<select data-online-subject aria-label="Subject for online questions">' + subjectOptions(online.subject) + '</select>' +
        '<button class="btn btn--secondary btn--sm" data-online-fetch ' + (online.loading ? "disabled" : "") + '>' + (online.loading ? "Fetching…" : icon("globe", 14) + ' Fetch 5 questions') + '</button>' +
      '</div>' +
      (online.error ? '<div class="notice">' + icon("alert", 20) + '<div>' + esc(online.error) + '</div></div>' : "") +
      (r && r.ok ? '<div class="faint" style="font-size:12px;margin-bottom:8px">Provider: <b>' + esc(r.provider) + '</b>' + (r.meta && r.meta.sandbox ? ' · <span style="color:var(--gold-deep)">Sandbox (dev only)</span>' : "") + (r.meta && r.meta.warnings && r.meta.warnings.length ? ' · ' + esc(r.meta.warnings.join(" · ")) : "") + '</div>' +
        (r.questions.length ? r.questions.map(function (q) {
          return '<div style="padding:12px 0;border-top:1px solid var(--rule)">' +
            '<div class="eyebrow">' + esc(q.source) + ' · ' + esc(q.topic) + (q.year ? ' · ' + q.year : "") + '</div>' +
            '<div style="font-weight:600;margin-bottom:8px">' + esc(q.question) + '</div>' +
            q.options.map(function (o, i) { return '<div class="review-opt ' + (i === q.answer ? "correct" : "") + '"><span class="key">' + "ABCD"[i] + '</span><span>' + esc(o) + '</span></div>'; }).join("") +
            (q.explanation ? '<div class="faint" style="font-size:12px;margin-top:6px">' + esc(q.explanation) + '</div>' : "") +
            '<button class="btn btn--ghost btn--sm" data-report-online data-provider="' + esc(q.provider) + '" data-qid="' + esc(q.providerQuestionId) + '">' + icon("alert", 12) + ' Report this question</button>' +
          '</div>';
        }).join("") : '<p class="muted">No questions returned.</p>') : r && !r.ok ? '<div class="notice">' + icon("alert", 20) + '<div>' + esc(r.error || "No provider returned questions") + '</div></div>' : "") +
    '</div>';
  }

  function fetchOnline() {
    online.loading = true; online.error = ""; online.result = null;
    SN.rerender();
    fetch("/api/questions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ exam: "jamb", subject: online.subject, count: 5 }) })
      .then(function (res) { return res.json(); })
      .then(function (json) { online.loading = false; online.result = json; SN.rerender(); })
      .catch(function () { online.loading = false; online.error = "The question service is not reachable. Run server.js (or check the deployment)."; SN.rerender(); });
  }

  function practiceSetup(p) {
    var st = setup.practice;
    if (p && p[1]) st.subject = p[1];
    if (p && p[2]) st.topic = p[2];
    var topics = C.topicsForSubject(st.subject);
    var pool = C.questionsBySubject(st.subject).filter(function (q) { return !st.topic || q.topic === st.topic; });
    var shown = st.count ? Math.min(st.count, pool.length) : pool.length;
    return '<section class="page-enter" style="max-width:760px">' +
      '<div class="breadcrumbs"><a href="#/tests">← Tests</a></div>' +
      '<div class="page-head"><div class="eyebrow">Practice</div><h1>Practice mode</h1><p>Instant feedback after each answer, with an explanation. No clock.</p></div>' +
      '<div class="card card--pad">' +
        '<div class="field"><label for="pr-subject">Subject</label><select id="pr-subject" data-pr="subject"><option value="">All subjects</option>' + subjectOptions(st.subject) + '</select></div>' +
        '<div class="field"><label for="pr-topic">Topic</label><select id="pr-topic" data-pr="topic"><option value="">All topics</option>' +
          topics.map(function (t) { return '<option value="' + esc(t) + '" ' + (st.topic === t ? "selected" : "") + '>' + esc(t) + '</option>'; }).join("") + '</select></div>' +
        '<div class="field"><label for="pr-count">Questions</label><select id="pr-count" data-pr="count">' +
          [5, 10, 20, 0].map(function (n) { return '<option value="' + n + '" ' + (st.count === n ? "selected" : "") + '>' + (n ? n : "All available") + '</option>'; }).join("") + '</select></div>' +
        '<div class="notice" style="margin-bottom:16px">' + icon("info", 20) + '<div><b>' + pool.length + '</b> questions available for this choice' +
          (st.subject ? '' : ' (pick a subject to focus)') + '. ' + (shown ? 'This session will have <b>' + shown + '</b>.' : 'Nothing matches yet.') + '</div></div>' +
        '<button class="btn btn--primary" data-start-practice ' + (pool.length ? "" : "disabled") + '>Start practice ' + icon("right", 16) + '</button>' +
      '</div></section>';
  }

  function topicSetup() {
    var st = setup.topic;
    var topics = C.topicsForSubject(st.subject);
    var pool = C.questionsBySubject(st.subject).filter(function (q) { return !st.topics.length || st.topics.indexOf(q.topic) >= 0; });
    var count = st.count && st.count < pool.length ? st.count : pool.length;
    return '<section class="page-enter" style="max-width:760px">' +
      '<div class="breadcrumbs"><a href="#/tests">← Tests</a></div>' +
      '<div class="page-head"><div class="eyebrow">Topic test</div><h1>Build a timed test</h1><p>Choose one subject, any topics, how many questions and how long.</p></div>' +
      '<div class="card card--pad">' +
        '<div class="field"><label for="tt-subject">Subject</label><select id="tt-subject" data-tt="subject">' + subjectOptions(st.subject) + '</select></div>' +
        '<div class="field"><span class="lbl">Topics (none selected = all)</span><div class="btn-row">' + topics.map(function (t) {
          return '<button class="topic-pill ' + (st.topics.indexOf(t) >= 0 ? "active" : "") + '" data-tt-topic="' + esc(t) + '">' + esc(t) + ' · ' + C.questionsBySubject(st.subject).filter(function (q) { return q.topic === t; }).length + '</button>';
        }).join("") + '</div></div>' +
        '<div class="exam-date-row" style="grid-template-columns:1fr 1fr">' +
          '<div class="field"><label for="tt-count">Questions</label><select id="tt-count" data-tt="count">' +
            [5, 10, 20, 40].map(function (n) { return '<option value="' + n + '" ' + (st.count === n ? "selected" : "") + '>' + n + '</option>'; }).join("") + '</select></div>' +
          '<div class="field"><label for="tt-min">Minutes</label><select id="tt-min" data-tt="minutes">' +
            [5, 10, 15, 20, 30, 45].map(function (n) { return '<option value="' + n + '" ' + (st.minutes === n ? "selected" : "") + '>' + n + ' min</option>'; }).join("") + '</select></div>' +
        '</div>' +
        '<div class="notice" style="margin-bottom:16px">' + icon("info", 20) + '<div><b>' + pool.length + '</b> questions match. This test will use <b>' + count + '</b>' +
          (count < st.count ? ' (fewer than ' + st.count + ' because the bank has no more)' : '') + ' in ' + st.minutes + ' minutes.</div></div>' +
        '<button class="btn btn--primary" data-start-topic ' + (pool.length ? "" : "disabled") + '>Start test ' + icon("right", 16) + '</button>' +
      '</div></section>';
  }

  function mockSetup() {
    var subs = setup.mock.subjects;
    var rows = subs.map(function (sid, i) {
      var need = i === 0 ? SN.config.mock.englishCount : SN.config.mock.otherCount;
      var have = C.questionsBySubject(sid).length;
      return { sid: sid, need: need, have: have, take: Math.min(need, have) };
    });
    var total = rows.reduce(function (a, r) { return a + r.take; }, 0);
    var minutes = total >= 180 ? 120 : Math.max(30, Math.round(120 * total / 180));
    var unique = subs.filter(function (x, i) { return subs.indexOf(x) === i; }).length === 4;
    return '<section class="page-enter" style="max-width:820px">' +
      '<div class="breadcrumbs"><a href="#/tests">← Tests</a></div>' +
      '<div class="page-head"><div class="eyebrow">Mock exam</div><h1>JAMB mock</h1><p>Four subjects in CBT order: Use of English first, then three others. Scored out of 400, each subject out of 100.</p></div>' +
      '<div class="card card--pad">' +
        '<div class="field"><label>Use of English (compulsory)</label>' +
          '<div class="checkrow" style="cursor:default">' + icon("book", 18) + '<span>Use of English</span><span class="chip" style="margin-left:auto">' + rows[0].have + ' available · ' + rows[0].need + ' for a full JAMB section</span></div></div>' +
        [1, 2, 3].map(function (i) {
          return '<div class="field"><label for="mk-' + i + '">Subject ' + (i + 1) + '</label>' +
            '<select id="mk-' + i + '" data-mock-subject="' + i + '">' + subjectOptions(subs[i]) + '</select>' +
            '<span class="hint">' + rows[i].have + ' available · ' + rows[i].need + ' for a full JAMB section' + (rows[i].have < rows[i].need ? ' · the mock will use all ' + rows[i].have : '') + '</span></div>';
        }).join("") +
        '<div class="notice" style="margin-bottom:16px">' + icon("info", 20) +
          '<div><b>' + total + ' questions · ' + minutes + ' minutes.</b> ' +
          (total < 180 ? 'This mock uses the questions available right now. Questions are never repeated to pad it out, and the time is scaled to the length. ' : 'Full-length format. ') +
          'Scoring: each subject is scaled to 100, total out of 400.</div></div>' +
        '<button class="btn btn--primary" data-start-mock ' + (unique ? "" : "disabled") + '>' + icon("play", 16) + ' Begin mock (' + total + ' questions)</button>' +
        (unique ? "" : '<p class="faint" style="font-size:13px;margin-top:8px">Choose four different subjects.</p>') +
      '</div></section>';
  }

  /* ---------------- view ---------------- */
  var testsView = {
    title: function (p) {
      if (!p || !p.length) return "Tests";
      if (p[0] === "result") return "Result";
      if (p[0] === "practice") return "Practice";
      if (p[0] === "topic") return "Topic test";
      if (p[0] === "mock") return "Mock exam";
      return "Tests";
    },
    enter: function (p) {
      if (!setup) setup = defaultSetup();
      confirmOpen = false;
      runner = null;
      if (p && p[0] === "practice" && p[1]) { setup.practice.subject = p[1]; setup.practice.topic = p[2] || ""; }
    },
    render: function (p) {
      if (p && p[0] === "result") return resultView(p[1]);
      if (!p || !p.length) return testsHub();
      if (p[0] === "practice") return practiceSetup(p);
      if (p[0] === "topic") return topicSetup();
      if (p[0] === "mock") return mockSetup();
      return testsHub();
    },
    mount: function (root, p) {
      var prSubject = root.querySelector("[data-pr='subject']");
      if (prSubject) {
        root.querySelectorAll("[data-pr]").forEach(function (el) {
          el.addEventListener("change", function () {
            var k = el.getAttribute("data-pr");
            setup.practice[k] = k === "count" ? Number(el.value) : el.value;
            if (k === "subject") setup.practice.topic = "";
            SN.rerender();
          });
        });
        var sp = root.querySelector("[data-start-practice]");
        if (sp) sp.addEventListener("click", function () { startPractice(setup.practice.subject, setup.practice.topic, setup.practice.count); });
      }
      var ttSubject = root.querySelector("[data-tt='subject']");
      if (ttSubject) {
        root.querySelectorAll("[data-tt]").forEach(function (el) {
          el.addEventListener("change", function () {
            var k = el.getAttribute("data-tt");
            setup.topic[k] = k === "subject" ? el.value : Number(el.value);
            if (k === "subject") setup.topic.topics = [];
            SN.rerender();
          });
        });
        root.querySelectorAll("[data-tt-topic]").forEach(function (b) {
          b.addEventListener("click", function () {
            var t = b.getAttribute("data-tt-topic"), i = setup.topic.topics.indexOf(t);
            if (i >= 0) setup.topic.topics.splice(i, 1); else setup.topic.topics.push(t);
            SN.rerender();
          });
        });
        var st = root.querySelector("[data-start-topic]");
        if (st) st.addEventListener("click", function () { startTopic(setup.topic.subject, setup.topic.topics, setup.topic.count, setup.topic.minutes); });
      }
      root.querySelectorAll("[data-mock-subject]").forEach(function (el) {
        el.addEventListener("change", function () { setup.mock.subjects[Number(el.getAttribute("data-mock-subject"))] = el.value; SN.rerender(); });
      });
      var sm = root.querySelector("[data-start-mock]");
      if (sm) sm.addEventListener("click", startMock);

      var onlineSubject = root.querySelector("[data-online-subject]");
      if (onlineSubject) {
        onlineSubject.addEventListener("change", function () { online.subject = onlineSubject.value; });
        var fetchBtn = root.querySelector("[data-online-fetch]");
        if (fetchBtn) fetchBtn.addEventListener("click", fetchOnline);
        root.querySelectorAll("[data-report-online]").forEach(function (b) {
          b.addEventListener("click", function () { SN.openReport(b.getAttribute("data-provider"), b.getAttribute("data-qid")); });
        });
      }
    }
  };

  function mountRunner(root) {
    if (!runner) return;
    var left = runner.deadline ? Math.max(0, Math.ceil((runner.deadline - Date.now()) / 1000)) : 0;
    if (runner.deadline && left <= 0) { finalize(true); return; }
    startTicker();
    bindKeys();

    root.querySelectorAll("[data-opt]").forEach(function (b) {
      b.addEventListener("click", function () { choose(Number(b.getAttribute("data-opt"))); });
    });
    root.querySelectorAll("[data-jump]").forEach(function (b) {
      b.addEventListener("click", function () { jump(Number(b.getAttribute("data-jump"))); });
    });
    root.querySelectorAll("[data-subject-tab]").forEach(function (b) {
      b.addEventListener("click", function () {
        var sid = b.getAttribute("data-subject-tab");
        var idx = runner.questions.findIndex(function (x) { return x.subject === sid; });
        if (idx >= 0) jump(idx);
      });
    });
    var prev = root.querySelector("[data-prev]"), next = root.querySelector("[data-next]");
    if (prev) prev.addEventListener("click", function () { go(-1); });
    if (next) next.addEventListener("click", function () { go(1); });
    var flag = root.querySelector("[data-flag]");
    if (flag) flag.addEventListener("click", toggleFlag);
    var report = root.querySelector("[data-report-q]");
    if (report) report.addEventListener("click", function () {
      var item = runner.questions[runner.index];
      SN.openReport("studynest-local", item.qid);
    });
    root.querySelectorAll("[data-submit]").forEach(function (b) {
      b.addEventListener("click", function () { confirmOpen = true; SN.rerender(); });
    });
    var exit = root.querySelector("[data-exit]");
    if (exit) exit.addEventListener("click", function () {
      persist(); runner = null; A.toast("Progress saved. Resume any time."); location.hash = "#/tests";
    });
    var cancel = root.querySelector("[data-cancel-submit]");
    if (cancel) cancel.addEventListener("click", function () { confirmOpen = false; SN.rerender(); });
    var confirm = root.querySelector("[data-confirm-submit]");
    if (confirm) confirm.addEventListener("click", function () { finalize(false); });
    var soundBtn = root.querySelector("[data-test-sound]");
    if (soundBtn) soundBtn.addEventListener("click", function () {
      soundOnInTest = !soundOnInTest;
      if (soundOnInTest) { SN.audio.resumeAmbient(); A.toast("Ambient sound on"); }
      else { SN.audio.pauseAmbient(); A.toast("Ambient sound off"); }
      SN.rerender();
    });
  }

  function startTicker() {
    if (ticker) clearInterval(ticker);
    ticker = setInterval(function () {
      if (!runner || !runner.deadline) return;
      var el = document.getElementById("cbt-timer");
      var leftMs = runner.deadline - Date.now();
      if (el) el.textContent = fmt(Math.max(0, Math.ceil(leftMs / 1000)));
      if (leftMs <= 0) { clearInterval(ticker); ticker = null; finalize(true); }
    }, 500);
    SN.addCleanup(function () { if (ticker) { clearInterval(ticker); ticker = null; } });
  }

  function bindKeys() {
    if (keyHandler) return;
    keyHandler = function (e) {
      if (!runner || confirmOpen) return;
      var tag = (e.target.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      var k = (e.key || "").toLowerCase();
      if ("abcd".indexOf(k) >= 0 && k.length === 1) { choose("abcd".indexOf(k)); e.preventDefault(); }
      else if (k === "n") { go(1); e.preventDefault(); }
      else if (k === "p") { go(-1); e.preventDefault(); }
    };
    document.addEventListener("keydown", keyHandler);
    SN.addCleanup(function () { if (keyHandler) { document.removeEventListener("keydown", keyHandler); keyHandler = null; } });
  }

  function mountResult(root, id) {
    if (SN.audio) SN.audio.resumeAmbient();
    root.querySelectorAll("[data-ring]").forEach(function (el) { A.setRing(el, Number(el.getAttribute("data-ring"))); });
    var retry = root.querySelector("[data-retry-mistakes]");
    if (retry) retry.addEventListener("click", function () {
      var a = id ? attemptById(id) : (S.get("attempts") || [])[0];
      if (!a) return;
      var wrong = a.questions.filter(function (qid) { var q = C.questionById(qid); return q && a.answers[qid] !== q.answer; });
      startRetry(wrong);
    });
  }

  /* The runner and its result live on the dedicated #/test route */
  var runnerView = {
    title: function (p) { return p && p[0] === "result" ? "Result" : runner ? runner.title : "Test"; },
    enter: function (p) {
      confirmOpen = false;
      if (p && p[0] === "result") { runner = null; return; }
      loadDraft();
      soundOnInTest = false;
    },
    render: function (p) {
      if (p && p[0] === "result") return resultView(p[1]);
      if (!runner) {
        return '<section class="page-enter page-head"><div class="eyebrow">Tests</div><h1>No test in progress.</h1>' +
          '<p>Start a practice set, a topic test or a mock.</p><a class="btn btn--primary" href="#/tests">Go to tests</a></section>';
      }
      return cbtScreen();
    },
    mount: function (root, p) {
      if (p && p[0] === "result") { mountResult(root, p[1]); return; }
      if (runner) mountRunner(root);
    }
  };

  SN.views = SN.views || {};
  SN.views.tests = testsView;
  SN.views.test = runnerView;
  SN.testHelpers = { fmt: fmt, evaluate: evaluate };
})(window.SN);
