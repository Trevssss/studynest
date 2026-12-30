/* Content registry: seed files + anything imported by the student/contributor.
   One JSON shape for every question (see content/README.md). */
window.SN = window.SN || {};

(function (SN) {
  "use strict";

  function imported() {
    var s = SN.store && SN.store.get("imported");
    return s || { questions: [], lessons: [] };
  }

  function allQuestions() {
    return (window.SN_QUESTIONS || []).concat(imported().questions || []);
  }
  function allLessons() {
    return (window.SN_LESSONS || []).concat(imported().lessons || []);
  }
  function questionById(id) {
    return allQuestions().filter(function (q) { return q.id === id; })[0] || null;
  }
  function lessonById(id) {
    return allLessons().filter(function (l) { return l.id === id; })[0] || null;
  }
  function questionsBySubject(subjectId) {
    return allQuestions().filter(function (q) { return q.subject === subjectId; });
  }
  function lessonsBySubject(subjectId) {
    return allLessons().filter(function (l) { return l.subjectId === subjectId; });
  }
  function topicsForSubject(subjectId) {
    var out = [];
    lessonsBySubject(subjectId).forEach(function (l) { if (out.indexOf(l.topic) < 0) out.push(l.topic); });
    questionsBySubject(subjectId).forEach(function (q) { if (out.indexOf(q.topic) < 0) out.push(q.topic); });
    return out.sort();
  }
  function lessonForTopic(subjectId, topic) {
    return allLessons().filter(function (l) { return l.subjectId === subjectId && l.topic === topic; })[0] || null;
  }
  function counts() {
    var bySubject = {};
    allQuestions().forEach(function (q) { bySubject[q.subject] = (bySubject[q.subject] || 0) + 1; });
    var lessons = {};
    allLessons().forEach(function (l) { lessons[l.subjectId] = (lessons[l.subjectId] || 0) + 1; });
    return { questions: bySubject, lessons: lessons, totalQuestions: allQuestions().length, totalLessons: allLessons().length };
  }

  /* Validate an import document. Returns {ok, errors, questions, lessons}. */
  function parseImport(text) {
    var errors = [];
    var doc;
    try { doc = JSON.parse(text); }
    catch (e) { return { ok: false, errors: ["That is not valid JSON: " + e.message], questions: [], lessons: [] }; }

    var qs = [], ls = [];
    if (Array.isArray(doc)) qs = doc;
    else if (doc && typeof doc === "object") { qs = doc.questions || []; ls = doc.lessons || []; }
    else errors.push("Expected a question object, an array, or { questions, lessons }.");
    if (!Array.isArray(qs) || !Array.isArray(ls)) errors.push("questions and lessons must be arrays.");

    var ids = {};
    allQuestions().forEach(function (q) { ids[q.id] = true; });
    var knownSubjects = SN.data.subjects.map(function (s) { return s.id; });

    qs = qs.map(function (q, i) {
      var at = "Question " + (i + 1);
      if (!q || typeof q !== "object") { errors.push(at + ": not an object."); return null; }
      if (!q.id) q.id = "imp-q" + Date.now() + "-" + i;
      if (ids[q.id]) errors.push(at + ": duplicate id '" + q.id + "'.");
      ids[q.id] = true;
      ["exam", "subject", "topic", "question", "explanation", "source"].forEach(function (k) {
        if (!q[k] || typeof q[k] !== "string") errors.push(at + ": missing text field '" + k + "'.");
      });
      if (knownSubjects.indexOf(q.subject) < 0) errors.push(at + ": unknown subject '" + q.subject + "'. Use one of: " + knownSubjects.join(", ") + ".");
      if (!Array.isArray(q.options) || q.options.length < 2) errors.push(at + ": options must be an array of at least 2 strings.");
      else if (q.options.some(function (o) { return typeof o !== "string" || !o.trim(); })) errors.push(at + ": every option must be a non-empty string.");
      if (!Number.isInteger(q.answer) || !Array.isArray(q.options) || q.answer < 0 || q.answer >= q.options.length) errors.push(at + ": answer must be the index of the correct option.");
      if (typeof q.reviewed !== "boolean") q.reviewed = false;
      return q;
    }).filter(Boolean);

    ls = ls.map(function (l, i) {
      var at = "Lesson " + (i + 1);
      if (!l || typeof l !== "object") { errors.push(at + ": not an object."); return null; }
      if (!l.id) l.id = "imp-l" + Date.now() + "-" + i;
      ["subjectId", "topic", "title", "summary"].forEach(function (k) {
        if (!l[k] || typeof l[k] !== "string") errors.push(at + ": missing text field '" + k + "'.");
      });
      if (knownSubjects.indexOf(l.subjectId) < 0) errors.push(at + ": unknown subjectId '" + l.subjectId + "'.");
      if (!Array.isArray(l.keyPoints) || !l.keyPoints.length) errors.push(at + ": keyPoints must be a non-empty array.");
      if (!l.worked || !Array.isArray(l.worked.steps) || !l.worked.steps.length) errors.push(at + ": worked example with steps is required.");
      if (!Array.isArray(l.check) || l.check.length !== 5) errors.push(at + ": check must list exactly 5 question ids.");
      return l;
    }).filter(Boolean);

    return { ok: errors.length === 0, errors: errors, questions: qs, lessons: ls };
  }

  SN.content = {
    allQuestions: allQuestions, allLessons: allLessons, questionById: questionById, lessonById: lessonById,
    questionsBySubject: questionsBySubject, lessonsBySubject: lessonsBySubject,
    topicsForSubject: topicsForSubject, lessonForTopic: lessonForTopic, counts: counts, parseImport: parseImport
  };
})(window.SN);
