/* ============================================================================
   CAREER PATHS AND SUGGESTED UTME SUBJECTS
   Edit this file to change the combinations. Keys:
     id        unique string
     name      display name
     subjects  four subject ids from js/data.js (Use of English is compulsory)
     verified  false until you have checked the JAMB brochure. The UI shows
               "Confirm in the JAMB brochure (ibass.jamb.gov.ng)" while false.
     note      optional extra guidance shown with the suggestion
   ========================================================================== */
window.SN_CAREERS = [
  { id: "medicine", name: "Medicine & Surgery", subjects: ["english", "biology", "chemistry", "physics"], verified: false,
    note: "Science focus. Some universities also expect Mathematics at O'level." },
  { id: "nursing", name: "Nursing", subjects: ["english", "biology", "chemistry", "physics"], verified: false },
  { id: "pharmacy", name: "Pharmacy", subjects: ["english", "biology", "chemistry", "physics"], verified: false },
  { id: "engineering", name: "Engineering", subjects: ["english", "math", "physics", "chemistry"], verified: false },
  { id: "computer-science", name: "Computer Science", subjects: ["english", "math", "physics", "chemistry"], verified: false,
    note: "Some institutions accept Economics in place of Chemistry." },
  { id: "law", name: "Law", subjects: ["english", "literature", "government", "crs"], verified: false,
    note: "The fourth subject varies by university; CRS, IRS, History or Economics may be accepted." },
  { id: "accounting", name: "Accounting", subjects: ["english", "math", "economics", "accounting"], verified: false,
    note: "Commerce is accepted in place of Accounting in some schools." },
  { id: "economics", name: "Economics", subjects: ["english", "math", "economics", "government"], verified: false },
  { id: "mass-comm", name: "Mass Communication", subjects: ["english", "literature", "government", "economics"], verified: false },
  { id: "political-science", name: "Political Science", subjects: ["english", "government", "economics", "history"], verified: false },
  { id: "education", name: "Education", subjects: ["english", "government", "literature", "economics"], verified: false,
    note: "Requirements depend on your teaching area (Arts or Science)." },
  { id: "agriculture", name: "Agriculture", subjects: ["english", "chemistry", "biology", "math"], verified: false,
    note: "Physics, Geography or Agricultural Science may replace Mathematics in some schools." }
];
