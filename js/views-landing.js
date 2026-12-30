/* Landing page: a scroll story around the nest. Transform/opacity only,
   no scroll hijacking, static for reduced motion. */
window.SN = window.SN || {};

(function (SN) {
  "use strict";
  var I = SN.icons, D = SN.data, esc = SN.esc;
  var icon = I.icon;

  function nestVisual() {
    function twig(i, d) { return '<path class="twig" data-min="' + i + '" d="' + d + '" style="--i:' + i + '"/>'; }
    return '<div class="story-visual" data-stage="1" aria-hidden="true">' +
      '<svg viewBox="0 0 460 380" class="story-nest">' +
        '<defs><linearGradient id="landSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:#f6e7c8"/><stop offset="1" style="stop-color:#f3d9a8"/></linearGradient></defs>' +
        '<circle class="story-sun" cx="356" cy="88" r="54" fill="var(--gold)" opacity=".32"/>' +
        '<g class="story-window"><rect x="296" y="46" width="112" height="132" rx="4" fill="url(#landSky)"/>' +
          '<path d="M296 46h112v132H296zM352 46v132M296 112h112" fill="none" stroke="var(--ink)" stroke-width="2"/>' +
          '<circle cx="382" cy="82" r="13" fill="var(--gold)" stroke="var(--gold-deep)" stroke-width="1.5"/></g>' +
        '<path class="story-desk" d="M40 320h380" stroke="var(--ink)" stroke-width="2"/>' +
        '<ellipse class="story-shadow" cx="228" cy="316" rx="132" ry="16" fill="var(--ink)" opacity=".08"/>' +
        '<g class="loose-twigs">' +
          '<path d="M84 340c26-8 44-24 50-44" stroke="var(--ink-soft)" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
          '<path d="M356 348c-18-10-28-24-30-40" stroke="var(--ink-soft)" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
          '<path d="M320 360c-8-16-6-30 4-42" stroke="var(--vermilion)" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
        '</g>' +
        '<path class="nest-bowl" d="M96 252c0 46 48 78 132 78s132-32 132-78c0-18-52-32-132-32s-132 14-132 32Z" fill="var(--surface)" stroke="var(--ink)" stroke-width="2"/>' +
        '<g class="nest-twigs">' +
          twig(0, "M92 274C160 254 300 254 364 276") + twig(1, "M100 260C176 240 288 240 356 262") +
          twig(2, "M110 246C186 226 274 226 348 248") + twig(3, "M120 234C182 216 292 218 336 236") +
          twig(4, "M86 288C166 306 310 306 370 286") + twig(5, "M100 300C180 318 300 316 358 298") +
          twig(6, "M128 312C196 328 276 326 330 310") + twig(7, "M152 322C210 336 262 334 306 320") +
          twig(8, "M108 268C180 280 290 280 352 266") + twig(9, "M118 282C190 294 300 292 360 278") +
        '</g>' +
        '<g class="story-eggs"><ellipse cx="200" cy="262" rx="15" ry="18"/><ellipse cx="230" cy="258" rx="15" ry="18"/><ellipse cx="258" cy="264" rx="15" ry="18"/></g>' +
        '<g class="story-chips">' +
          '<g class="subject-chip" transform="translate(24 96)"><rect width="124" height="34" rx="17"/><text x="14" y="22">English · core</text></g>' +
          '<g class="subject-chip" transform="translate(8 142)"><rect width="118" height="34" rx="17"/><text x="14" y="22">Biology</text></g>' +
          '<g class="subject-chip" transform="translate(30 188)"><rect width="128" height="34" rx="17"/><text x="14" y="22">Chemistry</text></g>' +
          '<g class="subject-chip" transform="translate(6 234)"><rect width="118" height="34" rx="17"/><text x="14" y="22">Physics</text></g>' +
        '</g>' +
        '<g class="story-paper" transform="translate(296 196)">' +
          '<rect width="140" height="104" rx="6" fill="var(--surface)" stroke="var(--ink)" stroke-width="2"/>' +
          '<path d="M16 22h72M16 38h100M16 54h88" stroke="var(--rule-strong)" stroke-width="5" stroke-linecap="round"/>' +
          '<g class="paper-ticks"><path d="m16 74 7 7 12-14" fill="none" stroke="var(--teal)" stroke-width="3"/><path d="m46 74 7 7 12-14" fill="none" stroke="var(--teal)" stroke-width="3"/>' +
            '<path d="m80 76 12 12M92 76l-12 12" fill="none" stroke="var(--vermilion)" stroke-width="3"/></g>' +
        '</g>' +
        '<g class="story-ring" transform="translate(330 120)">' +
          '<circle r="34" fill="none" stroke="var(--rule)" stroke-width="7"/>' +
          '<circle class="ring-bar" r="34" fill="none" stroke="var(--teal)" stroke-width="7" stroke-linecap="round" stroke-dasharray="214" stroke-dashoffset="214" transform="rotate(-90)"/>' +
          '<text y="5" text-anchor="middle" class="ring-text">25:00</text>' +
        '</g>' +
      '</svg>' +
      '<div class="story-stage-note"><span class="chip">Stage</span> <b data-stage-label>1</b> / 5</div>' +
    '</div>';
  }

  function step(n, eyebrow, title, body, extra) {
    return '<section class="story-step" data-story="' + n + '" data-stage="' + n + '">' +
      '<div class="eyebrow">' + eyebrow + '</div><h2>' + title + '</h2><p>' + body + '</p>' + (extra || "") + '</section>';
  }

  var landing = {
    title: function () { return "Study with a plan"; },
    render: function () {
      return '<div class="landing page-enter">' +
        '<header class="landing-nav">' +
          '<a class="rail__brand" href="#/" style="padding:0">' + SN.brandMark(34) + '<span class="brand-name">Study<span>Nest</span></span></a>' +
          '<nav class="landing-nav__links" aria-label="Site">' +
            '<a href="#/privacy">Privacy</a><a href="#/terms">Terms</a><a href="#/contact">Contact</a>' +
            '<button class="btn btn--icon" data-theme-toggle aria-label="Toggle dark mode"></button>' +
            '<a class="btn btn--primary btn--sm" href="#/onboarding">Start free</a>' +
          '</nav>' +
        '</header>' +
        '<div class="story">' +
          nestVisual() +
          '<div class="story-steps">' +
            step(1, "For Nigerian students", 'Less scrambling.<br><em>More knowing.</em>',
              'You are aiming for a course. StudyNest starts there: your target exam, your course, the four UTME subjects that go with it.',
              '<div class="btn-row" style="margin-top:20px"><a class="btn btn--primary" href="#/onboarding">Get started ' + icon("right", 16) + '</a>' +
              '<button class="btn btn--secondary" data-demo>Explore the demo</button></div>' +
              '<p class="faint" style="font-size:12px;margin-top:16px">WAEC · NECO · JAMB UTME · Post-UTME</p>') +
            step(2, "One", 'Loose twigs become<br>your four subjects.',
              'Pick a career path and StudyNest suggests English plus three subjects. Every combination is marked until you confirm it in the JAMB brochure. Change any subject yourself.',
              '<div class="subject-chips">' + ["Medicine", "Engineering", "Law", "Accounting", "Economics", "Computer Science"].map(function (c) { return '<span class="chip">' + esc(c) + '</span>'; }).join("") + '</div>') +
            step(3, "Two", 'A test paper<br>fills itself in.',
              'Practice with instant explanations, drill a topic under a clock, or sit a CBT-style mock with question grid, flags and auto-save. Every wrong answer is explained afterwards.',
              '<ul class="story-list"><li>' + icon("check", 16) + ' Practice mode with explanations</li><li>' + icon("check", 16) + ' Topic tests you configure</li><li>' + icon("check", 16) + ' JAMB mock scored out of 400</li></ul>') +
            step(4, "Three", 'The timer runs.<br>The nest closes.',
              'Pomodoro, deep work or your own lengths. Pick a subject, keep a streak, and the nest gains a twig as you go. Rain, library hum, crickets or brown noise if you like.',
              '<div class="btn-row"><a class="btn btn--secondary" href="#/timer">See the timer ' + icon("right", 16) + '</a></div>') +
            step(5, "Four", 'Start studying.',
              'No account needed for the basics. Your notes, highlights and progress stay on this device.',
              '<div class="btn-row" style="margin-top:16px"><a class="btn btn--primary" href="#/onboarding">Build my study space ' + icon("right", 16) + '</a></div>') +
          '</div>' +
        '</div>' +
        '<footer class="landing-foot">' +
          '<div>' + SN.brandMark(26) + ' <b>StudyNest</b></div>' +
          '<p class="faint" style="font-size:12px;max-width:60ch">' + esc(SN.config.disclaimer) + ' Practice questions are written by StudyNest and labelled as such.</p>' +
          '<div class="landing-foot__links"><a href="#/privacy">Privacy</a><a href="#/terms">Terms</a><a href="#/contact">Contact</a></div>' +
        '</footer>' +
      '</div>';
    },
    mount: function (root) {
      var visual = root.querySelector(".story-visual");
      var steps = root.querySelectorAll(".story-step");
      var label = root.querySelector("[data-stage-label]");
      if (visual && steps.length) {
        if (!("IntersectionObserver" in window)) {
          visual.setAttribute("data-stage", "5");
        } else {
          var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) {
              if (e.isIntersecting) {
                var stage = e.target.getAttribute("data-stage");
                visual.setAttribute("data-stage", stage);
                if (label) label.textContent = stage;
              }
            });
          }, { rootMargin: "-42% 0px -42% 0px", threshold: 0 });
          steps.forEach(function (s) { io.observe(s); });
          SN.addCleanup(function () { io.disconnect(); });
        }
      }
      var demo = root.querySelector("[data-demo]");
      if (demo) demo.addEventListener("click", function () {
        SN.store.set("profile", SN.demoProfile());
        location.hash = "#/dashboard";
      });
    }
  };

  SN.views = SN.views || {};
  SN.views.home = landing;
})(window.SN);
