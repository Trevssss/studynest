/* StudyNest core lookups. Content lives in content/*.js */
window.SN = window.SN || {};

(function (SN) {
  "use strict";

  var levels = [
    { id: "secondary", name: "Secondary school (SS1–SS3)" },
    { id: "pre", name: "Pre-university (A-Level / Foundation)" },
    { id: "university", name: "University (100–400 level)" }
  ];

  var exams = [
    { id: "jamb", name: "JAMB UTME", short: "JAMB" },
    { id: "waec", name: "WAEC SSCE", short: "WAEC" },
    { id: "neco", name: "NECO SSCE", short: "NECO" },
    { id: "postutme", name: "Post-UTME", short: "POST-UTME" },
    { id: "university", name: "University course", short: "UNI" }
  ];

  /* Every UTME subject on the official list, plus WAEC/NECO-only subjects.
     group: Core | Science | Commercial | Arts | Languages
     Syllabuses are not bundled: topic lists come from content or the import tool. */
  var subjects = [
    { id: "english", name: "Use of English", short: "English", icon: "book", group: "Core", compulsory: true, exams: ["jamb", "waec", "neco"] },
    { id: "math", name: "Mathematics", short: "Maths", icon: "math", group: "Core", exams: ["jamb", "waec", "neco"] },

    { id: "physics", name: "Physics", short: "Physics", icon: "atom", group: "Science", exams: ["jamb", "waec", "neco"] },
    { id: "chemistry", name: "Chemistry", short: "Chemistry", icon: "flask", group: "Science", exams: ["jamb", "waec", "neco"] },
    { id: "biology", name: "Biology", short: "Biology", icon: "leaf", group: "Science", exams: ["jamb", "waec", "neco"] },
    { id: "agriculture", name: "Agricultural Science", short: "Agriculture", icon: "sprout", group: "Science", exams: ["jamb", "waec", "neco"] },
    { id: "computer", name: "Computer Studies", short: "Computer", icon: "monitor", group: "Science", exams: ["jamb", "waec", "neco"] },
    { id: "geography", name: "Geography", short: "Geography", icon: "globe", group: "Science", exams: ["jamb", "waec", "neco"] },
    { id: "further-math", name: "Further Mathematics", short: "Further Maths", icon: "math", group: "Science", exams: ["waec", "neco"] },
    { id: "tech-drawing", name: "Technical Drawing", short: "Tech Drawing", icon: "pencil", group: "Science", exams: ["waec", "neco"] },
    { id: "food-nutrition", name: "Food and Nutrition", short: "Food & Nutrition", icon: "leaf", group: "Science", exams: ["waec", "neco"] },
    { id: "home-econ", name: "Home Economics", short: "Home Economics", icon: "home", group: "Science", exams: ["jamb", "waec", "neco"] },
    { id: "phe", name: "Physical and Health Education", short: "PHE", icon: "heart", group: "Science", exams: ["jamb", "waec", "neco"] },

    { id: "economics", name: "Economics", short: "Economics", icon: "chart", group: "Commercial", exams: ["jamb", "waec", "neco"] },
    { id: "commerce", name: "Commerce", short: "Commerce", icon: "coins", group: "Commercial", exams: ["jamb", "waec", "neco"] },
    { id: "accounting", name: "Principles of Accounts", short: "Accounting", icon: "coins", group: "Commercial", exams: ["jamb", "waec", "neco"] },
    { id: "marketing", name: "Marketing", short: "Marketing", icon: "megaphone", group: "Commercial", exams: ["waec", "neco"] },
    { id: "data-processing", name: "Data Processing", short: "Data Processing", icon: "monitor", group: "Commercial", exams: ["waec", "neco"] },
    { id: "bookkeeping", name: "Book Keeping", short: "Book Keeping", icon: "coins", group: "Commercial", exams: ["waec", "neco"] },
    { id: "insurance", name: "Insurance", short: "Insurance", icon: "shield", group: "Commercial", exams: ["waec", "neco"] },

    { id: "government", name: "Government", short: "Government", icon: "landmark", group: "Arts", exams: ["jamb", "waec", "neco"] },
    { id: "history", name: "History", short: "History", icon: "landmark", group: "Arts", exams: ["jamb", "waec", "neco"] },
    { id: "crs", name: "Christian Religious Studies", short: "CRS", icon: "cross", group: "Arts", exams: ["jamb", "waec", "neco"] },
    { id: "irs", name: "Islamic Studies", short: "IRS", icon: "mosque", group: "Arts", exams: ["jamb", "waec", "neco"] },
    { id: "civic", name: "Civic Education", short: "Civic", icon: "people", group: "Arts", exams: ["waec", "neco"] },
    { id: "music", name: "Music", short: "Music", icon: "music", group: "Arts", exams: ["jamb", "waec", "neco"] },
    { id: "art", name: "Art", short: "Art", icon: "palette", group: "Arts", exams: ["jamb", "waec", "neco"] },

    { id: "literature", name: "Literature in English", short: "Literature", icon: "quote", group: "Languages", exams: ["jamb", "waec", "neco"] },
    { id: "hausa", name: "Hausa", short: "Hausa", icon: "quote", group: "Languages", exams: ["jamb", "waec", "neco"] },
    { id: "igbo", name: "Igbo", short: "Igbo", icon: "quote", group: "Languages", exams: ["jamb", "waec", "neco"] },
    { id: "yoruba", name: "Yoruba", short: "Yoruba", icon: "quote", group: "Languages", exams: ["jamb", "waec", "neco"] },
    { id: "french", name: "French", short: "French", icon: "globe", group: "Languages", exams: ["jamb", "waec", "neco"] },
    { id: "arabic", name: "Arabic", short: "Arabic", icon: "quote", group: "Languages", exams: ["jamb", "waec", "neco"] }
  ];

  /* Flashcards that shipped with the original build. */
  var decks = [
    {
      id: "deck-math", title: "Math formulas", subjectId: "math", description: "Formulas worth memorising before an exam.", sample: true, source: { label: "Sample / illustrative", publisher: "StudyNest demo content" },
      cards: [
        { front: "Quadratic formula", back: "x = (−b ± √(b² − 4ac)) / 2a" },
        { front: "sin θ", back: "opposite / hypotenuse" },
        { front: "Area of a circle", back: "πr²" },
        { front: "Pythagoras", back: "a² + b² = c²" }
      ]
    },
    {
      id: "deck-physics", title: "Physics definitions", subjectId: "physics", description: "Short definitions for motion and waves.", sample: true, source: { label: "Sample / illustrative", publisher: "StudyNest demo content" },
      cards: [
        { front: "Velocity", back: "Rate of change of displacement (a vector)." },
        { front: "Wavelength", back: "Distance between two successive points in phase." },
        { front: "Acceleration", back: "Rate of change of velocity." }
      ]
    },
    {
      id: "deck-bio", title: "Biology key terms", subjectId: "biology", description: "Cell structures and their jobs.", sample: true, source: { label: "Sample / illustrative", publisher: "StudyNest demo content" },
      cards: [
        { front: "Nucleus", back: "Controls the cell and contains genetic material." },
        { front: "Mitochondria", back: "Site of aerobic respiration; releases energy." },
        { front: "Stomata", back: "Pores for gas exchange, mainly on leaves." },
        { front: "Chloroplast", back: "Contains chlorophyll; site of photosynthesis." }
      ]
    },
    {
      id: "deck-econ", title: "Economics essentials", subjectId: "economics", description: "Core definitions for demand and supply.", sample: true, source: { label: "Sample / illustrative", publisher: "StudyNest demo content" },
      cards: [
        { front: "Equilibrium price", back: "The price where quantity demanded equals quantity supplied." },
        { front: "Opportunity cost", back: "The value of the next best alternative forgone." },
        { front: "Inflation", back: "A sustained rise in the general price level." }
      ]
    }
  ];

  var groups = ["Core", "Science", "Commercial", "Arts", "Languages"];

  function find(list, id) { return list.filter(function (x) { return x.id === id; })[0]; }

  SN.data = {
    levels: levels,
    exams: exams,
    subjects: subjects,
    groups: groups,
    decks: decks,
    subjectById: function (id) { return find(subjects, id); },
    examById: function (id) { return find(exams, id); },
    subjectName: function (id) { var s = find(subjects, id); return s ? s.name : (id === "civic-edu" ? "Civic Education" : id); },
    subjectShort: function (id) { var s = find(subjects, id); return s ? s.short : id; },
    examName: function (id) { var e = find(exams, id); return e ? e.name : id; },
    examShort: function (id) { var e = find(exams, id); return e ? e.short : id; }
  };
})(window.SN);
