/* Onboarding, dashboard, legal pages, import tool and 404. */
window.SN = window.SN || {};

(function (SN) {
  "use strict";
  var D = SN.data, I = SN.icons, A = SN.anim, S = SN.store, C = SN.content;
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  SN.esc = esc;

  function brandMark(size) {
    return '<svg class="brand-mark" viewBox="0 0 40 40" width="' + (size || 36) + '" height="' + (size || 36) + '" aria-hidden="true">' +
      '<rect x="4" y="9" width="25" height="25" rx="3" fill="var(--surface)" stroke="var(--ink)" stroke-width="1.6"/>' +
      '<path d="M10 16h13M10 21h13M10 26h8" stroke="var(--teal)" stroke-width="1.8" stroke-linecap="round"/>' +
      '<path d="m25 5 9 5-10 5z" fill="var(--vermilion)"/>' +
      '</svg>';
  }
  SN.brandMark = brandMark;

  function careers() { return window.SN_CAREERS || []; }
  function careerById(id) { return careers().filter(function (c) { return c.id === id; })[0] || null; }
  function confirmChip() { return '<span class="chip chip--sample" title="Subject combinations change; always check the official brochure">' + I.icon("info", 12) + ' Confirm in the JAMB brochure</span>'; }

  function daysUntil(dateStr) {
    if (!dateStr) return null;
    var d = new Date(dateStr.length <= 10 ? dateStr + "T00:00:00" : dateStr);
    if (isNaN(d)) return null;
    return Math.ceil((d.getTime() - Date.now()) / 86400000);
  }

  /* ======================================================= ONBOARDING */
  var stepNames = ["About you", "Target exam", "Course", "Subjects", "Rhythm"];
  var draft = null, step = 0;

  function newDraft() {
    var p = S.get("profile");
    draft = p ? JSON.parse(JSON.stringify(p)) : {
      name: "", level: "", school: "", careerId: "", careerName: "", subjects: [],
      exams: [{ id: "", date: "" }], hours: 8, weak: [], subjectsEdited: false
    };
    draft.exams = draft.exams && draft.exams.length ? draft.exams : [{ id: "", date: "" }];
    draft.subjects = draft.subjects || [];
    draft.weak = draft.weak || [];
    step = 0;
  }

  function selectedCareer() {
    if (draft.careerId) return careerById(draft.careerId);
    if (draft.careerName) return { id: "other", name: draft.careerName, subjects: [], verified: false };
    return null;
  }

  function stepAbout() {
    return '<h2>First, a little about you</h2><p>This shapes the notes, subjects and dashboard you see. Nothing leaves this device.</p>' +
      '<div class="field"><label for="ob-name">What should we call you?</label><input id="ob-name" type="text" placeholder="e.g. Ada" value="' + esc(draft.name) + '"></div>' +
      '<div class="field"><span class="lbl">Education level</span><div class="choice-grid">' + D.levels.map(function (l) {
        return '<button class="choice ' + (draft.level === l.id ? "selected" : "") + '" data-level="' + l.id + '"><span class="tick">' + (draft.level === l.id ? I.icon("check", 12) : "") + '</span>' + esc(l.name) + '</button>';
      }).join("") + '</div></div>' +
      '<div class="field"><label for="ob-school">School or institution (optional)</label><input id="ob-school" type="text" placeholder="e.g. Federal Government College" value="' + esc(draft.school) + '"></div>';
  }

  function stepExam() {
    return '<h2>Which exam are you preparing for?</h2><p>Add every target exam and date. JAMB UTME is the main focus of StudyNest.</p>' +
      draft.exams.map(function (e, i) {
        return '<div class="exam-date-row">' +
          '<div class="field"><label>Exam</label><select data-exam="' + i + '"><option value="">Choose an exam</option>' +
            D.exams.map(function (x) { return '<option value="' + x.id + '" ' + (e.id === x.id ? "selected" : "") + '>' + esc(x.name) + '</option>'; }).join("") +
          '</select></div>' +
          '<div class="field"><label>Target date</label><input type="date" data-date="' + i + '" value="' + esc(e.date || "") + '"></div>' +
          '<button class="btn btn--icon btn--sm" data-remove-exam="' + i + '" aria-label="Remove exam">' + I.icon("trash", 16) + '</button>' +
        '</div>';
      }).join("") +
      '<button class="btn btn--ghost btn--sm" data-add-exam>' + I.icon("plus", 16) + ' Add another exam</button>';
  }

  function stepCareer() {
    var sel = draft.careerId;
    return '<h2>What course or career are you aiming for?</h2><p>We will suggest the four UTME subjects usually required. You can change them next.</p>' +
      '<div class="choice-grid">' + careers().map(function (c) {
        return '<button class="choice ' + (sel === c.id ? "selected" : "") + '" data-career="' + c.id + '"><span class="tick">' + (sel === c.id ? I.icon("check", 12) : "") + '</span>' + esc(c.name) + '</button>';
      }).join("") +
      '<button class="choice ' + (sel === "" && draft.careerName ? "selected" : "") + '" data-career="other"><span class="tick">' + (sel === "" && draft.careerName ? I.icon("check", 12) : "") + '</span>Other / not sure</button></div>' +
      '<div class="field" id="ob-other-wrap" ' + (sel === "" && draft.careerName ? "" : "hidden") + '><label for="ob-other">Course you have in mind</label><input id="ob-other" type="text" placeholder="e.g. Architecture" value="' + esc(draft.careerName) + '"></div>' +
      (selectedCareer() && selectedCareer().note ? '<div class="notice" style="margin-top:16px">' + I.icon("info", 20) + '<div>' + esc(selectedCareer().note) + '</div></div>' : "");
  }

  function stepSubjects() {
    var chosen = draft.subjects;
    var c = selectedCareer();
    var intro = c && c.id && c.id !== "other"
      ? 'Use of English is compulsory. We selected the other subjects for <b>' + esc(c.name) + '</b> - change any of them to match your plan.'
      : 'Use of English is compulsory. Pick three more - choose the subjects that match your course and exam.';
    return '<h2>Your four UTME subjects</h2><p>' + intro + '</p>' +
      (draft.careerId || draft.careerName ? '<div class="btn-row" style="margin-bottom:16px">' + confirmChip() +
        '<button class="btn btn--ghost btn--sm" data-reset-subjects>' + I.icon("refresh", 14) + ' Use suggested subjects</button></div>' : "") +
      '<div class="choice-grid">' + D.subjects.map(function (s) {
        var on = chosen.indexOf(s.id) >= 0;
        return '<label class="checkrow"><input type="checkbox" data-subject="' + s.id + '" ' + (on ? "checked" : "") + ' ' + (s.compulsory ? "disabled" : "") + '>' +
          I.icon(s.icon, 18) + '<span>' + esc(s.name) + '</span>' + (s.compulsory ? '<span class="chip" style="margin-left:auto">Compulsory</span>' : "") + '</label>';
      }).join("") + '</div>' +
      '<div class="field" style="margin-top:16px"><span class="hint" id="ob-subject-count">' + chosen.length + ' of 4 selected</span></div>' +
      '<div class="notice">' + I.icon("info", 20) + '<div>Subject combinations change. Always confirm your four subjects in the <b>JAMB brochure</b> at ibass.jamb.gov.ng before registering.</div></div>';
  }

  function stepRhythm() {
    var topics = [];
    draft.subjects.forEach(function (sid) {
      C.topicsForSubject(sid).forEach(function (t) { if (topics.indexOf(t) < 0) topics.push(t); });
    });
    return '<h2>How much time can you give it?</h2><p>We will build a weekly rhythm around this. Starting small is fine.</p>' +
      '<div class="field"><label>Hours per week</label><div class="slider-row">' +
        '<input id="ob-hours" type="range" min="2" max="30" step="1" value="' + (draft.hours || 8) + '">' +
        '<output id="ob-hours-out">' + (draft.hours || 8) + ' h</output></div></div>' +
      '<div class="field"><span class="lbl">Topics that feel hard (optional)</span>' +
        (topics.length ? '<div class="choice-grid">' + topics.slice(0, 12).map(function (t) {
          var on = draft.weak.indexOf(t) >= 0;
          return '<label class="checkrow"><input type="checkbox" data-weak="' + esc(t) + '" ' + (on ? "checked" : "") + '><span>' + esc(t) + '</span></label>';
        }).join("") + '</div>' : '<span class="hint">Pick subjects in the previous step to see topics here.</span>') +
      '</div>';
  }

  var stepRenderers = [stepAbout, stepExam, stepCareer, stepSubjects, stepRhythm];

  var onboarding = {
    title: function () { return "Set up your plan"; },
    enter: function () { newDraft(); },
    render: function () {
      if (!draft) newDraft();
      return '<section class="onboard page-enter">' +
        '<div class="onboard__card">' +
          '<div class="onboard__top"><a class="brand-name" href="#/" style="text-decoration:none;display:flex;align-items:center;gap:8px">' + brandMark(30) + ' Study<span>Nest</span></a>' +
            '<button class="btn btn--ghost btn--sm" data-action="skip">Skip for now</button></div>' +
          '<div class="onboard__steps" aria-label="Progress">' + stepNames.map(function (n, i) {
            return '<div class="step-dot ' + (i < step ? "done" : i === step ? "active" : "") + '"><div class="step-dot__bar"><span></span></div><small>' + (i + 1) + '. ' + n + '</small></div>';
          }).join("") + '</div>' +
          '<div class="onboard__body" id="ob-body" aria-live="polite">' + stepRenderers[step]() + '</div>' +
          '<div class="onboard__foot">' +
            '<button class="btn btn--secondary" data-action="back" ' + (step === 0 ? "disabled" : "") + '>' + I.icon("left", 16) + ' Back</button>' +
            '<button class="btn btn--primary" data-action="next">' + (step === 4 ? "Finish setup" : "Continue") + ' ' + I.icon("right", 16) + '</button>' +
          '</div>' +
        '</div></section>';
    },
    mount: function (root) {
      var body = root.querySelector("#ob-body");

      function collect() {
        var n = body.querySelector("#ob-name"), sch = body.querySelector("#ob-school"), other = body.querySelector("#ob-other");
        if (n) draft.name = n.value.trim();
        if (sch) draft.school = sch.value.trim();
        if (other) draft.careerName = other.value.trim();
        var hrs = body.querySelector("#ob-hours");
        if (hrs) draft.hours = Number(hrs.value);
        Array.prototype.forEach.call(body.querySelectorAll("[data-subject]"), function (el) {
          var id = el.getAttribute("data-subject"), i = draft.subjects.indexOf(id);
          if (el.checked && i < 0) draft.subjects.push(id);
          if (!el.checked && i >= 0 && id !== "english") draft.subjects.splice(i, 1);
        });
        Array.prototype.forEach.call(body.querySelectorAll("[data-exam]"), function (el) {
          var i = Number(el.getAttribute("data-exam"));
          draft.exams[i] = draft.exams[i] || { id: "", date: "" };
          draft.exams[i].id = el.value;
        });
        Array.prototype.forEach.call(body.querySelectorAll("[data-date]"), function (el) {
          var i = Number(el.getAttribute("data-date"));
          draft.exams[i] = draft.exams[i] || { id: "", date: "" };
          draft.exams[i].date = el.value;
        });
        Array.prototype.forEach.call(body.querySelectorAll("[data-weak]"), function (el) {
          var t = el.getAttribute("data-weak"), i = draft.weak.indexOf(t);
          if (el.checked && i < 0) draft.weak.push(t);
          if (!el.checked && i >= 0) draft.weak.splice(i, 1);
        });
      }

      function validate() {
        if (step === 0 && !draft.level) { A.toast("Choose your education level.", "bad"); return false; }
        if (step === 1) {
          draft.exams = draft.exams.filter(function (e) { return e.id && e.date; });
          if (!draft.exams.length) { A.toast("Add at least one exam with its date.", "bad"); return false; }
        }
        if (step === 2 && !draft.careerId && !draft.careerName) { A.toast("Choose a course or type what you have in mind.", "bad"); return false; }
        if (step === 3) {
          if (draft.subjects.indexOf("english") < 0) draft.subjects.unshift("english");
          if (draft.subjects.length !== 4) { A.toast("UTME uses exactly four subjects: English plus three.", "bad"); return false; }
        }
        return true;
      }

      function applyCareer(id) {
        draft.careerId = id === "other" ? "" : id;
        var c = careerById(draft.careerId);
        if (c) draft.careerName = c.name;
        if (id === "other") draft.careerName = draft.careerName || "";
        // When a course is chosen, auto-select its subject combination so the
        // student starts from the right subjects and can edit from there.
        if (c) {
          draft.subjects = c.subjects.slice();
          if (draft.subjects.indexOf("english") < 0) draft.subjects.unshift("english");
          draft.subjectsEdited = false;
        }
      }

      Array.prototype.forEach.call(body.querySelectorAll("[data-level]"), function (el) {
        el.addEventListener("click", function () {
          draft.level = el.getAttribute("data-level");
          Array.prototype.forEach.call(body.querySelectorAll("[data-level]"), function (x) { x.classList.remove("selected"); x.querySelector(".tick").innerHTML = ""; });
          el.classList.add("selected");
          el.querySelector(".tick").innerHTML = I.icon("check", 12);
        });
      });

      Array.prototype.forEach.call(body.querySelectorAll("[data-career]"), function (el) {
        el.addEventListener("click", function () {
          collect();
          applyCareer(el.getAttribute("data-career"));
          var other = body.querySelector("#ob-other-wrap");
          if (other) other.hidden = el.getAttribute("data-career") !== "other";
          Array.prototype.forEach.call(body.querySelectorAll("[data-career]"), function (x) { x.classList.remove("selected"); x.querySelector(".tick").innerHTML = ""; });
          el.classList.add("selected");
          el.querySelector(".tick").innerHTML = I.icon("check", 12);
        });
      });

      var hrs = body.querySelector("#ob-hours"), out = body.querySelector("#ob-hours-out");
      if (hrs) hrs.addEventListener("input", function () { out.textContent = hrs.value + " h"; draft.hours = Number(hrs.value); });

      Array.prototype.forEach.call(body.querySelectorAll("[data-subject]"), function (el) {
        el.addEventListener("change", function () {
          collect();
          draft.subjectsEdited = true;
          var count = body.querySelector("#ob-subject-count");
          if (count) count.textContent = draft.subjects.length + " of 4 selected";
        });
      });

      var resetSubjects = body.querySelector("[data-reset-subjects]");
      if (resetSubjects) resetSubjects.addEventListener("click", function () {
        var c = careerById(draft.careerId);
        if (!c) { A.toast("Choose a listed course to use suggestions.", "bad"); return; }
        draft.subjects = c.subjects.slice(); draft.subjectsEdited = false; SN.rerender();
      });

      var add = body.querySelector("[data-add-exam]");
      if (add) add.addEventListener("click", function () { collect(); draft.exams.push({ id: "", date: "" }); SN.rerender(); });
      Array.prototype.forEach.call(body.querySelectorAll("[data-remove-exam]"), function (el) {
        el.addEventListener("click", function () {
          collect(); draft.exams.splice(Number(el.getAttribute("data-remove-exam")), 1);
          if (!draft.exams.length) draft.exams.push({ id: "", date: "" });
          SN.rerender();
        });
      });
      Array.prototype.forEach.call(body.querySelectorAll("[data-exam]"), function (el) {
        el.addEventListener("change", function () {
          var row = el.closest(".exam-date-row");
          var date = row && row.querySelector("[data-date]");
          if (el.value === "jamb" && date && !date.value) date.value = SN.config.jambDate.slice(0, 10);
        });
      });

      root.querySelector('[data-action="skip"]').addEventListener("click", function () {
        var p = demoProfile(); S.set("profile", p); S.set("visited", true);
        A.toast("Loaded a demo profile"); location.hash = "#/dashboard";
      });
      root.querySelector('[data-action="back"]').addEventListener("click", function () {
        collect();
        if (step > 0) { step--; SN.rerender(); } else location.hash = "#/";
      });
      root.querySelector('[data-action="next"]').addEventListener("click", function () {
        collect();
        if (!validate()) return;
        if (step < 4) { step++; SN.rerender(); }
        else {
          draft.complete = true; draft.demo = false;
          draft.careerName = (selectedCareer() || {}).name || draft.careerName || "";
          S.set("profile", draft); S.set("visited", true);
          S.addPoints(20); A.toast("Your study space is ready.");
          location.hash = "#/dashboard";
        }
      });
    }
  };

  function demoProfile() {
    var d = new Date(), waec = new Date(d), jamb = new Date(d);
    waec.setDate(waec.getDate() + 157);
    jamb.setDate(jamb.getDate() + 243);
    function iso(x) { return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); }
    return {
      name: "Ada", level: "secondary", school: "Demo Secondary School",
      careerId: "medicine", careerName: "Medicine & Surgery",
      subjects: ["english", "biology", "chemistry", "physics"],
      exams: [{ id: "jamb", date: SN.config.jambDate.slice(0, 10) }, { id: "waec", date: iso(waec) }],
      hours: 10, weak: ["Quadratic equations", "Motion"], complete: true, demo: true
    };
  }

  /* ======================================================= DASHBOARD */
  function weeklyMinutes() {
    var days = [];
    for (var i = 6; i >= 0; i--) {
      var d = new Date(); d.setDate(d.getDate() - i);
      var key = S.todayStr(d);
      var mins = (S.get("sessions") || []).reduce(function (a, s) {
        return a + (S.todayStr(new Date(s.endedAt)) === key ? (s.minutes || 0) : 0);
      }, 0);
      days.push({ key: key, label: ["S", "M", "T", "W", "T", "F", "S"][d.getDay()], mins: mins });
    }
    return days;
  }

  var dashboard = {
    title: function () { return "Dashboard"; },
    render: function () {
      var p = S.get("profile");
      if (!p || !p.complete) {
        return '<section class="page-enter page-head"><div class="eyebrow">Almost there</div><h1>Let us set up your study space</h1>' +
          '<p>A few quick questions and your dashboard will be built around your exams, course and timetable.</p>' +
          '<a class="btn btn--primary" href="#/onboarding">Start setup ' + I.icon("right", 16) + '</a></section>';
      }
      var hour = new Date().getHours();
      var greet = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
      var jambDays = daysUntil(SN.config.jambDate);
      var exams = (p.exams || []).slice();
      if (!exams.some(function (e) { return e.id === "jamb"; })) exams.unshift({ id: "jamb", date: SN.config.jambDate.slice(0, 10), pinned: true });

      var last = S.get("lastLesson");
      var lastLesson = last ? C.lessonById(last.lessonId) : null;
      var prog = lastLesson ? (S.get("lessonProgress")[lastLesson.id] || {}) : null;

      var plan = buildPlan(p);
      var done = S.get("planDone") || [];
      var doneCount = plan.filter(function (s) { return done.indexOf(s.id) >= 0; }).length;
      var pct = Math.round(doneCount / plan.length * 100);
      var attempts = S.get("attempts") || [];
      var avg = attempts.length ? Math.round(attempts.reduce(function (a, x) { return a + (x.score / (x.max || 1)); }, 0) / attempts.length * 100) : 0;
      var decks = D.decks.concat(S.get("myDecks") || []);
      var due = S.dueCount(decks);
      var mins = S.minutesToday();
      var goal = (S.get("timer") || {}).goalMinutes || SN.config.timer.dailyGoalMinutes;
      var week = weeklyMinutes();
      var maxWeek = Math.max.apply(null, week.map(function (d) { return d.mins; }).concat([30]));

      var counts = C.counts();

      return '<section class="page-enter">' +
        '<div class="hero-banner reveal">' +
          '<div><div class="eyebrow">' + (p.demo ? "Demo profile" : "Your study space") + '</div>' +
            '<h1>' + greet + (p.name ? ", " + esc(p.name) : "") + '.</h1>' +
            '<p>' + (p.careerName ? esc(p.careerName) + ' · ' : "") + (p.subjects || []).length + ' subject' + ((p.subjects || []).length === 1 ? "" : "s") + ' · ' + (p.hours || 8) + ' hours a week</p>' +
            '<div class="btn-row"><a class="btn btn--primary" href="' + (lastLesson ? "#/read/" + lastLesson.subjectId + "/" + encodeURIComponent(lastLesson.topic) + "/" + lastLesson.id : "#/read") + '">' +
              (lastLesson ? 'Continue reading' : 'Start reading') + ' ' + I.icon("right", 16) + '</a>' +
            '<a class="btn btn--secondary" href="#/tests/mock">Take a mock</a></div></div>' +
          '<div class="hero-banner__art">' + I.deskSmall + '</div>' +
        '</div>' +
        '<div class="stat-row reveal" style="margin-bottom:24px">' +
          '<div class="stat"><span class="stat__num">' + I.icon("flame", 26) + ' ' + (S.get("streak") || 0) + '</span><span class="stat__lbl">Day streak</span></div>' +
          '<div class="stat"><span class="stat__num">' + (S.get("points") || 0) + '</span><span class="stat__lbl">Points</span></div>' +
          '<div class="stat"><span class="stat__num">' + avg + '%</span><span class="stat__lbl">Average score</span></div>' +
          '<div class="stat"><span class="stat__num">' + mins + ' min</span><span class="stat__lbl">Studied today</span></div>' +
          '<div class="stat"><span class="stat__num">' + due + '</span><span class="stat__lbl">Cards due</span></div>' +
        '</div>' +
        '<div class="eyebrow reveal">Countdown</div>' +
        '<div class="countdown-grid">' + exams.map(function (e) {
          var days = daysUntil(e.date);
          if (days === null) return "";
          var pretty = new Date(e.date + "T00:00:00").toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
          var label = e.id === "jamb" ? SN.config.jambLabel : D.examShort(e.id) + (e.pinned ? " (from settings)" : "");
          return '<div class="countdown reveal"><div class="countdown__exam">' + esc(label) + '</div>' +
            '<div class="countdown__days" data-count="' + Math.max(0, days) + '">' + Math.max(0, days) + '</div>' +
            '<div class="countdown__date">' + (days < 0 ? "Date passed" : "days to go · " + pretty) + '</div></div>';
        }).join("") + '</div>' +
        '<div class="dash-grid">' +
          '<div class="card card--pad reveal">' +
            '<div class="card__title"><h3>Today\'s rhythm</h3><span class="chip">' + (p.hours || 8) + ' h/week</span></div>' +
            plan.map(function (s) {
              var isDone = done.indexOf(s.id) >= 0;
              return '<div class="plan-item ' + (isDone ? "done" : "") + '">' +
                '<button class="plan-item__dot" data-plan="' + s.id + '" aria-label="Mark ' + esc(s.title) + ' as done"></button>' +
                '<a class="plan-item__body" href="' + s.route + '" style="text-decoration:none"><b>' + esc(s.title) + '</b><small>' + esc(s.detail) + '</small></a>' +
                '<span class="plan-item__time">' + s.minutes + ' min</span></div>';
            }).join("") +
          '</div>' +
          '<div class="card card--pad reveal">' +
            '<div class="card__title"><h3>This week</h3><span class="chip chip--verified">' + pct + '% of plan</span></div>' +
            '<div class="ring-wrap">' +
              '<div class="progress-ring" data-ring="' + pct + '"><svg viewBox="0 0 100 100"><circle class="track" cx="50" cy="50" r="42"/><circle class="bar" cx="50" cy="50" r="42"/></svg></div>' +
              '<div class="ring-legend"><div class="stat"><span class="stat__num">' + mins + ' / ' + goal + '</span><span class="stat__lbl">Daily goal (min)</span></div>' +
              '<div class="faint" style="font-size:12px">' + (counts.totalQuestions) + ' practice questions · ' + counts.totalLessons + ' lessons</div></div></div>' +
            '<div class="week-chart" aria-label="Study minutes for the last seven days">' + week.map(function (d) {
              return '<div class="week-col" title="' + d.mins + ' min"><div class="week-bar-wrap"><span class="week-bar" style="height:' + Math.round(d.mins / maxWeek * 100) + '%"></span></div><small>' + d.label + '</small></div>';
            }).join("") + '</div>' +
            '<div class="quick-grid">' +
              '<button data-go="#/read">' + I.icon("notes", 18) + ' Read</button>' +
              '<button data-go="#/tests">' + I.icon("questions", 18) + ' Practise</button>' +
              '<button data-go="#/tests/mock">' + I.icon("target", 18) + ' Mock exam</button>' +
              '<button data-go="#/timer">' + I.icon("timer", 18) + ' Study timer</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
        (lastLesson ? '<div class="card card--pad card--accent reveal" style="margin-top:16px"><div class="card__title"><h3>Continue where you stopped</h3><span class="chip">' + esc(D.subjectName(lastLesson.subjectId)) + '</span></div>' +
          '<p style="margin-bottom:12px"><b>' + esc(lastLesson.title) + '</b> · ' + esc(lastLesson.topic) + '</p>' +
          '<div class="progress-bar"><span style="width:' + ((prog && prog.pct) || 0) + '%"></span></div>' +
          '<div style="margin-top:12px"><a class="btn btn--secondary btn--sm" href="#/read/' + lastLesson.subjectId + '/' + encodeURIComponent(lastLesson.topic) + '/' + lastLesson.id + '">Resume lesson ' + I.icon("right", 14) + '</a></div></div>' : '') +
      '</section>';
    },
    mount: function (root) {
      root.querySelectorAll("[data-count]").forEach(function (el) { A.countUp(el, Number(el.getAttribute("data-count"))); });
      root.querySelectorAll("[data-ring]").forEach(function (el) { A.setRing(el, Number(el.getAttribute("data-ring"))); });
      root.querySelectorAll("[data-plan]").forEach(function (el) {
        el.addEventListener("click", function () {
          var id = el.getAttribute("data-plan"), arr = (S.get("planDone") || []).slice(), i = arr.indexOf(id);
          if (i >= 0) arr.splice(i, 1); else { arr.push(id); S.addPoints(3); A.toast("Session marked done. +3 points"); }
          S.set("planDone", arr); SN.rerender();
        });
      });
      root.querySelectorAll("[data-go]").forEach(function (el) {
        el.addEventListener("click", function () { location.hash = el.getAttribute("data-go"); });
      });
    }
  };

  function buildPlan(p) {
    var weak = p.weak && p.weak.length ? p.weak : ["Quadratic equations", "Motion"];
    var sub = (p.subjects || ["math"]).filter(function (s) { return s !== "english"; })[0] || "math";
    var lesson = C.lessonForTopic(sub, weak[0]);
    return [
      { id: "p0", title: "Review: " + weak[0], detail: D.subjectName(sub) + " · reading room", minutes: 12, route: lesson ? "#/read/" + sub + "/" + encodeURIComponent(lesson.topic) + "/" + lesson.id : "#/read/" + sub },
      { id: "p1", title: "Practice: " + D.subjectShort(sub), detail: "10 questions · instant feedback", minutes: 20, route: "#/tests/practice?subject=" + sub },
      { id: "p2", title: "Flashcards due", detail: "Spaced repetition", minutes: 8, route: "#/flashcards" },
      { id: "p3", title: "Focused session", detail: "Pomodoro 25/5", minutes: 25, route: "#/timer" }
    ];
  }

  /* ======================================================= CAREERS */
  var careersView = {
    title: function () { return "Career paths"; },
    render: function () {
      return '<section class="page-enter">' +
        '<div class="page-head"><div class="eyebrow">Plan ahead</div><h1>Career paths</h1>' +
        '<p>Each path suggests four UTME subjects. Combinations change, so confirm yours in the JAMB brochure before you register.</p></div>' +
        '<div class="card-grid">' + careers().map(function (c) {
          return '<article class="card card--pad reveal"><div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start">' +
            '<h3 style="font-size:20px">' + esc(c.name) + '</h3><span class="chip ' + (c.verified ? "chip--verified" : "chip--sample") + '">' + (c.verified ? "Verified" : "Unverified") + '</span></div>' +
            '<div class="career-links" style="margin-top:12px">' + c.subjects.map(function (sid) {
              return '<a class="chip" href="#/read/' + sid + '">' + esc(D.subjectShort(sid)) + '</a>';
            }).join("") + '</div>' +
            (c.note ? '<p class="faint" style="font-size:12px;margin-top:12px;margin-bottom:0">' + esc(c.note) + '</p>' : "") +
            (!c.verified ? '<p class="faint" style="font-size:12px;margin-top:8px;margin-bottom:0">Confirm in the JAMB brochure (ibass.jamb.gov.ng).</p>' : "") +
            '</article>';
        }).join("") + '</div></section>';
    }
  };

  /* ======================================================= LEGAL */
  function legalShell(title, body) {
    return '<section class="page-enter" style="max-width:760px">' +
      '<div class="page-head"><div class="eyebrow">StudyNest</div><h1>' + esc(title) + '</h1></div>' +
      '<div class="note-article">' + body + '</div></section>';
  }

  var privacy = {
    title: function () { return "Privacy"; },
    render: function () {
      return legalShell("Privacy", [
        '<p class="lead">The short version: this build keeps your data in your own browser. There are no accounts and no server collecting your information.</p>',
        '<h2>What is stored</h2><p>Your onboarding choices, bookmarks, highlights, notes, lesson progress, test attempts, timer sessions and sound settings are saved in <b>localStorage</b> on this device. They are not sent anywhere.</p>',
        '<h2>What is not collected</h2><p>No name, email, location, contacts or analytics are required. There are no tracking cookies or advertising pixels in this build.</p>',
        '<h2>Your control</h2><p>Clearing this site\'s data in your browser deletes everything. Nothing is retained elsewhere.</p>',
        '<h2>If accounts are added later</h2><p>The hosted version must use secure authentication, server-side data rules so each student sees only their own records, no secrets in the client, and a documented export/deletion process.</p>',
        '<h2>Children and contributors</h2><p>StudyNest is a study tool for students. The student app collects no personal data in this build. Contributors to the question bank create an account with only a name, email address, role and subject assignments. A contributor under 18 must have a parent or guardian\'s permission, confirmed when joining, and can ask for their account and drafts to be deleted at any time.</p>',
        '<h2>Contact</h2><p>Questions about privacy: <a href="mailto:' + esc(SN.config.brand.contactEmail) + '">' + esc(SN.config.brand.contactEmail) + '</a>.</p>'
      ].join(""));
    }
  };

  var terms = {
    title: function () { return "Terms"; },
    render: function () {
      return legalShell("Terms of use", [
        '<p class="lead">StudyNest is a study aid. It is not an exam body and it does not issue results or certificates.</p>',
        '<h2>Content</h2><p>Questions and lessons are original practice material, clearly labelled. They are not official past questions. Always confirm syllabus and subject requirements with the official exam body.</p>',
        '<h2>No affiliation</h2><p>' + esc(SN.config.disclaimer) + '</p>',
        '<h2>Accuracy</h2><p>Content is written carefully but may contain errors. You are responsible for checking anything important against an authorised source. Use the report button in the full product, or contact us here.</p>',
        '<h2>Acceptable use</h2><p>Use the material for personal study. Do not upload copyrighted material you do not have permission to share through the import tool.</p>' +
        '<h2>Contributing questions</h2><p>Contributors must write their own original questions and confirm they did not copy from a past paper, book or website. Under-18 contributors need a parent or guardian\'s permission. Reviewers check assigned subjects and may not approve their own questions. StudyNest may edit, return or remove a contribution. Every contributed item is labelled a practice question, never an official past question.</p>',
        '<h2>Premium</h2><p>This demo is free. Any future premium features would be sold with clearly stated prices and cancellation terms.</p>',
        '<h2>Contact</h2><p><a href="mailto:' + esc(SN.config.brand.contactEmail) + '">' + esc(SN.config.brand.contactEmail) + '</a></p>'
      ].join(""));
    }
  };

  var contact = {
    title: function () { return "Contact"; },
    render: function () {
      return legalShell("Contact", [
        '<p class="lead">We would like to hear about a wrong answer, a confusing lesson or a missing feature.</p>',
        '<h2>Email</h2><p><a href="mailto:' + esc(SN.config.brand.contactEmail) + '?subject=StudyNest%20feedback">' + esc(SN.config.brand.contactEmail) + '</a></p>',
        '<h2>Reporting an error in a question</h2><p>Include the subject, the question text and what you think the answer should be. If you can, say where the question came from.</p>',
        '<h2>Contributors</h2><p>If you have openly licensed or original material to add, use the import tool or get in touch first so the source and licence can be recorded.</p>',
        '<div class="notice" style="margin-top:24px">' + I.icon("info", 20) + '<div>' + esc(SN.config.disclaimer) + '</div></div>'
      ].join(""));
    }
  };

  /* ======================================================= IMPORT */
  var importState = { text: "", preview: null, fileName: "" };

  var importView = {
    title: function () { return "Import"; },
    enter: function () { importState = { text: "", preview: null, fileName: "" }; },
    render: function () {
      var p = importState.preview;
      return '<section class="page-enter" style="max-width:860px">' +
        '<div class="page-head"><div class="eyebrow">Content</div><h1>Import questions & lessons</h1>' +
        '<p>Add your own practice questions or lessons without touching the code. Everything is validated before it is saved, and stays on this device.</p></div>' +
        '<div class="card card--pad" style="margin-bottom:16px">' +
          '<div class="field"><label for="import-text">Paste JSON</label>' +
            '<textarea id="import-text" spellcheck="false" placeholder=\'{"questions":[{ "exam":"jamb", "subject":"math", ... }]}\' style="min-height:180px;font-family:ui-monospace,Consolas,monospace;font-size:13px">' + esc(importState.text) + '</textarea>' +
            '<span class="hint">Accepts a single question, an array, or { "questions": [...], "lessons": [...] }. See content/README.md for the full format.</span></div>' +
          '<div class="btn-row">' +
            '<label class="btn btn--secondary" style="cursor:pointer">' + I.icon("upload", 16) + ' Choose .json file<input id="import-file" type="file" accept=".json,application/json" hidden></label>' +
            '<button class="btn btn--secondary" data-import-validate>' + I.icon("check", 16) + ' Validate & preview</button>' +
            '<button class="btn btn--primary" data-import-add ' + (p && p.ok ? "" : "disabled") + '>' + I.icon("plus", 16) + ' Add to library</button>' +
            '<button class="btn btn--ghost" data-import-export>' + I.icon("download", 16) + ' Download current bank</button>' +
          '</div>' +
          (importState.fileName ? '<div class="faint" style="font-size:12px;margin-top:8px">Loaded: ' + esc(importState.fileName) + '</div>' : '') +
        '</div>' +
        (p ? '<div class="card card--pad" style="margin-bottom:16px">' +
          '<div class="card__title"><h3>' + (p.ok ? "Ready to import" : "Fix these first") + '</h3>' +
            '<span class="chip ' + (p.ok ? "chip--verified" : "chip--sample") + '">' + p.questions.length + ' questions · ' + p.lessons.length + ' lessons</span></div>' +
          (p.errors.length ? '<ul style="list-style:disc;padding-left:20px;margin-bottom:16px">' + p.errors.slice(0, 12).map(function (e) { return '<li class="muted" style="font-size:14px">' + esc(e) + '</li>'; }).join("") + '</ul>' +
            (p.errors.length > 12 ? '<p class="faint">…and ' + (p.errors.length - 12) + ' more.</p>' : '') : '<p class="muted">All fields valid. Every item is saved as unreviewed practice content unless marked otherwise.</p>') +
          (p.questions.length ? '<div class="table-wrap"><table class="table"><thead><tr><th>Subject</th><th>Questions</th></tr></thead><tbody>' +
            Object.entries(p.questions.reduce(function (a, q) { a[q.subject] = (a[q.subject] || 0) + 1; return a; }, {})).map(function (e) {
              return '<tr><td>' + esc(D.subjectName(e[0])) + '</td><td>' + e[1] + '</td></tr>';
            }).join("") + '</tbody></table></div>' : '') +
        '</div>' : '') +
        '<div class="notice">' + I.icon("info", 20) + '<div>Only add material you wrote or have permission to share. Imported items keep their own <b>source</b> label; never label them as official past questions.</div></div>' +
      '</section>';
    },
    mount: function (root) {
      var ta = root.querySelector("#import-text");
      ta.addEventListener("input", function () { importState.text = ta.value; });
      var file = root.querySelector("#import-file");
      file.addEventListener("change", function () {
        var f = file.files && file.files[0];
        if (!f) return;
        var reader = new FileReader();
        reader.onload = function () {
          importState.text = String(reader.result || "");
          importState.fileName = f.name;
          importState.preview = null;
          SN.rerender();
        };
        reader.readAsText(f);
      });
      root.querySelector("[data-import-validate]").addEventListener("click", function () {
        importState.text = ta.value;
        if (!importState.text.trim()) { A.toast("Paste or choose some JSON first.", "bad"); return; }
        importState.preview = C.parseImport(importState.text);
        SN.rerender();
      });
      var add = root.querySelector("[data-import-add]");
      if (add) add.addEventListener("click", function () {
        var p = importState.preview;
        if (!p || !p.ok) return;
        var cur = S.get("imported") || { questions: [], lessons: [] };
        cur.questions = (cur.questions || []).concat(p.questions);
        cur.lessons = (cur.lessons || []).concat(p.lessons);
        S.set("imported", cur);
        importState = { text: "", preview: null, fileName: "" };
        A.toast("Added " + p.questions.length + " questions and " + p.lessons.length + " lessons");
        SN.rerender();
      });
      root.querySelector("[data-import-export]").addEventListener("click", function () {
        var doc = { questions: C.allQuestions(), lessons: C.allLessons() };
        var blob = new Blob([JSON.stringify(doc, null, 2)], { type: "application/json" });
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "studynest-content.json";
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
        A.toast("Content exported");
      });
    }
  };

  /* ======================================================= 404 */
  var notfound = {
    title: function () { return "Page not found"; },
    render: function () {
      return '<section class="page-enter page-head" style="text-align:center;padding:64px 0">' +
        '<div style="width:120px;margin:0 auto 16px">' + I.deskSmall + '</div>' +
        '<div class="eyebrow">Error 404</div><h1>This page is not in the nest.</h1>' +
        '<p style="margin:0 auto 24px;max-width:44ch">The link may be old or mistyped. Your saved progress is safe.</p>' +
        '<div class="btn-row" style="justify-content:center"><a class="btn btn--primary" href="#/dashboard">Back to dashboard</a>' +
        '<a class="btn btn--secondary" href="#/read">Open reading room</a></div></section>';
    }
  };

  SN.demoProfile = demoProfile;

  SN.views = SN.views || {};
  SN.views.dashboard = dashboard;
  SN.views.onboarding = onboarding;
  SN.views.careers = careersView;
  SN.views.privacy = privacy;
  SN.views.terms = terms;
  SN.views.contact = contact;
  SN.views.import = importView;
  SN.views.notfound = notfound;
})(window.SN);
