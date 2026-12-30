/* StudyNest configuration. Edit these values in one place. */
window.SN = window.SN || {};

SN.config = {
  brand: {
    name: "StudyNest",
    tagline: "Study with a plan.",
    domain: "studynest.example",           // replace with your real domain before publishing
    contactEmail: "hello@studynest.example" // replace with your real contact address
  },
  /* JAMB UTME date used by the countdowns. Update here if the official date changes. */
  jambDate: "2027-03-15T07:00:00",
  jambLabel: "JAMB UTME 2027",
  /* Mock format. Used by the CBT engine. */
  mock: {
    durationMinutes: 120,
    englishCount: 60,
    otherCount: 40,
    subjects: 4,
    totalMarks: 400
  },
  /* Study timer defaults */
  timer: {
    pomodoro: { focus: 25, break: 5 },
    deep: { focus: 50, break: 10 },
    dailyGoalMinutes: 60
  },
  /* Disclaimers shown in the footer and legal pages. */
  disclaimer: "StudyNest is an independent study tool and is not affiliated with JAMB, WAEC or NECO."
};
