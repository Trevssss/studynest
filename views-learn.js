/* Flashcards with simple spaced repetition. */
window.SN = window.SN || {};

(function (SN) {
  "use strict";
  var D = SN.data, I = SN.icons, A = SN.anim, S = SN.store, esc = SN.esc;
  var icon = I.icon;

  var fc = { deckId: null, index: 0, flipped: false, done: false };
  var creating = false, form = { title: "", subject: "math", cards: [{ front: "", back: "" }] };
  var keyHandler = null;

  function allDecks() { return D.decks.concat(S.get("myDecks") || []); }
  function currentDeck() { return allDecks().filter(function (d) { return d.id === fc.deckId; })[0]; }
  function resetSession() { fc = { deckId: null, index: 0, flipped: false, done: false }; }

  function deckList() {
    var decks = allDecks();
    return '<section class="page-enter">' +
      '<div class="page-head"><div style="display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap"><div>' +
        '<div class="eyebrow">Remember more</div><h1>Flashcards</h1><p>Ready-made decks and your own. Rate each card so the hard ones come back sooner.</p></div>' +
        '<button class="btn btn--primary" data-fc-create>' + icon("plus", 16) + ' Create deck</button></div></div>' +
      '<div class="notice">' + icon("info", 20) + '<div><b>Sample decks.</b> Ready-made decks are demo content. Cards you create stay on this device.</div></div>' +
      '<div class="card-grid" style="margin-top:20px">' + decks.map(function (d) {
        var due = 0, now = Date.now();
        d.cards.forEach(function (c, i) { var r = S.get("reviews")[d.id + ":" + i]; if (!r || r.due <= now) due++; });
        var subj = D.subjectById(d.subjectId) || {};
        return '<article class="card deck-card reveal" data-deck="' + d.id + '" tabindex="0" role="button" aria-label="Study ' + esc(d.title) + '">' +
          '<div class="deck-card__cover">' + icon(subj.icon || "cards", 64) + '</div>' +
          '<div class="card--pad" style="padding:16px"><div style="display:flex;justify-content:space-between;align-items:center">' +
            '<span class="chip ' + (d.sample ? "chip--sample" : "chip--verified") + '">' + (d.sample ? "Sample" : "My deck") + '</span>' + (due ? '<span class="chip chip--explain">' + due + ' due</span>' : '') + '</div>' +
            '<h3 style="margin:12px 0 6px">' + esc(d.title) + '</h3><p class="muted" style="font-size:13px">' + esc(d.description) + '</p>' +
            '<div class="note-card__meta"><span>' + esc(D.subjectName(d.subjectId)) + '</span><span>' + d.cards.length + ' cards</span></div></div></article>';
      }).join("") + '</div></section>';
  }

  function createForm() {
    return '<section class="page-enter" style="max-width:720px">' +
      '<div class="page-head"><div class="eyebrow">Your deck</div><h1>Create flashcards</h1><p>Keep the front short. Put one idea on the back.</p></div>' +
      '<div class="card card--pad"><div class="field"><label>Deck title</label><input id="fc-title" type="text" placeholder="e.g. Organic chemistry reactions" value="' + esc(form.title) + '"></div>' +
        '<div class="field"><label>Subject</label><select id="fc-subject">' + D.subjects.map(function (s) { return '<option value="' + s.id + '" ' + (form.subject === s.id ? "selected" : "") + '>' + esc(s.name) + '</option>'; }).join("") + '</select></div>' +
        '<div class="eyebrow" style="margin:24px 0 8px">Cards</div>' +
        form.cards.map(function (c, i) {
          return '<div class="card card--pad" style="margin-bottom:12px;box-shadow:none"><div class="card__title"><h4>Card ' + (i + 1) + '</h4>' +
            (form.cards.length > 1 ? '<button class="btn btn--ghost btn--sm" data-fc-remove="' + i + '" aria-label="Remove card">' + icon("trash", 14) + '</button>' : '') + '</div>' +
            '<div class="field"><label>Front</label><input data-front="' + i + '" type="text" value="' + esc(c.front) + '" placeholder="Question or term"></div>' +
            '<div class="field"><label>Back</label><input data-back="' + i + '" type="text" value="' + esc(c.back) + '" placeholder="Answer or meaning"></div></div>';
        }).join("") +
        '<div class="btn-row"><button class="btn btn--secondary" data-fc-add-card>' + icon("plus", 16) + ' Add card</button>' +
          '<button class="btn btn--primary" data-fc-save>Save deck</button><button class="btn btn--ghost" data-fc-cancel>Cancel</button></div>' +
      '</div></section>';
  }

  function studyView() {
    var d = currentDeck();
    if (!d) return deckList();
    var card = d.cards[fc.index];
    var key = d.id + ":" + fc.index;
    var r = S.get("reviews")[key];
    var dueText = r && r.interval ? "Next review in " + r.interval + " day" + (r.interval === 1 ? "" : "s") : "New card";
    if (fc.done) {
      return '<section class="page-enter" style="max-width:560px;margin:0 auto;text-align:center">' +
        '<div class="card card--pad"><div style="width:90px;margin:0 auto 16px;color:var(--gold-deep)">' + icon("award", 72) + '</div>' +
        '<h2>Session complete</h2><p class="muted">You reviewed ' + d.cards.length + ' cards from ' + esc(d.title) + '.</p>' +
        '<button class="btn btn--primary" data-fc-home>Back to decks</button></div></section>';
    }
    return '<section class="page-enter">' +
      '<div class="study-head"><div><div class="eyebrow">' + esc(d.title) + '</div><div class="muted" style="font-size:13px">Card ' + (fc.index + 1) + ' of ' + d.cards.length + ' · ' + dueText + '</div></div>' +
        '<button class="btn btn--secondary btn--sm" data-fc-exit>' + icon("x", 16) + ' Exit</button></div>' +
      '<div class="flashcard-scene"><div class="flashcard ' + (fc.flipped ? "flipped" : "") + '" id="flashcard" tabindex="0" role="button" aria-label="Flip card">' +
        '<div class="flashcard-face front"><span class="side-label">Front · tap to flip</span><span class="card-text">' + esc(card.front) + '</span></div>' +
        '<div class="flashcard-face back"><span class="side-label">Back</span><span class="card-text" style="font-size:24px">' + esc(card.back) + '</span></div>' +
      '</div></div>' +
      (fc.flipped ? '<div class="rating-row">' +
        '<button class="again" data-rate="again">Again<small>&lt; 1 day</small></button>' +
        '<button class="good" data-rate="good">Good<small>' + (r && r.interval ? r.interval + " days" : "1 day") + '</small></button>' +
        '<button class="easy" data-rate="easy">Easy<small>' + (r && r.interval ? (r.interval + 2) + " days" : "3 days") + '</small></button>' +
        '</div>' : '<p class="faint" style="text-align:center;margin-top:24px;font-size:13px">Tap the card or press Space to reveal the answer</p>') +
      '</section>';
  }

  var flashView = {
    title: function () { return "Flashcards"; },
    enter: function () { if (keyHandler) { document.removeEventListener("keydown", keyHandler); keyHandler = null; } },
    render: function () {
      if (creating) return createForm();
      if (fc.deckId) return studyView();
      return deckList();
    },
    mount: function (root) {
      if (creating) {
        function collect() {
          form.title = root.querySelector("#fc-title").value.trim();
          form.subject = root.querySelector("#fc-subject").value;
          form.cards = Array.prototype.map.call(root.querySelectorAll("[data-front]"), function (el, i) {
            return { front: el.value.trim(), back: root.querySelector('[data-back="' + i + '"]').value.trim() };
          });
        }
        root.querySelector("[data-fc-add-card]").addEventListener("click", function () { collect(); form.cards.push({ front: "", back: "" }); SN.rerender(); });
        root.querySelectorAll("[data-fc-remove]").forEach(function (b) {
          b.addEventListener("click", function () { collect(); form.cards.splice(Number(b.getAttribute("data-fc-remove")), 1); SN.rerender(); });
        });
        root.querySelector("[data-fc-save]").addEventListener("click", function () {
          collect();
          if (!form.title || form.cards.some(function (c) { return !c.front || !c.back; })) { A.toast("Add a title and fill in both sides of every card.", "bad"); return; }
          S.upsertDeck({ id: "my-" + Date.now(), title: form.title, subjectId: form.subject, description: "Your deck", sample: false, icon: "cards", cards: form.cards });
          form = { title: "", subject: "math", cards: [{ front: "", back: "" }] };
          creating = false; A.toast("Deck saved"); SN.rerender();
        });
        root.querySelector("[data-fc-cancel]").addEventListener("click", function () { creating = false; SN.rerender(); });
        return;
      }
      if (fc.deckId) {
        var d = currentDeck();
        if (!d) { resetSession(); SN.rerender(); return; }
        var card = root.querySelector("#flashcard");
        function flip() { fc.flipped = !fc.flipped; if (fc.flipped) SN.rerender(); else if (card) card.classList.remove("flipped"); }
        if (card) {
          card.classList.toggle("flipped", fc.flipped);
          card.addEventListener("click", flip);
        }
        root.querySelectorAll("[data-rate]").forEach(function (b) {
          b.addEventListener("click", function () {
            S.gradeCard(d.id + ":" + fc.index, b.getAttribute("data-rate"));
            A.toast(b.getAttribute("data-rate") === "again" ? "We will show this one again soon" : "Saved to your review schedule");
            fc.index++; fc.flipped = false;
            if (fc.index >= d.cards.length) fc.done = true;
            SN.rerender();
          });
        });
        var home = root.querySelector("[data-fc-home]"), exit = root.querySelector("[data-fc-exit]");
        [home, exit].forEach(function (b) { if (b) b.addEventListener("click", function () { resetSession(); SN.rerender(); }); });
        keyHandler = function (e) {
          if (e.code === "Space" && root.querySelector("#flashcard")) { e.preventDefault(); fc.flipped = !fc.flipped; SN.rerender(); }
        };
        document.addEventListener("keydown", keyHandler);
        SN.addCleanup(function () { if (keyHandler) { document.removeEventListener("keydown", keyHandler); keyHandler = null; } });
        return;
      }
      root.querySelector("[data-fc-create]").addEventListener("click", function () { creating = true; SN.rerender(); });
      root.querySelectorAll("[data-deck]").forEach(function (el) {
        function open() { fc = { deckId: el.getAttribute("data-deck"), index: 0, flipped: false, done: false }; SN.rerender(); }
        el.addEventListener("click", open);
        el.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
      });
    }
  };

  SN.views = SN.views || {};
  SN.views.flashcards = flashView;
})(window.SN);
