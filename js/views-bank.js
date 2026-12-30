/* Contributor question bank UI. Roles are enforced by the server; this screen
   only decides what to show. Works when the app is served by server.js. */
window.SN = window.SN || {};

(function (SN) {
  "use strict";
  var D = SN.data, I = SN.icons, A = SN.anim, esc = SN.esc;
  var icon = I.icon;

  var st = null;
  var joinToken = "";

  function fresh() {
    return {
      me: undefined, error: "", tab: "write", mine: null, review: null, publish: null,
      dashboard: null, invites: null, users: null, form: null, editing: null,
      joinError: "", busy: false, csvText: "", csvPreview: null, lastInviteLink: ""
    };
  }

  /* ---------- small maths notation renderer ---------- */
  function formatMath(text) {
    var s = esc(String(text == null ? "" : text));
    var greek = { "\\pi": "π", "\\theta": "θ", "\\alpha": "α", "\\beta": "β", "\\mu": "μ", "\\Delta": "Δ", "\\infty": "∞", "\\pm": "±", "\\degree": "°" };
    Object.keys(greek).forEach(function (k) { s = s.split(k).join(greek[k]); });
    s = s.replace(/\\sqrt\{([^}]*)\}/g, "√($1)");
    s = s.replace(/\\times/g, "×").replace(/\\div/g, "÷").replace(/\\le/g, "≤").replace(/\\ge/g, "≥").replace(/\\to/g, "→");
    s = s.replace(/\^\{([^}]*)\}/g, "<sup>$1</sup>").replace(/\^([0-9a-zA-Z+\-])/g, "<sup>$1</sup>");
    s = s.replace(/_\{([^}]*)\}/g, "<sub>$1</sub>").replace(/_([0-9])/g, "<sub>$1</sub>");
    s = s.replace(/&lt;=/g, "≤").replace(/&gt;=/g, "≥");
    return s;
  }
  SN.formatMath = formatMath;

  /* ---------- API ---------- */
  function api(method, path, body) {
    return fetch("/api/bank" + path, {
      method: method,
      headers: body ? { "Content-Type": "application/json" } : {},
      body: body ? JSON.stringify(body) : undefined,
      credentials: "same-origin"
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (json) {
        if (!res.ok) throw new Error(json.error || ("Server error " + res.status));
        return json;
      });
    });
  }

  function guard(promise, after) {
    st.busy = true; st.error = "";
    return promise.then(function (r) {
      st.busy = false;
      var p = after ? after(r) : null;
      return Promise.resolve(p).then(function () { SN.rerender(); });
    }).catch(function (e) { st.busy = false; st.error = e.message; SN.rerender(); });
  }

  function loadMe() {
    return api("GET", "/me").then(function (r) { st.me = r.user; })
      .catch(function () { st.me = null; st.error = "The question bank needs the StudyNest server. Run <code>node server.js</code> and open this app from that address."; });
  }
  function loadTab() {
    st.error = "";
    if (st.tab === "write") return api("GET", "/questions?scope=mine").then(function (r) { st.mine = r.questions; });
    if (st.tab === "review") return api("GET", "/questions?scope=review").then(function (r) { st.review = r.questions; });
    if (st.tab === "publish") return api("GET", "/questions?scope=publish").then(function (r) { st.publish = r.questions; });
    if (st.tab === "dashboard") return api("GET", "/dashboard").then(function (r) { st.dashboard = r; });
    if (st.tab === "admin") return Promise.all([api("GET", "/invites"), api("GET", "/users")]).then(function (rs) { st.invites = rs[0].invites; st.users = rs[1].users; });
    return Promise.resolve();
  }

  function topicChoices(subject) {
    var out = SN.content.topicsForSubject(subject).slice();
    return out;
  }

  function blankForm() {
    var p = SN.store.get("profile") || {};
    var subject = (p.subjects || []).filter(function (s) { return s !== "english"; })[0] || "math";
    return { exam: "jamb", subject: subject, topic: "", question: "", options: ["", "", "", ""], answer: 0, explanation: "", difficulty: "medium", imageDescription: "", image: null, confirmed: false };
  }

  function chip(status) {
    var cls = status === "published" ? "chip--verified" : status === "returned" || status === "reported" ? "chip--sample" : "";
    return '<span class="chip ' + cls + '">' + esc(status.replace("_", " ")) + '</span>';
  }

  /* ---------- join screen ---------- */
  function joinScreen() {
    return '<section class="page-enter" style="max-width:620px">' +
      '<div class="page-head"><div class="eyebrow">Contributors</div><h1>Join the question bank</h1>' +
      '<p>Teachers and strong students write original practice questions. Reviewers check them. The admin publishes them.</p></div>' +
      (st.error ? '<div class="notice" style="margin-bottom:16px">' + icon("alert", 20) + '<div>' + st.error + '</div></div>' : "") +
      '<div class="card card--pad">' +
        '<div class="field"><label for="join-token">Invite token or link</label><input id="join-token" type="text" value="' + esc(joinToken) + '" placeholder="Paste the invite link you were sent"></div>' +
        '<div class="field"><label for="join-name">Your name</label><input id="join-name" type="text" placeholder="e.g. Mr Adeyemi"></div>' +
        '<div class="field"><label for="join-email">Email</label><input id="join-email" type="email" placeholder="The email your invite was sent to"><span class="hint">Only your name, email, subject and role are stored.</span></div>' +
        '<label class="checkrow" style="margin-bottom:8px"><input type="checkbox" id="join-under18"> I am under 18</label>' +
        '<label class="checkrow" style="margin-bottom:16px"><input type="checkbox" id="join-guardian"> A parent or guardian has given permission for me to contribute</label>' +
        '<button class="btn btn--primary" data-join ' + (st.busy ? "disabled" : "") + '>Join the bank ' + icon("right", 16) + '</button>' +
        '<p class="faint" style="font-size:12px;margin-top:12px">No password: your invite link is single-use and your session is a signed, HttpOnly cookie. Invites expire after 14 days.</p>' +
      '</div></section>';
  }

  /* ---------- question form ---------- */
  function previewCard(f) {
    return '<div class="card card--pad" style="margin-top:16px">' +
      '<div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:8px"><span class="chip">' + esc(D.subjectShort(f.subject)) + '</span><span class="chip chip--sample">' + icon("info", 12) + ' Practice question</span></div>' +
      '<div style="font-weight:600;margin-bottom:12px;line-height:1.5">' + formatMath(f.question || "Your question will appear here.") + '</div>' +
      f.options.map(function (o, i) {
        return '<div class="q-option" style="pointer-events:none"><span class="key">' + "ABCD"[i] + '</span><span>' + formatMath(o || "Option " + "ABCD"[i]) + '</span></div>';
      }).join("") +
      (f.explanation ? '<div class="feedback" style="margin-top:12px"><b>Explanation</b>' + formatMath(f.explanation) + '</div>' : "") +
      (f.image ? '<img src="' + f.image + '" alt="' + esc(f.imageDescription) + '" style="max-height:140px;margin-top:12px;border-radius:6px">' : "") +
    '</div>';
  }

  function questionForm() {
    var f = st.form;
    var topics = topicChoices(f.subject);
    return '<div class="card card--pad" style="margin-top:16px">' +
      '<div class="card__title"><h3>' + (st.editing ? "Edit question" : "New question") + '</h3>' + chip(st.editing ? "draft" : "new") + '</div>' +
      '<div class="exam-date-row" style="grid-template-columns:1fr 1fr">' +
        '<div class="field"><label>Exam</label><select data-f="exam">' + D.exams.map(function (e) { return '<option value="' + e.id + '" ' + (f.exam === e.id ? "selected" : "") + '>' + esc(e.name) + '</option>'; }).join("") + '</select></div>' +
        '<div class="field"><label>Subject</label><select data-f="subject">' + D.subjects.map(function (s) { return '<option value="' + s.id + '" ' + (f.subject === s.id ? "selected" : "") + '>' + esc(s.name) + '</option>'; }).join("") + '</select></div>' +
      '</div>' +
      '<div class="field"><label>Topic (from the stored syllabus)</label><input data-f="topic" list="topic-list" value="' + esc(f.topic) + '" placeholder="Start typing a topic">' +
        '<datalist id="topic-list">' + topics.map(function (t) { return '<option value="' + esc(t) + '">'; }).join("") + '</datalist>' +
        '<span class="hint">Topics come from the lesson and syllabus content. Official syllabus PDFs can be imported; do not invent topics.</span></div>' +
      '<div class="field"><label>Question</label><textarea data-f="question" placeholder="Type the question. Use ^{2} for powers, _{2} for subscripts, \\sqrt{x} for roots, \\pi for π.">' + esc(f.question) + '</textarea></div>' +
      '<div class="field"><label>Options</label>' + f.options.map(function (o, i) {
        return '<div style="display:flex;gap:8px;align-items:center;margin-bottom:6px"><span class="chip">' + "ABCD"[i] + '</span>' +
          '<input type="text" data-opt="' + i + '" value="' + esc(o) + '" placeholder="Option ' + "ABCD"[i] + '" style="flex:1"></div>';
      }).join("") + '</div>' +
      '<div class="exam-date-row" style="grid-template-columns:1fr 1fr 1fr">' +
        '<div class="field"><label>Correct answer</label><select data-f="answer">' + ["A", "B", "C", "D"].map(function (l, i) { return '<option value="' + i + '" ' + (f.answer === i ? "selected" : "") + '>' + l + '</option>'; }).join("") + '</select></div>' +
        '<div class="field"><label>Difficulty</label><select data-f="difficulty">' + ["easy", "medium", "hard"].map(function (d) { return '<option ' + (f.difficulty === d ? "selected" : "") + '>' + d + '</option>'; }).join("") + '</select></div>' +
        '<div class="field"><label>Image (optional)</label><input type="file" accept="image/png,image/jpeg,image/webp" data-image style="font-size:12px"></div>' +
      '</div>' +
      '<div class="field"><label>Image description (for screen readers)</label><input data-f="imageDescription" value="' + esc(f.imageDescription) + '" placeholder="e.g. A labelled plant cell"></div>' +
      '<div class="field"><label>Explanation</label><textarea data-f="explanation" placeholder="Why is the answer right? Show the steps.">' + esc(f.explanation) + '</textarea></div>' +
      '<label class="checkrow" style="margin-bottom:16px"><input type="checkbox" data-confirm ' + (f.confirmed ? "checked" : "") + '> I wrote this myself and did not copy it from a past paper, book or website. StudyNest may publish it.</label>' +
      '<div class="btn-row"><button class="btn btn--primary" data-save-q ' + (st.busy ? "disabled" : "") + '>' + icon("check", 16) + ' Save draft</button>' +
        '<button class="btn btn--ghost" data-cancel-form>Cancel</button></div>' +
      '<div class="eyebrow" style="margin-top:24px">Preview as students see it</div>' +
      '<div id="preview-host">' + previewCard(f) + '</div>' +
    '</div>';
  }

  /* ---------- question cards ---------- */
  function questionCard(q, mode) {
    return '<div class="card card--pad" style="margin-bottom:12px">' +
      '<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px">' +
        '<span class="chip">' + esc(D.subjectShort(q.subject)) + ' · ' + esc(q.topic) + '</span>' + chip(q.status) +
        (q.reportCount ? '<span class="chip chip--sample">' + q.reportCount + ' report(s)</span>' : "") + '</div>' +
      '<div style="font-weight:600;margin-bottom:10px;line-height:1.5">' + formatMath(q.question) + '</div>' +
      (mode === "review" ?
        q.options.map(function (o, i) { return '<div class="review-opt"><span class="key">' + "ABCD"[i] + '</span><span>' + formatMath(o) + '</span></div>'; }).join("") +
        '<div class="exam-date-row" style="grid-template-columns:1fr 2fr;margin-top:12px">' +
          '<div class="field"><label>Your answer</label><select data-review-answer="' + q.id + '"><option value="">Choose A–D</option>' + ["A", "B", "C", "D"].map(function (l, i) { return '<option value="' + i + '">' + l + '</option>'; }).join("") + '</select></div>' +
          '<div class="field"><label>Comment (required if it disagrees)</label><input data-review-comment="' + q.id + '" placeholder="What is wrong?"></div>' +
        '</div>' +
        '<div class="faint" style="font-size:12px;margin-bottom:10px">The writer\'s answer and explanation are hidden until after your review.</div>' +
        '<button class="btn btn--primary btn--sm" data-review-submit="' + q.id + '">Submit review</button>'
      :
        '<div style="margin-bottom:10px">' + q.options.map(function (o, i) {
          return '<div class="review-opt ' + (q.answer === i ? "correct" : "") + '"><span class="key">' + "ABCD"[i] + '</span><span>' + formatMath(o) + '</span>' +
            (q.answer === i ? '<span class="result-mark">' + icon("check", 14) + ' answer</span>' : "") + '</div>';
        }).join("") + '</div>' +
        (q.explanation ? '<div class="feedback" style="margin-bottom:10px"><b>Explanation</b>' + formatMath(q.explanation) + '</div>' : "") +
        (q.reviewComment ? '<div class="faint" style="font-size:13px;margin-bottom:8px">Reviewer: ' + esc(q.reviewComment) + '</div>' : "") +
        '<div class="btn-row">' +
          (["draft", "returned"].indexOf(q.status) >= 0 ? '<button class="btn btn--secondary btn--sm" data-edit-q="' + q.id + '">' + icon("pencil", 14) + ' Edit</button>' +
            '<button class="btn btn--primary btn--sm" data-submit-q="' + q.id + '">Submit for review ' + icon("right", 14) + '</button>' : "") +
          (q.status === "approved" && mode === "publish" ? '<button class="btn btn--primary btn--sm" data-publish-q="' + q.id + '">' + icon("check", 14) + ' Publish</button>' : "") +
          (mode === "admin" ? '<button class="btn btn--ghost btn--sm" data-remove-q="' + q.id + '">' + icon("trash", 14) + ' Remove</button>' : "") +
        '</div>') +
      (q.warnings && q.warnings.length ? '<div class="faint" style="font-size:12px;margin-top:8px">Possible duplicate of ' + q.warnings.map(function (w) { return w.score + '% match (' + esc(w.status) + ')'; }).join(", ") + '</div>' : "") +
    '</div>';
  }

  /* ---------- tabs ---------- */
  function tabBar(me) {
    return '<div class="cbt-tabs" role="tablist">' + [["write", "Write"], ["review", "Review"], ["publish", "Publish"], ["dashboard", "Dashboard"], ["admin", "Admin"]]
      .filter(function (t) { return t[0] === "write" || t[0] === "dashboard" || (t[0] === "review" && ["reviewer", "admin"].indexOf(me.role) >= 0) || (t[0] === "publish" && me.role === "admin") || (t[0] === "admin" && me.role === "admin"); })
      .map(function (t) { return '<button role="tab" aria-selected="' + (st.tab === t[0]) + '" class="' + (st.tab === t[0] ? "active" : "") + '" data-tab="' + t[0] + '">' + t[1] + '</button>'; }).join("") + '</div>';
  }

  function writeTab() {
    if (!st.mine) return '<div class="card card--pad muted">Loading your questions…</div>';
    return '<div class="btn-row" style="justify-content:space-between;margin-bottom:12px"><h3 style="margin:0">My questions</h3>' +
      (st.form ? "" : '<button class="btn btn--primary btn--sm" data-new-q>' + icon("plus", 14) + ' New question</button>') + '</div>' +
      (st.form ? questionForm() : "") +
      (st.mine.length ? st.mine.map(function (q) { return questionCard(q, "mine"); }).join("") : '<div class="card card--pad muted">Nothing yet. Write your first question' + '.</div>');
  }

  function reviewTab() {
    if (!st.review) return '<div class="card card--pad muted">Loading review queue…</div>';
    return '<h3 style="margin-bottom:12px">Review queue</h3><p class="muted" style="font-size:14px">Pick the answer you believe is correct <b>before</b> the writer\'s answer is revealed. If it differs, the question goes back with your comment.</p>' +
      (st.review.length ? st.review.map(function (q) { return questionCard(q, "review"); }).join("") : '<div class="card card--pad muted">The queue is clear.</div>');
  }

  function publishTab() {
    if (!st.publish) return '<div class="card card--pad muted">Loading…</div>';
    return '<h3 style="margin-bottom:12px">Approved, waiting for you</h3>' +
      (st.publish.length ? st.publish.map(function (q) { return questionCard(q, "publish"); }).join("") : '<div class="card card--pad muted">Nothing approved yet.</div>');
  }

  function dashboardTab() {
    var d = st.dashboard;
    if (!d) return '<div class="card card--pad muted">Loading dashboard…</div>';
    var subs = Object.keys(d.bySubject).sort();
    return '<div class="stat-row" style="margin-bottom:20px">' +
        '<div class="stat"><span class="stat__num">' + d.totals.published + '</span><span class="stat__lbl">Published</span></div>' +
        '<div class="stat"><span class="stat__num">' + d.totals.questions + '</span><span class="stat__lbl">All questions</span></div>' +
        '<div class="stat"><span class="stat__num">' + d.waitingReview + '</span><span class="stat__lbl">Waiting review</span></div>' +
        '<div class="stat"><span class="stat__num">' + d.totals.users + '</span><span class="stat__lbl">People</span></div>' +
      '</div>' +
      '<div class="dash-grid">' +
        '<div class="card card--pad"><div class="card__title"><h3>By subject</h3></div>' +
          (subs.length ? subs.map(function (sid) {
            var s = d.bySubject[sid];
            var topics = Object.keys(s.topics);
            return '<div style="padding:8px 0;border-bottom:1px solid var(--rule)"><div style="display:flex;justify-content:space-between;gap:8px"><b style="font-size:14px">' + esc(D.subjectName(sid)) + '</b><span class="faint" style="font-size:12px">' + s.published + ' published · ' + s.total + ' total</span></div>' +
              (topics.length ? '<div class="faint" style="font-size:12px">' + topics.map(function (t) { return esc(t) + " (" + s.topics[t] + ")"; }).join(" · ") + '</div>' : "") + '</div>';
          }).join("") : '<p class="muted">No questions yet.</p>') +
        '</div>' +
        '<div>' +
          '<div class="card card--pad" style="margin-bottom:16px"><div class="card__title"><h3>Gaps (fewer than 10 published)</h3></div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:6px">' + d.gaps.slice(0, 18).map(function (g) { return '<span class="chip">' + esc(D.subjectShort(g.subject)) + ' · ' + g.published + '</span>'; }).join("") + '</div></div>' +
          '<div class="card card--pad"><div class="card__title"><h3>Approved by contributor</h3></div>' +
            (Object.keys(d.contributors).length ? '<table class="table"><tbody>' + Object.keys(d.contributors).map(function (n) { return '<tr><td>' + esc(n) + '</td><td>' + d.contributors[n] + '</td></tr>'; }).join("") + '</tbody></table>' : '<p class="muted">Nobody has published yet.</p>') +
            '<a class="btn btn--secondary btn--sm" style="margin-top:12px" href="/api/bank/backup.csv" download>' + icon("download", 14) + ' CSV backup of the bank</a>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="card card--pad" style="margin-top:16px"><div class="card__title"><h3>CSV import</h3><a class="btn btn--ghost btn--sm" data-csv-template href="#">Download template</a></div>' +
        '<div class="field"><label>Paste CSV or choose a file</label><textarea id="csv-text" style="font-family:ui-monospace,Consolas,monospace;font-size:12px" placeholder="exam,subject,topic,question,option_a,option_b,option_c,option_d,answer,explanation,difficulty">' + esc(st.csvText) + '</textarea></div>' +
        '<label class="checkrow" style="margin:8px 0"><input type="checkbox" data-csv-confirm> I wrote these questions myself and did not copy them from a past paper, book or website. StudyNest may publish them.</label>' +
        '<div class="btn-row"><label class="btn btn--secondary btn--sm" style="cursor:pointer">' + icon("upload", 14) + ' Choose CSV<input id="csv-file" type="file" accept=".csv,text/csv" hidden></label>' +
          '<button class="btn btn--secondary btn--sm" data-csv-preview>Preview</button>' +
          '<button class="btn btn--primary btn--sm" data-csv-import ' + (st.csvPreview && st.csvPreview.rows.length ? "" : "disabled") + '>Import ' + (st.csvPreview ? st.csvPreview.rows.length : 0) + ' drafts</button></div>' +
        (st.csvPreview ? '<div style="margin-top:12px">' + (st.csvPreview.errors.length ? '<div class="notice" style="margin-bottom:8px">' + icon("alert", 20) + '<div>' + st.csvPreview.errors.slice(0, 8).map(function (e) { return "Row " + e.row + ": " + esc(e.message); }).join("<br>") + '</div></div>' : '<div class="notice" style="margin-bottom:8px">' + icon("check", 20) + '<div>' + st.csvPreview.rows.length + ' valid row(s).</div></div>') + '</div>' : "") +
      '</div>';
  }

  function adminTab() {
    return '<div class="dash-grid">' +
      '<div class="card card--pad"><div class="card__title"><h3>Invite someone</h3></div>' +
        '<div class="field"><label>Name</label><input id="inv-name" type="text" placeholder="e.g. Mrs Bello"></div>' +
        '<div class="field"><label>Email</label><input id="inv-email" type="email" placeholder="person@example.com"></div>' +
        '<div class="field"><label>Role</label><select id="inv-role"><option value="contributor">Contributor</option><option value="reviewer">Reviewer</option><option value="admin">Admin</option></select></div>' +
        '<div class="field"><label>Reviewer subjects</label><div style="display:flex;flex-wrap:wrap;gap:4px;max-height:160px;overflow:auto">' +
          D.subjects.map(function (s) { return '<label class="checkrow" style="padding:4px 8px;font-size:12px"><input type="checkbox" data-inv-subject="' + s.id + '">' + esc(s.short) + '</label>'; }).join("") + '</div></div>' +
        '<button class="btn btn--primary" data-create-invite>Create invite link</button>' +
        (st.lastInviteLink ? '<div class="notice" style="margin-top:12px">' + icon("check", 20) + '<div><b>Invite link</b><br><code style="word-break:break-all">' + esc(st.lastInviteLink) + '</code></div></div>' : "") +
      '</div>' +
      '<div class="card card--pad"><div class="card__title"><h3>People</h3></div>' +
        (st.users || []).map(function (u) {
          return '<div class="plan-item"><div class="plan-item__body"><b>' + esc(u.name) + ' · ' + esc(u.role) + '</b><small>' + esc(u.email) + (u.subjects && u.subjects.length ? " · " + u.subjects.map(D.subjectShort).join(", ") : "") + '</small></div>' +
            (u.status === "active" ? '<button class="btn btn--ghost btn--sm" data-remove-user="' + u.id + '">' + icon("trash", 14) + '</button>' : '<span class="chip">removed</span>') + '</div>';
        }).join("") +
      '</div></div>' +
      '<div class="card card--pad" style="margin-top:16px"><div class="card__title"><h3>Invites</h3></div>' +
        (st.invites || []).map(function (i) {
          return '<div class="plan-item"><div class="plan-item__body"><b>' + esc(i.email) + ' · ' + esc(i.role) + '</b><small>' + (i.usedAt ? "used" : "open") + ' · expires ' + new Date(i.expiresAt).toLocaleDateString() + '</small></div>' +
            (i.usedAt ? "" : '<button class="btn btn--ghost btn--sm" data-copy-invite="' + esc(i.token) + '">Copy link</button>') + '</div>';
        }).join("") + '</div>';
  }

  var bankView = {
    title: function () { return "Question bank"; },
    enter: function (params) {
      st = fresh();
      joinToken = params && params[0] === "join" && params[1] ? params[1] : "";
      loadMe().then(function () { if (st.me) return loadTab(); }).then(function () { SN.rerender(); });
    },
    render: function () {
      if (st.me === undefined) return '<section class="page-enter page-head"><div class="eyebrow">Contributors</div><h1>Question bank</h1><p class="muted">Connecting…</p></section>';
      if (!st.me) return joinScreen();
      return '<section class="page-enter">' +
        '<div class="page-head"><div class="eyebrow">Contributors</div><h1>Question bank</h1>' +
        '<p>Signed in as <b>' + esc(st.me.name) + '</b> · ' + esc(st.me.role) + (st.me.subjects.length ? " · " + st.me.subjects.map(D.subjectShort).join(", ") : "") + '</p>' +
        '<div class="btn-row"><a class="btn btn--secondary btn--sm" href="#/tests">Student view</a><button class="btn btn--ghost btn--sm" data-logout>Sign out</button></div></div>' +
        (st.error ? '<div class="notice" style="margin-bottom:16px">' + icon("alert", 20) + '<div>' + st.error + '</div></div>' : "") +
        tabBar(st.me) +
        (st.tab === "write" ? writeTab() : st.tab === "review" ? reviewTab() : st.tab === "publish" ? publishTab() : st.tab === "dashboard" ? dashboardTab() : adminTab()) +
      '</section>';
    },
    mount: function (root) {
      if (!st || !st.me) {
        var join = root.querySelector("[data-join]");
        if (join) join.addEventListener("click", function () {
          var tokenInput = root.querySelector("#join-token");
          var raw = tokenInput.value.trim();
          var m = /join\/([a-f0-9]+)/.exec(raw);
          var token = m ? m[1] : raw;
          var under18 = root.querySelector("#join-under18").checked;
          var guardian = root.querySelector("#join-guardian").checked;
          st.busy = true;
          guard(api("POST", "/join", { token: token, name: root.querySelector("#join-name").value.trim(), email: root.querySelector("#join-email").value.trim(), under18: under18, guardianConsent: guardian }),
            function (r) { st.me = r.user; st.busy = false; joinToken = ""; return loadTab(); });
        });
        return;
      }

      root.querySelectorAll("[data-tab]").forEach(function (b) {
        b.addEventListener("click", function () { st.tab = b.getAttribute("data-tab"); st.form = null; st.editing = null; guard(loadTab()); });
      });
      var logout = root.querySelector("[data-logout]");
      if (logout) logout.addEventListener("click", function () { guard(api("POST", "/logout"), function () { st = fresh(); st.me = null; }); });

      var newQ = root.querySelector("[data-new-q]");
      if (newQ) newQ.addEventListener("click", function () { st.form = blankForm(); st.editing = null; SN.rerender(); });
      var cancel = root.querySelector("[data-cancel-form]");
      if (cancel) cancel.addEventListener("click", function () { st.form = null; st.editing = null; SN.rerender(); });

      if (st.form) {
        root.querySelectorAll("[data-f]").forEach(function (el) {
          el.addEventListener("input", function () { st.form[el.getAttribute("data-f")] = el.value; updatePreview(root); });
          el.addEventListener("change", function () { st.form[el.getAttribute("data-f")] = el.value; });
        });
        root.querySelectorAll("[data-opt]").forEach(function (el) {
          el.addEventListener("input", function () { st.form.options[Number(el.getAttribute("data-opt"))] = el.value; updatePreview(root); });
        });
        var confirm = root.querySelector("[data-confirm]");
        if (confirm) confirm.addEventListener("change", function () { st.form.confirmed = confirm.checked; });
        var img = root.querySelector("[data-image]");
        if (img) img.addEventListener("change", function () {
          var f = img.files && img.files[0];
          if (!f) return;
          if (f.size > 300000) { A.toast("Image is too large (max 300 KB).", "bad"); return; }
          var rd = new FileReader();
          rd.onload = function () { st.form.image = String(rd.result); SN.rerender(); };
          rd.readAsDataURL(f);
        });
        var save = root.querySelector("[data-save-q]");
        if (save) save.addEventListener("click", function () {
          var f = st.form;
          var payload = { exam: f.exam, subject: f.subject, topic: f.topic, question: f.question, options: f.options, answer: Number(f.answer), explanation: f.explanation, difficulty: f.difficulty, confirmed: f.confirmed };
          if (f.image) payload.image = { dataUrl: f.image, description: f.imageDescription };
          st.busy = true;
          guard(st.editing ? api("PUT", "/questions/" + st.editing, payload) : api("POST", "/questions", payload), function (r) {
            st.form = null; st.editing = null; st.busy = false;
            A.toast("Draft saved");
            return loadTab();
          });
        });
      }

      root.querySelectorAll("[data-edit-q]").forEach(function (b) {
        b.addEventListener("click", function () {
          var q = (st.mine || []).filter(function (x) { return x.id === b.getAttribute("data-edit-q"); })[0];
          if (!q) return;
          st.editing = q.id;
          st.form = { exam: q.exam, subject: q.subject, topic: q.topic, question: q.question, options: q.options.slice(), answer: q.answer, explanation: q.explanation || "", difficulty: q.difficulty, image: null, imageDescription: q.image ? q.image.description : "", confirmed: false };
          SN.rerender();
        });
      });
      root.querySelectorAll("[data-submit-q]").forEach(function (b) {
        b.addEventListener("click", function () { guard(api("POST", "/questions/" + b.getAttribute("data-submit-q") + "/submit"), function () { A.toast("Sent for review"); return loadTab(); }); });
      });
      root.querySelectorAll("[data-publish-q]").forEach(function (b) {
        b.addEventListener("click", function () { guard(api("POST", "/questions/" + b.getAttribute("data-publish-q") + "/publish"), function () { A.toast("Published"); return loadTab(); }); });
      });
      root.querySelectorAll("[data-remove-q]").forEach(function (b) {
        b.addEventListener("click", function () { guard(api("POST", "/questions/" + b.getAttribute("data-remove-q") + "/remove"), function () { A.toast("Removed"); return loadTab(); }); });
      });
      root.querySelectorAll("[data-review-submit]").forEach(function (b) {
        b.addEventListener("click", function () {
          var id = b.getAttribute("data-review-submit");
          var ans = root.querySelector('[data-review-answer="' + id + '"]').value;
          var comment = root.querySelector('[data-review-comment="' + id + '"]').value;
          if (ans === "") { A.toast("Choose the answer you believe is correct.", "bad"); return; }
          guard(api("POST", "/questions/" + id + "/review", { answer: Number(ans), comment: comment }), function (r) {
            A.toast(r.outcome === "approved" ? "Approved" : "Returned to the writer");
            return loadTab();
          });
        });
      });

      /* admin */
      var createInvite = root.querySelector("[data-create-invite]");
      if (createInvite) createInvite.addEventListener("click", function () {
        var subjects = Array.prototype.map.call(root.querySelectorAll("[data-inv-subject]:checked"), function (el) { return el.getAttribute("data-inv-subject"); });
        var payload = { name: root.querySelector("#inv-name").value.trim(), email: root.querySelector("#inv-email").value.trim(), role: root.querySelector("#inv-role").value, subjects: subjects };
        guard(api("POST", "/invites", payload), function (r) {
          st.lastInviteLink = location.origin + r.link;
          return loadTab();
        });
      });
      root.querySelectorAll("[data-remove-user]").forEach(function (b) {
        b.addEventListener("click", function () { guard(api("DELETE", "/users/" + b.getAttribute("data-remove-user")), function () { return loadTab(); }); });
      });
      root.querySelectorAll("[data-copy-invite]").forEach(function (b) {
        b.addEventListener("click", function () {
          var text = location.origin + "/#/bank/join/" + b.getAttribute("data-copy-invite");
          if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { A.toast("Invite link copied"); });
          else A.toast(text);
        });
      });

      /* CSV */
      var csvFile = root.querySelector("#csv-file");
      if (csvFile) csvFile.addEventListener("change", function () {
        var f = csvFile.files && csvFile.files[0];
        if (!f) return;
        var rd = new FileReader();
        rd.onload = function () { st.csvText = String(rd.result || ""); SN.rerender(); };
        rd.readAsText(f);
      });
      var csvText = root.querySelector("#csv-text");
      if (csvText) csvText.addEventListener("input", function () { st.csvText = csvText.value; });
      var csvPreview = root.querySelector("[data-csv-preview]");
      if (csvPreview) csvPreview.addEventListener("click", function () { st.csvPreview = parseCSV(st.csvText); SN.rerender(); });
      var csvImport = root.querySelector("[data-csv-import]");
      if (csvImport) csvImport.addEventListener("click", function () {
        if (!st.csvPreview || !st.csvPreview.rows.length) return;
        var conf = root.querySelector("[data-csv-confirm]");
        if (!conf || !conf.checked) { A.toast("Confirm the questions are your own work first.", "bad"); return; }
        guard(api("POST", "/import", { rows: st.csvPreview.rows, confirmed: true }), function (r) {
          A.toast(r.created + " draft(s) imported" + (r.errors.length ? ", " + r.errors.length + " row(s) skipped" : ""));
          st.csvPreview = null; st.csvText = ""; return loadTab();
        });
      });
      var tpl = root.querySelector("[data-csv-template]");
      if (tpl) tpl.addEventListener("click", function (e) {
        e.preventDefault();
        var csv = "exam,subject,topic,question,option_a,option_b,option_c,option_d,answer,explanation,difficulty\njamb,math,Quadratic equations,Solve x^2 - 9 = 0.,x = 3,x = 9 or -9,x = 3 or -3,x = 0,C,x^2 = 9 so x = 3 or x = -3.,easy\n";
        var a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
        a.download = "studynest-questions-template.csv";
        a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 1500);
      });
    }
  };

  function updatePreview(root) {
    var host = root.querySelector("#preview-host");
    var f = st.form;
    if (!host || !f) return;
    host.innerHTML = previewCard(f);
  }

  /* Minimal CSV parser with quotes and a header row */
  function parseCSV(text) {
    var rows = [], cur = [], cell = "", quoted = false;
    text = String(text || "");
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (quoted) {
        if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
        else if (c === '"') quoted = false;
        else cell += c;
      } else if (c === '"') quoted = true;
      else if (c === ",") { cur.push(cell); cell = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        cur.push(cell); cell = "";
        if (cur.some(function (x) { return x.trim() !== ""; })) rows.push(cur);
        cur = [];
      } else cell += c;
    }
    cur.push(cell);
    if (cur.some(function (x) { return x.trim() !== ""; })) rows.push(cur);
    if (!rows.length) return { rows: [], errors: [{ row: 1, message: "The CSV is empty" }] };
    var head = rows.shift().map(function (h) { return h.trim().toLowerCase(); });
    var need = ["exam", "subject", "topic", "question", "option_a", "option_b", "option_c", "option_d", "answer", "explanation", "difficulty"];
    var missing = need.filter(function (k) { return head.indexOf(k) < 0; });
    if (missing.length) return { rows: [], errors: [{ row: 1, message: "Missing columns: " + missing.join(", ") }] };

    var out = [], errors = [];
    rows.forEach(function (r, i) {
      var rowNo = i + 2;
      var obj = {};
      head.forEach(function (h, j) { obj[h] = (r[j] || "").trim(); });
      if (!obj.question) { errors.push({ row: rowNo, message: "question is empty" }); return; }
      var answer = "ABCD".indexOf(String(obj.answer).toUpperCase());
      if (answer < 0) { errors.push({ row: rowNo, message: "answer must be A, B, C or D" }); return; }
      if (!obj.topic) { errors.push({ row: rowNo, message: "topic is required" }); return; }
      out.push({
        exam: obj.exam.toLowerCase(), subject: obj.subject.toLowerCase(), topic: obj.topic, question: obj.question,
        options: [obj.option_a, obj.option_b, obj.option_c, obj.option_d], answer: answer,
        explanation: obj.explanation, difficulty: obj.difficulty || "medium", confirmed: true
      });
    });
    return { rows: out, errors: errors };
  }

  SN.views = SN.views || {};
  SN.views.bank = bankView;
  SN.formatMath = formatMath;
})(window.SN);
