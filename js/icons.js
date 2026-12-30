/* Custom line icons and illustrations. No icon font, no stock imagery. */
window.SN = window.SN || {};

(function (SN) {
  "use strict";

  function wrap(body, size, extra) {
    return '<svg viewBox="0 0 24 24" width="' + (size || 20) + '" height="' + (size || 20) +
      '" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (extra || "") + ">" + body + "</svg>";
  }

  var paths = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V21h13V9.5"/><path d="M9.5 21v-6h5v6"/>',
    notes: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4"/><path d="M9 11h7M9 15h7"/>',
    questions: '<circle cx="12" cy="12" r="9"/><path d="M9.7 9a2.4 2.4 0 1 1 3.3 2.2c-.8.4-1 1-1 1.8v.3"/><path d="M12 17h.01"/>',
    quiz: '<path d="M4 5.5h16v13H4z"/><path d="M8 10h8M8 14h5"/><path d="M4 9.5 2.5 8M20 9.5 21.5 8"/>',
    cards: '<rect x="3" y="6" width="13" height="15" rx="2"/><path d="M8 3h10a2 2 0 0 1 2 2v12"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 4 4"/>',
    sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2v2.2M12 19.8V22M2 12h2.2M19.8 12H22M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M19.1 4.9l-1.6 1.6M6.5 17.5l-1.6 1.6"/>',
    moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z"/>',
    flame: '<path d="M12 22c4 0 6.5-2.7 6.5-6.2 0-2.6-1.5-4.4-2.6-5.8-.4 2-1.6 2.8-2.4 2.8.4-3.2-1.2-6.4-4.3-8.8.4 3.4-1.6 5.3-2.7 7.3C5.7 13 5.5 14.2 5.5 16c0 3.5 2.5 6 6.5 6Z"/><path d="M12 22c1.9 0 3-1.3 3-3 0-1.4-1-2.3-1.7-3-.2 1.1-.8 1.5-1.3 1.5.2-1.6-.5-3.1-2-4.3.1 1.8-.8 2.8-1.3 3.8-.4.8-.5 1.4-.5 2 0 1.7 1.1 3 3.8 3Z"/>',
    bookmark: '<path d="M6.5 3.5h11v17L12 16.7l-5.5 3.8z"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
    x: '<path d="M6 6 18 18M18 6 6 18"/>',
    right: '<path d="m9 5 7 7-7 7"/>',
    left: '<path d="m15 5-7 7 7 7"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.3l3.4 2"/>',
    flag: '<path d="M5 21V4"/><path d="M5 5h12l-2 3.5L17 12H5"/>',
    download: '<path d="M12 3v12"/><path d="m7.5 11 4.5 4.5 4.5-4.5"/><path d="M4 20h16"/>',
    spark: '<path d="M12 2.5 13.8 9l6.2 2-6.2 2-1.8 6.5L10.2 13 4 11l6.2-2z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    trash: '<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/><path d="M10 11v5M14 11v5"/>',
    alert: '<path d="M12 3.5 21 19H3z"/><path d="M12 9v4.5M12 16h.01"/>',
    verified: '<path d="m12 2.8 2.3 1.5 2.7-.2.9 2.5 2.2 1.6-.9 2.6.9 2.6-2.2 1.6-.9 2.5-2.7-.2L12 22l-2.3-1.5-2.7.2-.9-2.5-2.2-1.6.9-2.6-.9-2.6 2.2-1.6.9-2.5 2.7.2z"/><path d="m8.6 12.2 2.3 2.3 4.5-4.7"/>',
    chart: '<path d="M4 20V4M4 20h17"/><path d="m7 16 4-5 3 2 5-7"/>',
    math: '<path d="M4 6h6M7 3v6M14 5h6M14 9h6M14 13h6M14 17h6"/><path d="m4 14 5 6M9 14l-5 6"/>',
    book: '<path d="M4 4.5C7 3 9.5 3.4 12 5.2 14.5 3.4 17 3 20 4.5v15c-3-1.5-5.5-1.1-8 .7-2.5-1.8-5-2.2-8-.7z"/><path d="M12 5.2v15"/>',
    atom: '<circle cx="12" cy="12" r="1.6"/><ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(30 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(-30 12 12)"/>',
    flask: '<path d="M9 3h6M10 3v6L4.8 18a2 2 0 0 0 1.8 3h10.8a2 2 0 0 0 1.8-3L14 9V3"/><path d="M7.5 15h9"/>',
    leaf: '<path d="M20 4C10 4 5 8 5 14a5 5 0 0 0 5 5c6 0 10-5 10-15Z"/><path d="M5 20c3-4 6-7 10-9"/>',
    people: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5"/><path d="M16 6.5a3 3 0 0 1 0 5.8M17 14.8c2.4.5 4 2.4 4 5.2"/>',
    lamp: '<path d="M7 4h6l3 7H4z"/><path d="M10 11v7M7 21h6"/>',
    pencil: '<path d="m4 20 1-4L16 5l3 3L8 19z"/><path d="m14 7 3 3M5 16l3 3"/>',
    timer: '<circle cx="12" cy="13" r="8"/><path d="M12 13V8M9 2h6M18 6l2-2"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4"/>',
    star: '<path d="m12 3 2.6 5.6 6.1.8-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.4l6.1-.8z"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2.5 6.5"/><path d="M20 4v7h-7"/>',
    play: '<path d="M8 5.5v13l11-6.5z"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9C9.5 18.4 8.3 15.4 8.3 12S9.5 5.6 12 3Z"/>',
    filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    user: '<circle cx="12" cy="8" r="3.5"/><path d="M5 21c0-3.6 3.1-6 7-6s7 2.4 7 6"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    upload: '<path d="M12 16V4"/><path d="m7.5 8.5 4.5-4.5 4.5 4.5"/><path d="M4 20h16"/>',
    message: '<path d="M4 5h16v11H8l-4 4z"/>',
    print: '<path d="M7 8V3h10v5M7 17H5a2 2 0 0 1-2-2v-4a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v4a2 2 0 0 1-2 2h-2"/><path d="M7 14h10v7H7z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    award: '<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 7 5-3 5 3-1.5-7"/>',
    landmark: '<path d="M3 21h18M5 21V10M9 21V10M15 21V10M19 21V10"/><path d="m12 3 8 6H4z"/>',
    quote: '<path d="M9 7H5.5A2.5 2.5 0 0 0 3 9.5v3A2.5 2.5 0 0 0 5.5 15H9V7Z"/><path d="M21 7h-3.5A2.5 2.5 0 0 0 15 9.5v3a2.5 2.5 0 0 0 2.5 2.5H21V7Z"/><path d="M9 15c0 2-1 3.5-3 4M21 15c0 2-1 3.5-3 4"/>',
    coins: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>',
    cross: '<path d="M12 3v18M6.5 9h11"/>',
    mosque: '<path d="M3 21h18M5 21v-8c0-2 2-3 2-5 0-1.2 1-2 2-2h6c1 0 2 .8 2 2 0 2 2 3 2 5v8"/><path d="M12 6V3M10 21v-5a2 2 0 0 1 4 0v5"/>',
    sprout: '<path d="M12 21v-8"/><path d="M12 13C6 13 4 9 4 5c4 0 8 2 8 8Z"/><path d="M12 10c5 0 8-3 8-7-5 0-8 2-8 7Z"/>',
    speaker: '<path d="M4 9.5h3L12 5v14l-5-4.5H4z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"/>',
    monitor: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20h8M12 16v4"/>',
    music: '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18c1.6 0 2-1 2-2 0-2 1-2 3-2h1a3 3 0 0 0 3-3c0-5-4-9-9-9Z"/><circle cx="8" cy="10" r="1"/><circle cx="12" cy="8" r="1"/><circle cx="16" cy="10" r="1"/>',
    heart: '<path d="M12 20s-7-4.4-7-9.5A4 4 0 0 1 12 7a4 4 0 0 1 7 3.5C19 15.6 12 20 12 20Z"/>',
    megaphone: '<path d="M3 11v2l8 3V8z"/><path d="M11 8 21 4v16l-10-4"/><path d="M6 16v4h4v-2.5"/>',
    shield: '<path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6z"/><path d="m9 12 2 2 4-4"/>'
  };

  var icons = {};
  Object.keys(paths).forEach(function (k) { icons[k] = function (size, extra) { return wrap(paths[k], size, extra); }; });

  /* Hero illustration: a study desk, drawn rather than generated. */
  var hero = [
    '<svg viewBox="0 0 520 420" class="hero-ill" role="img" aria-label="A desk with stacked books, an open notebook, a lamp and a plant">',
    '<circle class="ill-fill-gold ill-pulse" cx="392" cy="88" r="62" stroke="none" opacity=".5"/>',
    '<path class="ill-base ill-delay-1" d="M72 92h108M72 108h72" stroke="var(--rule-strong)"/>',
    '<path class="ill-base ill-dash" d="M64 140h58" stroke="var(--vermilion)"/>',
    '<g class="ill-float">',
    '<path class="ill-base ill-fill-paper" d="M356 120 442 96l-8 34-78 20z"/>',
    '<path class="ill-base" d="m356 120 35 17 51-41M391 137l-33 13"/>',
    '</g>',
    '<g class="ill-float-slow">',
    '<path class="ill-base ill-fill-paper" d="M96 250h150l-10 74H84z"/>',
    '<path class="ill-base" d="M108 268h122M108 284h96M108 300h112" stroke="var(--rule-strong)"/>',
    '<path class="ill-base ill-fill-vermilion" d="m210 246 34-12 6 16-34 12z"/>',
    '<path class="ill-base" d="m218 250 22-8"/>',
    '</g>',
    '<g transform="translate(262 232)">',
    '<path class="ill-base ill-fill-teal" d="M0 68h96v12H0z"/>',
    '<path class="ill-base ill-fill-paper" d="M4 56h88v12H4z"/>',
    '<path class="ill-base ill-fill-vermilion" d="M8 44h80v12H8z"/>',
    '<path class="ill-base" d="M20 44V32M76 44V32" stroke="var(--rule-strong)"/>',
    '</g>',
    '<g transform="translate(402 176)">',
    '<path class="ill-base ill-fill-paper" d="M-34 156h68v10h-68z"/>',
    '<path class="ill-base" d="M0 156V88"/><path class="ill-base" d="M0 88-26 42"/>',
    '<path class="ill-base ill-fill-gold" d="M-50 30h48l14 22h-74z"/>',
    '<path class="ill-base" d="M-42 52-58 92h64l-16-40" stroke="var(--gold-deep)" opacity=".6"/>',
    '<path class="ill-flicker ill-fill-gold" d="M-26 22c12 0 18 8 18 16s-8 12-18 12-18-4-18-12 6-16 18-16Z" stroke="var(--gold-deep)" opacity=".9"/>',
    '</g>',
    '<g transform="translate(336 262)" class="ill-sway">',
    '<path class="ill-base ill-fill-vermilion" d="M-16 78h32l-5 34h-22z"/>',
    '<path class="ill-base" d="M0 78V34"/>',
    '<path class="ill-base ill-fill-teal" d="M0 56C-30 54-40 34-38 18c20 2 36 14 38 38Z"/>',
    '<path class="ill-base ill-fill-teal" d="M2 48C30 44 40 26 38 8 18 10 4 24 2 48Z"/>',
    '</g>',
    '<path class="ill-base" d="M40 336h440" stroke-width="2"/>',
    '<path class="ill-base" d="M68 336v58M452 336v58" stroke="var(--rule-strong)"/>',
    '<g class="ill-float-slow" transform="translate(80 16)">',
    '<path class="ill-base" d="m330 44 4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" stroke="var(--gold-deep)"/>',
    '</g>',
    '<circle class="ill-fill-vermilion" cx="128" cy="60" r="4" stroke="none"/>',
    '<circle class="ill-fill-teal" cx="470" cy="220" r="5" stroke="none" opacity=".7"/>',
    '</svg>'
  ].join("");

  var deskSmall = [
    '<svg viewBox="0 0 200 150" role="img" aria-label="Books and a pencil on a desk">',
    '<path class="ill-base ill-fill-paper" d="M28 92h92v12H28z"/>',
    '<path class="ill-base ill-fill-teal" d="M34 80h80v12H34z"/>',
    '<path class="ill-base ill-fill-vermilion" d="M40 68h68v12H40z"/>',
    '<path class="ill-base ill-fill-paper" d="M108 62 154 44l6 12-46 18z"/>',
    '<path class="ill-base" d="m116 66 32-12M22 104h150"/>',
    '<path class="ill-base ill-dash" d="M22 70h18" stroke="var(--teal)"/>',
    '</svg>'
  ].join("");

  var diagrams = {
    parabola: [
      '<svg viewBox="0 0 400 180" role="img" aria-label="Parabola with two roots">',
      '<path class="ill-base" d="M20 90h360M200 12v156" stroke="var(--rule-strong)"/>',
      '<path class="ill-base ill-draw" style="--len:520" d="M70 20C110 150 290 150 330 20" stroke="var(--vermilion)" stroke-width="2.4" fill="none"/>',
      '<circle class="ill-fill-teal" cx="130" cy="90" r="5" stroke="none"/><circle class="ill-fill-teal" cx="270" cy="90" r="5" stroke="none"/>',
      '<text x="122" y="112" fill="currentColor" font-size="12">root 1</text><text x="258" y="112" fill="currentColor" font-size="12">root 2</text>',
      '</svg>'
    ].join(""),
    triangle: [
      '<svg viewBox="0 0 360 180" role="img" aria-label="Right angled triangle with sides labelled">',
      '<path class="ill-base ill-draw" style="--len:420" d="M60 150 300 150 60 30Z" stroke-width="2"/>',
      '<path class="ill-base" d="M60 138h12v12" stroke="var(--rule-strong)"/>',
      '<text x="170" y="170" fill="currentColor" font-size="13">adjacent</text>',
      '<text x="30" y="96" fill="currentColor" font-size="13">opposite</text>',
      '<text x="176" y="80" fill="var(--vermilion)" font-size="13">hypotenuse</text>',
      '<text x="70" y="150" fill="currentColor" font-size="12">θ</text>',
      '</svg>'
    ].join(""),
    motion: [
      '<svg viewBox="0 0 400 180" role="img" aria-label="Distance time graph with a constant gradient">',
      '<path class="ill-base" d="M40 150h340M40 150V16" stroke="var(--rule-strong)"/>',
      '<path class="ill-base ill-draw" style="--len:420" d="M40 150 300 40" stroke="var(--teal)" stroke-width="2.4"/>',
      '<path class="ill-base ill-dash" d="M170 95h130" stroke="var(--gold-deep)"/>',
      '<text x="316" y="98" fill="currentColor" font-size="12">Δ distance</text>',
      '<text x="160" y="170" fill="currentColor" font-size="12">Δ time</text>',
      '<text x="304" y="34" fill="var(--teal)" font-size="12">gradient = speed</text>',
      '</svg>'
    ].join(""),
    wave: [
      '<svg viewBox="0 0 400 180" role="img" aria-label="Transverse wave with wavelength and amplitude">',
      '<path class="ill-base" d="M20 90h360" stroke="var(--rule-strong)"/>',
      '<path class="ill-base ill-draw" style="--len:640" d="M20 90q45-70 90 0t90 0 90 0 90 0" stroke="var(--teal)" stroke-width="2.4" fill="none"/>',
      '<path class="ill-base" d="M110 90V46M200 90v-44" stroke="var(--vermilion)"/>',
      '<path class="ill-base" d="m104 52 6-6 6 6" stroke="var(--vermilion)"/>',
      '<text x="140" y="38" fill="var(--vermilion)" font-size="12">amplitude</text>',
      '<text x="142" y="110" fill="currentColor" font-size="12">λ (wavelength)</text>',
      '</svg>'
    ].join(""),
    cell: [
      '<svg viewBox="0 0 400 200" role="img" aria-label="Plant cell with nucleus and chloroplasts">',
      '<rect class="ill-base ill-fill-paper" x="70" y="20" width="260" height="160" rx="14" stroke-width="2.4"/>',
      '<rect class="ill-base" x="80" y="30" width="240" height="140" rx="10" stroke="var(--rule-strong)"/>',
      '<circle class="ill-base ill-fill-vermilion" cx="180" cy="100" r="30"/>',
      '<circle class="ill-base" cx="180" cy="100" r="8" stroke="var(--rule-strong)"/>',
      '<path class="ill-base ill-fill-teal" d="M255 60c22 0 30 14 24 26-18 2-30-10-24-26Z"/>',
      '<path class="ill-base ill-fill-teal" d="M262 128c22 0 30 14 24 26-18 2-30-10-24-26Z"/>',
      '<rect class="ill-base ill-fill-gold" x="105" y="130" width="42" height="24" rx="8"/>',
      '<text x="150" y="105" fill="var(--vermilion)" font-size="12">nucleus</text>',
      '<text x="232" y="54" fill="var(--teal)" font-size="12">chloroplast</text>',
      '<text x="84" y="24" fill="currentColor" font-size="12">cell wall</text>',
      '</svg>'
    ].join(""),
    leaf: [
      '<svg viewBox="0 0 400 180" role="img" aria-label="Inputs and outputs of photosynthesis">',
      '<path class="ill-base ill-fill-teal" d="M200 24c70 0 110 30 110 66s-46 66-110 66S90 126 90 90s40-66 110-66Z"/>',
      '<path class="ill-base" d="M200 156V24M200 90l72-30M200 90l-72-30"/>',
      '<text x="26" y="40" fill="currentColor" font-size="12">CO₂</text>',
      '<text x="26" y="60" fill="currentColor" font-size="12">H₂O</text>',
      '<text x="336" y="40" fill="var(--teal)" font-size="12">O₂</text>',
      '<text x="320" y="60" fill="var(--vermilion)" font-size="12">glucose</text>',
      '<text x="150" y="14" fill="var(--gold-deep)" font-size="12">sunlight</text>',
      '</svg>'
    ].join(""),
    chart: [
      '<svg viewBox="0 0 400 180" role="img" aria-label="Demand and supply curves meeting at equilibrium">',
      '<path class="ill-base" d="M40 150h340M40 150V16" stroke="var(--rule-strong)"/>',
      '<path class="ill-base ill-draw" style="--len:300" d="M60 34 340 140" stroke="var(--teal)" stroke-width="2.4"/>',
      '<path class="ill-base ill-draw" style="--len:300" d="M60 140 340 34" stroke="var(--vermilion)" stroke-width="2.4"/>',
      '<circle class="ill-fill-gold" cx="200" cy="87" r="6" stroke="none"/>',
      '<text x="212" y="82" fill="currentColor" font-size="12">equilibrium</text>',
      '</svg>'
    ].join("")
  };

  var subjectIcons = {
    math: "math", book: "book", atom: "atom", flask: "flask", leaf: "leaf", chart: "chart", people: "people"
  };

  /* Presentation attributes don't reliably resolve CSS variables in every browser,
     so convert them to inline styles (merging with any existing style attribute). */
  function normalize(svg) {
    return svg.replace(/<[^>]+>/g, function (tag) {
      var decl = [];
      tag = tag.replace(/\s(stroke|fill)="(var\(--[\w-]+\)|none)"/g, function (_, prop, val) {
        decl.push(prop + ": " + (val === "none" ? "none" : val));
        return "";
      });
      if (!decl.length) return tag;
      var sm = tag.match(/style="([^"]*)"/);
      if (sm) {
        tag = tag.replace(/style="[^"]*"/, 'style="' + sm[1].replace(/;?\s*$/, "") + ";" + decl.join(";") + '"');
      } else {
        tag = tag.replace(/^<([\w-]+)/, "<$1 style=\"" + decl.join(";") + "\"");
      }
      return tag;
    });
  }

  SN.icons = {
    icon: function (name, size, extra) {
      return (icons[name] || icons.notes)(size, extra);
    },
    set: icons,
    hero: normalize(hero),
    deskSmall: normalize(deskSmall),
    diagrams: Object.keys(diagrams).reduce(function (o, k) { o[k] = normalize(diagrams[k]); return o; }, {}),
    subjectIcons: subjectIcons
  };
})(window.SN);
