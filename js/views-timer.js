/* Study timer: Pomodoro, Deep work, custom and JAMB countdown, with a nest scene. */
window.SN = window.SN || {};

(function (SN) {
  "use strict";
  var D = SN.data, I = SN.icons, A = SN.anim, S = SN.store, C = SN.content, esc = SN.esc;
  var icon = I.icon;
  var ticker = null;

  function t() { return S.get("timer") || {}; }
  function saveTimer(v) { S.set("timer", v); }
  function remainingMs() {
    var x = t();
    if (x.running) return Math.max(0, x.endAt - Date.now());
    return x.remainingMs !== undefined ? x.remainingMs : (x.focusMin || 25) * 60000;
  }
  function fmt(ms) {
    var s = Math.max(0, Math.round(ms / 1000));
    var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
    return (h ? h + ":" + String(m).padStart(2, "0") : String(m).padStart(2, "0")) + ":" + String(sec).padStart(2, "0");
  }
  function hourClass() {
    var h = new Date().getHours();
    return h >= 5 && h < 11 ? "morning" : h >= 11 && h < 16 ? "day" : h >= 16 && h < 19 ? "evening" : "night";
  }
  function sessionProgress() {
    var x = t();
    if (x.running) {
      var total = (x.phase === "break" ? x.breakMin : x.focusMin) * 60000;
      return Math.min(1, Math.max(0, 1 - remainingMs() / Math.max(total, 1)));
    }
    var goal = x.goalMinutes || SN.config.timer.dailyGoalMinutes;
    return Math.min(1, S.minutesToday() / goal);
  }

  function completePhase() {
    var x = t();
    if (!x.running) return;
    if (x.phase === "focus") {
      S.logSession({ subjectId: x.subjectId, topic: x.topic, mode: x.mode, minutes: x.focusMin, startedAt: x.startedAt });
      x.phase = "break";
      x.startedAt = Date.now();
      x.endAt = Date.now() + x.breakMin * 60000;
      A.toast("Focus session complete. Take a break.");
    } else {
      x.phase = "focus";
      x.running = false;
      x.remainingMs = x.focusMin * 60000;
      x.endAt = 0;
      A.toast("Break over. Ready for another round?");
    }
    saveTimer(x);
    SN.audio.chime();
    if ((location.hash || "").indexOf("#/timer") === 0) SN.rerender();
  }

  function ensureTicker() {
    if (ticker) return;
    ticker = setInterval(function () {
      if (!SN.store || !t()) return;
      var x = t();
      if (!x.running) {
        updateExamCountdown();
        return;
      }
      if (Date.now() >= x.endAt) { completePhase(); return; }
      var el = document.getElementById("timer-display");
      if (el) {
        el.textContent = fmt(remainingMs());
        var phaseEl = document.getElementById("timer-phase");
        if (phaseEl) phaseEl.textContent = x.phase === "focus" ? "Focus" : "Break";
        updateScene();
      }
      updateExamCountdown();
    }, 500);
  }

  function updateExamCountdown() {
    var el = document.getElementById("exam-countdown");
    if (!el) return;
    var ms = new Date(SN.config.jambDate).getTime() - Date.now();
    if (ms <= 0) { el.innerHTML = '<b>JAMB UTME has started.</b>'; return; }
    var d = Math.floor(ms / 86400000), h = Math.floor(ms % 86400000 / 3600000), m = Math.floor(ms % 3600000 / 60000), s = Math.floor(ms % 60000 / 1000);
    el.innerHTML = '<div class="cd-cell"><b>' + d + '</b><span>days</span></div><div class="cd-cell"><b>' + h + '</b><span>hours</span></div><div class="cd-cell"><b>' + m + '</b><span>min</span></div><div class="cd-cell"><b>' + s + '</b><span>sec</span></div>';
  }

  function updateScene() {
    var root = document.querySelector(".nest-scene");
    if (!root) return;
    var n = Math.round(sessionProgress() * 10);
    root.querySelectorAll(".twig").forEach(function (tw) {
      tw.classList.toggle("on", Number(tw.getAttribute("data-min")) < n);
    });
    var eggs = root.querySelectorAll(".egg");
    eggs.forEach(function (e, i) { e.classList.toggle("on", n >= 8 + i); });
    var bar = root.querySelector(".nest-meter span");
    if (bar) bar.style.width = Math.round(sessionProgress() * 100) + "%";
  }

  function nestScene() {
    function twig(i, d) { return '<path class="twig" data-min="' + i + '" d="' + d + '" style="--i:' + i + '"/>'; }
    return '<div class="nest-wrap">' +
      '<svg class="nest-scene sky-' + hourClass() + '" viewBox="0 0 420 320" role="img" aria-label="A nest on a desk by a window. Twigs are added as your session progresses.">' +
        '<defs><linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" style="stop-color:var(--sky-top)"/><stop offset="1" style="stop-color:var(--sky-bottom)"/></linearGradient></defs>' +
        '<rect class="sky" x="286" y="26" width="104" height="122" rx="4" fill="url(#skyGrad)"/>' +
        '<circle class="sun" cx="352" cy="62" r="18"/>' +
        '<circle class="moon" cx="352" cy="62" r="14"/>' +
        '<g class="stars"><circle cx="312" cy="50" r="1.6"/><circle cx="330" cy="80" r="1.2"/><circle cx="364" cy="92" r="1.6"/><circle cx="372" cy="48" r="1.1"/><circle cx="342" cy="108" r="1.3"/></g>' +
        '<path class="frame" d="M286 26h104v122H286zM338 26v122M286 88h104"/>' +
        '<path class="frame" d="M270 148h136"/>' +
        '<g class="lamp-light"><path d="M60 150 118 96h20L82 150z" fill="var(--gold)" opacity=".10"/></g>' +
        '<ellipse class="nest-shadow" cx="210" cy="262" rx="118" ry="14"/>' +
        '<path class="nest-bowl" d="M104 214c0 42 44 70 106 70s106-28 106-70c0-16-44-28-106-28s-106 12-106 28Z"/>' +
        twig(0, "M96 236C150 220 270 220 324 238") + twig(1, "M102 224C170 208 250 208 318 226") +
        twig(2, "M110 212C180 196 240 196 310 214") + twig(3, "M118 202C170 188 260 190 302 204") +
        twig(4, "M90 248C160 262 280 262 330 246") + twig(5, "M104 258C180 272 260 270 320 256") +
        twig(6, "M130 268C190 280 250 278 296 266") + twig(7, "M150 276C200 286 240 284 276 274") +
        twig(8, "M120 232C180 240 250 240 306 230") + twig(9, "M112 244C180 252 260 250 312 240") +
        '<ellipse class="egg" cx="188" cy="226" rx="13" ry="16"/>' +
        '<ellipse class="egg" cx="214" cy="222" rx="13" ry="16"/>' +
        '<ellipse class="egg" cx="238" cy="228" rx="13" ry="16"/>' +
        '<path class="desk-line" d="M30 262h360"/>' +
        '<g class="plant"><path d="M64 262h28l-4 24H68z" class="pot"/><path d="M78 262v-30M78 244c-16 0-22-12-20-22 12 2 20 10 20 22Z" class="leaf"/><path d="M80 238c14-2 20-12 18-22-10 2-16 10-18 22Z" class="leaf"/></g>' +
      '</svg>' +
      '<div class="nest-meter"><span style="width:' + Math.round(sessionProgress() * 100) + '%"></span></div>' +
      '<div class="faint" style="font-size:12px;text-align:center">Each twig is part of a session. Fill the nest.</div>' +
    '</div>';
  }

  function weekly() {
    var out = [];
    for (var i = 6; i >= 0; i--) {
      var d = new Date(); d.setDate(d.getDate() - i);
      var key = S.todayStr(d);
      var mins = (S.get("sessions") || []).reduce(function (a, s) { return a + (S.todayStr(new Date(s.endedAt)) === key ? (s.minutes || 0) : 0); }, 0);
      out.push({ label: ["S", "M", "T", "W", "T", "F", "S"][d.getDay()], mins: mins });
    }
    return out;
  }

  var timerView = {
    title: function () { return "Study timer"; },
    enter: function () {
      ensureTicker();
      var x = t();
      if (x.running && Date.now() >= x.endAt) completePhase();
    },
    render: function () {
      var x = t();
      var mode = x.mode || "pomodoro";
      var topics = x.subjectId ? C.topicsForSubject(x.subjectId) : [];
      var week = weekly();
      var maxW = Math.max.apply(null, week.map(function (d) { return d.mins; }).concat([30]));
      var goal = x.goalMinutes || SN.config.timer.dailyGoalMinutes;
      var sessions = (S.get("sessions") || []).slice(0, 8);
      var isExam = mode === "exam";

      return '<section class="page-enter" id="timer-root">' +
        '<div class="page-head"><div class="eyebrow">Focus</div><h1>Study timer</h1><p>Pick what you are studying, then let the clock run. Time is calculated from timestamps, so it stays accurate in a background tab.</p></div>' +
        '<div class="timer-modes" role="tablist" aria-label="Timer mode">' +
          [["pomodoro", "Pomodoro", "25 / 5"], ["deep", "Deep work", "50 / 10"], ["custom", "Custom", "set your own"], ["exam", "Exam countdown", "JAMB"]].map(function (m) {
            return '<button role="tab" aria-selected="' + (mode === m[0]) + '" class="' + (mode === m[0] ? "active" : "") + '" data-mode="' + m[0] + '"><b>' + m[1] + '</b><small>' + m[2] + '</small></button>';
          }).join("") +
        '</div>' +
        '<div class="timer-grid">' +
          '<div class="card card--pad timer-card">' +
            (isExam ?
              '<div class="eyebrow">' + esc(SN.config.jambLabel) + '</div><div class="exam-cd" id="exam-countdown"></div>' +
              '<p class="muted" style="margin-top:16px">' + new Date(SN.config.jambDate).toLocaleString(undefined, { dateStyle: "full", timeStyle: "short" }) + '</p>' +
              '<p class="faint" style="font-size:12px">Edit the date in js/config.js (one place).</p>' +
              '<button class="btn btn--primary" data-study-now style="margin-top:12px">Study for it now ' + icon("right", 16) + '</button>'
            :
              '<div class="timer-face">' +
                '<div class="timer-phase" id="timer-phase">' + (x.phase === "break" ? "Break" : "Focus") + '</div>' +
                '<div class="timer-display" id="timer-display" role="timer" aria-live="off">' + fmt(remainingMs()) + '</div>' +
                '<div class="timer-sub">' + (mode === "custom" ? "Custom session" : mode === "deep" ? "Deep work" : "Pomodoro") + ' · ' + x.focusMin + ' / ' + x.breakMin + ' min</div>' +
              '</div>' +
              '<div class="timer-fields">' +
                '<div class="field"><label for="t-subject">Subject</label><select id="t-subject" data-t="subjectId" ' + (x.running ? "disabled" : "") + '><option value="">Choose a subject</option>' +
                  D.subjects.map(function (s) { return '<option value="' + s.id + '" ' + (x.subjectId === s.id ? "selected" : "") + '>' + esc(s.name) + '</option>'; }).join("") + '</select></div>' +
                '<div class="field"><label for="t-topic">Topic</label><select id="t-topic" data-t="topic" ' + (x.running ? "disabled" : "") + '><option value="">General</option>' +
                  topics.map(function (tp) { return '<option value="' + esc(tp) + '" ' + (x.topic === tp ? "selected" : "") + '>' + esc(tp) + '</option>'; }).join("") + '</select></div>' +
              '</div>' +
              (mode === "custom" ? '<div class="timer-fields"><div class="field"><label for="c-focus">Focus (min)</label><input id="c-focus" data-custom="focusMin" type="number" min="5" max="120" value="' + x.focusMin + '"></div>' +
                '<div class="field"><label for="c-break">Break (min)</label><input id="c-break" data-custom="breakMin" type="number" min="1" max="40" value="' + x.breakMin + '"></div></div>' : '') +
              '<div class="btn-row" style="margin-top:8px">' +
                '<button class="btn btn--primary" data-start>' + (x.running ? icon("clock", 16) + ' Pause' : icon("play", 16) + ' Start') + '</button>' +
                '<button class="btn btn--secondary" data-reset>' + icon("refresh", 16) + ' Reset</button>' +
                '<button class="btn btn--ghost" data-calm>' + icon("target", 16) + ' Calm mode</button>' +
              '</div>' +
              '<p class="faint" style="font-size:12px;margin-top:12px">' + (x.running ? "Started " + new Date(x.startedAt).toLocaleTimeString() + ". Pausing keeps your elapsed time." : "You will be asked to pick a subject before starting.") + '</p>'
            ) +
          '</div>' +
          '<div>' + nestScene() +
            '<div class="card card--pad" style="margin-top:12px">' + SN.mixer.html() + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="dash-grid" style="margin-top:16px">' +
          '<div class="card card--pad"><div class="card__title"><h3>This week</h3><span class="chip">' + S.minutesToday() + ' min today</span></div>' +
            '<div class="week-chart">' + week.map(function (d) {
              return '<div class="week-col" title="' + d.mins + ' min"><div class="week-bar-wrap"><span class="week-bar" style="height:' + Math.round(d.mins / maxW * 100) + '%"></span></div><small>' + d.label + '</small></div>';
            }).join("") + '</div>' +
            '<div class="field" style="margin-top:16px"><label for="daily-goal">Daily goal (minutes)</label><input id="daily-goal" data-goal type="number" min="10" max="600" step="5" value="' + goal + '"></div>' +
            '<div class="progress-bar progress-bar--warm"><span style="width:' + Math.min(100, Math.round(S.minutesToday() / goal * 100)) + '%"></span></div>' +
            '<div class="stat-row" style="margin-top:16px"><div class="stat"><span class="stat__num">' + icon("flame", 24) + ' ' + (S.get("streak") || 0) + '</span><span class="stat__lbl">Day streak</span></div>' +
              '<div class="stat"><span class="stat__num">' + S.minutesToday() + '</span><span class="stat__lbl">Minutes today</span></div></div>' +
          '</div>' +
          '<div class="card card--pad"><div class="card__title"><h3>Recent sessions</h3><span class="chip">' + (S.get("sessions") || []).length + ' logged</span></div>' +
            (sessions.length ? sessions.map(function (s) {
              return '<div class="plan-item"><span class="plan-item__dot done"></span><div class="plan-item__body"><b>' + esc(s.topic || "General") + '</b><small>' + esc(D.subjectName(s.subjectId)) + ' · ' + new Date(s.endedAt).toLocaleString() + '</small></div><span class="plan-item__time">' + s.minutes + ' min</span></div>';
            }).join("") : '<p class="muted">No sessions yet. Start the timer and it will log here.</p>') +
          '</div>' +
        '</div>' +
      '</section>';
    },
    mount: function (root) {
      ensureTicker();
      updateExamCountdown(); updateScene();
      SN.mixer.mount(root);
      var x = t();

      root.querySelectorAll("[data-mode]").forEach(function (b) {
        b.addEventListener("click", function () {
          var mode = b.getAttribute("data-mode");
          var preset = mode === "pomodoro" ? SN.config.timer.pomodoro : mode === "deep" ? SN.config.timer.deep : null;
          x.mode = mode;
          x.running = false; x.phase = "focus"; x.endAt = 0;
          if (preset) { x.focusMin = preset.focus; x.breakMin = preset.break; }
          x.remainingMs = x.focusMin * 60000;
          saveTimer(x); SN.rerender();
        });
      });
      var subj = root.querySelector('[data-t="subjectId"]');
      if (subj) subj.addEventListener("change", function () { x.subjectId = subj.value; x.topic = ""; saveTimer(x); SN.rerender(); });
      var top = root.querySelector('[data-t="topic"]');
      if (top) top.addEventListener("change", function () { x.topic = top.value; saveTimer(x); });
      root.querySelectorAll("[data-custom]").forEach(function (el) {
        el.addEventListener("change", function () {
          x[el.getAttribute("data-custom")] = Math.max(1, Number(el.value) || 1);
          if (!x.running) x.remainingMs = x.focusMin * 60000;
          saveTimer(x); SN.rerender();
        });
      });
      var start = root.querySelector("[data-start]");
      if (start) start.addEventListener("click", function () {
        if (x.running) {
          x.remainingMs = Math.max(0, x.endAt - Date.now());
          x.running = false;
          saveTimer(x); SN.rerender(); return;
        }
        if (!x.subjectId) { A.toast("Pick the subject you are studying first.", "bad"); return; }
        SN.audio.ensure();
        x.startedAt = Date.now();
        x.endAt = Date.now() + remainingMs();
        x.running = true;
        saveTimer(x); SN.rerender();
      });
      var reset = root.querySelector("[data-reset]");
      if (reset) reset.addEventListener("click", function () {
        x.running = false; x.phase = "focus"; x.endAt = 0; x.remainingMs = x.focusMin * 60000;
        saveTimer(x); SN.rerender();
      });
      var calm = root.querySelector("[data-calm]");
      if (calm) calm.addEventListener("click", function () {
        var on = !document.body.classList.contains("calm");
        document.body.classList.toggle("calm", on);
        if (on && document.documentElement.requestFullscreen) {
          document.documentElement.requestFullscreen().catch(function () {});
        } else if (!on && document.fullscreenElement && document.exitFullscreen) {
          document.exitFullscreen().catch(function () {});
        }
        A.toast(on ? "Calm mode. Tap the button again to leave." : "Back to the full app");
      });
      var goal = root.querySelector("[data-goal]");
      if (goal) goal.addEventListener("change", function () {
        x.goalMinutes = Math.max(10, Number(goal.value) || 60);
        saveTimer(x); SN.rerender();
      });
      var studyNow = root.querySelector("[data-study-now]");
      if (studyNow) studyNow.addEventListener("click", function () {
        x.mode = "pomodoro"; x.focusMin = 25; x.breakMin = 5; x.remainingMs = 25 * 60000;
        saveTimer(x); SN.rerender();
      });
      document.addEventListener("fullscreenchange", function () {
        if (!document.fullscreenElement) document.body.classList.remove("calm");
      }, { once: true });
    }
  };

  SN.views = SN.views || {};
  SN.views.timer = timerView;
})(window.SN);
