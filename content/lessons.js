/* ============================================================================
   LESSONS
   Subject > topic > lesson. `check` holds five question ids from
   content/questions.js. Imported lessons follow the same shape (see
   content/README.md). All lessons here are original StudyNest content.
   ========================================================================== */
window.SN_LESSONS = [
  {
    id: "eng-comprehension", subjectId: "english", topic: "Comprehension", title: "Reading a passage for the main idea", minutes: 8,
    summary: "In comprehension questions, the main idea is what the whole passage is about, not a detail from one sentence. Read the questions first, then scan the passage once for the main idea and again for details.",
    keyPoints: [
      "Read the questions before the passage so you know what to look for.",
      "The main idea covers the whole passage; a detail is mentioned in only one part.",
      "Words like however, therefore and although signal a change of direction.",
      "Answer in your own words when asked, and keep the tense of the question.",
      "Every answer must be supported by the passage, not by your general knowledge."
    ],
    worked: { title: "Distinguishing main idea from detail", steps: ["A passage about fuel prices mentions transport fares in one sentence.", "That sentence is a detail, because the rest of the passage discusses prices in general.", "An option saying 'fuel prices' fits the whole passage; 'transport fares' only fits one sentence.", "Choose the option that covers the whole passage."] },
    body: ["A useful habit is to summarise each paragraph in five words or fewer as you read. The main idea of the passage is usually the thread that joins those paragraph summaries."],
    check: ["eng-001", "eng-002", "eng-003", "eng-004", "eng-005"]
  },
  {
    id: "eng-concord", subjectId: "english", topic: "Grammar & usage", title: "Subject–verb concord", minutes: 7,
    summary: "Concord means the subject and verb agree in number and person. Find the real subject first, ignore phrases between it and the verb, then choose the verb.",
    keyPoints: [
      "A singular subject takes a singular verb: she writes.",
      "A plural subject takes a plural verb: they write.",
      "Ignore words between subject and verb: 'The bag of books is heavy' (bag is singular).",
      "'Each', 'everyone', 'nobody' are singular.",
      "Two subjects joined by 'and' are plural; joined by 'or/nor' the verb agrees with the nearer one."
    ],
    worked: { title: "The list of items ___ on the desk.", steps: ["The real subject is 'list', not 'items'.", "'List' is singular.", "A singular subject takes 'is'.", "Answer: is."] },
    check: ["eng-006", "eng-007", "eng-008", "eng-009", "eng-010"]
  },
  {
    id: "mth-quadratic", subjectId: "math", topic: "Quadratic equations", title: "Solving quadratic equations", minutes: 12,
    summary: "A quadratic equation has the form ax² + bx + c = 0 with a ≠ 0. Solve by factorising when it splits neatly, or use the quadratic formula x = (−b ± √(b² − 4ac)) / 2a.",
    keyPoints: [
      "The discriminant D = b² − 4ac tells you how many real roots exist: D > 0 two, D = 0 one, D < 0 none.",
      "Factorising: find two numbers that multiply to ac and add to b.",
      "Always rearrange to = 0 before factorising.",
      "Check each root by substituting it back.",
      "The graph is a parabola; its vertex is at x = −b / 2a."
    ],
    worked: { title: "Solve x² − 5x + 6 = 0", steps: ["Two numbers multiply to 6 and add to −5: −2 and −3.", "Rewrite as (x − 2)(x − 3) = 0.", "Either x − 2 = 0 or x − 3 = 0.", "So x = 2 or x = 3.", "Check: 2² − 5(2) + 6 = 0 ✓ and 3² − 5(3) + 6 = 0 ✓."] },
    check: ["mth-001", "mth-002", "mth-003", "mth-004", "mth-005"]
  },
  {
    id: "mth-trig", subjectId: "math", topic: "Trigonometry", title: "Right-angled triangles (SOH CAH TOA)", minutes: 9,
    summary: "Sine, cosine and tangent are ratios of the sides of a right-angled triangle. Fix the angle first, then name the sides opposite, adjacent and hypotenuse relative to it.",
    keyPoints: [
      "The hypotenuse is opposite the right angle and is the longest side.",
      "sin θ = opposite / hypotenuse, cos θ = adjacent / hypotenuse, tan θ = opposite / adjacent.",
      "tan θ = sin θ / cos θ.",
      "Use inverse functions (sin⁻¹ etc.) to find an angle from two sides.",
      "For angles of elevation, the vertical height is usually the opposite side."
    ],
    worked: { title: "A ladder 8 m long leans at 60° to the ground. How high does it reach?", steps: ["The ladder is the hypotenuse: 8 m.", "The height is opposite the 60° angle.", "sin 60° = height / 8.", "height = 8 × sin 60° = 8 × 0.8660 = 6.93 m.", "Round to 6.9 m (2 s.f.)."] },
    check: ["mth-006", "mth-007", "mth-008", "mth-009", "mth-010"]
  },
  {
    id: "phy-motion", subjectId: "physics", topic: "Motion", title: "Speed, velocity and acceleration", minutes: 10,
    summary: "Motion describes how position changes with time. Distance and speed are scalars; displacement and velocity are vectors with direction. For constant acceleration use the suvat equations.",
    keyPoints: [
      "Average speed = total distance / total time.",
      "Acceleration = change in velocity / time taken (m/s²).",
      "suvat: v = u + at, s = ut + ½at², v² = u² + 2as, s = ½(u + v)t.",
      "On a distance–time graph the gradient is speed; on a velocity–time graph it is acceleration.",
      "Write down u, v, a, s, t first, then pick the equation with the unknown you need."
    ],
    worked: { title: "A car starts from rest and accelerates at 3 m/s² for 4 s. How far does it travel?", steps: ["u = 0, a = 3 m/s², t = 4 s, s = ?", "s = ut + ½at² = 0 + ½ × 3 × 4².", "s = ½ × 3 × 16 = 24 m.", "Check velocity: v = at = 12 m/s; average speed = 6 m/s; 6 × 4 = 24 m ✓."] },
    check: ["phy-001", "phy-002", "phy-003", "phy-004", "phy-005"]
  },
  {
    id: "phy-waves", subjectId: "physics", topic: "Waves & sound", title: "Wave speed, frequency and wavelength", minutes: 8,
    summary: "A wave transfers energy, not matter. Frequency is the number of cycles per second (Hz), wavelength is the length of one cycle (m), and the two are linked by v = fλ.",
    keyPoints: [
      "v = fλ, so f = v/λ and λ = v/f.",
      "Period T = 1/f is the time for one cycle.",
      "Transverse waves vibrate across the direction of travel; longitudinal waves vibrate along it.",
      "Sound needs a medium; it travels fastest in solids and slowest in gases.",
      "An echo travels to a surface and back, so the distance is vt/2."
    ],
    worked: { title: "A sound wave has frequency 250 Hz and wavelength 1.36 m. Find its speed.", steps: ["v = fλ.", "v = 250 × 1.36.", "v = 340 m/s.", "This is close to the speed of sound in air ✓."] },
    check: ["phy-006", "phy-007", "phy-008", "phy-009", "phy-010"]
  },
  {
    id: "chm-atomic", subjectId: "chemistry", topic: "Atomic structure", title: "Atoms, protons and electron shells", minutes: 9,
    summary: "An atom has a nucleus of protons and neutrons surrounded by electrons. Proton number (atomic number) identifies the element; mass number is protons plus neutrons.",
    keyPoints: [
      "Atomic number Z = number of protons (also electrons in a neutral atom).",
      "Mass number A = protons + neutrons.",
      "Isotopes have the same Z but different numbers of neutrons.",
      "Electrons fill shells 2, 8, 8… from the lowest energy first.",
      "The group number in the periodic table equals outer-shell electrons."
    ],
    worked: { title: "How many neutrons in carbon-14?", steps: ["Carbon's atomic number is 6, so 6 protons.", "Mass number 14 = protons + neutrons.", "neutrons = 14 − 6 = 8.", "Electrons in a neutral atom = 6."] },
    check: ["chm-001", "chm-002", "chm-003", "chm-004", "chm-005"]
  },
  {
    id: "bio-cell", subjectId: "biology", topic: "Cell structure", title: "Plant and animal cells", minutes: 8,
    summary: "The cell is the basic unit of life. Plant and animal cells share a membrane, cytoplasm, nucleus and mitochondria, but plant cells also have a cellulose wall, chloroplasts and a large vacuole.",
    keyPoints: [
      "Cell membrane: controls what enters and leaves.",
      "Nucleus: contains DNA and controls the cell.",
      "Mitochondria: site of aerobic respiration, releasing energy.",
      "Chloroplasts: contain chlorophyll and carry out photosynthesis (plants only).",
      "Cell wall: cellulose, keeps plant cells firm (plants only)."
    ],
    worked: { title: "Compare plant and animal cells", steps: ["Shared: membrane, cytoplasm, nucleus, mitochondria, ribosomes.", "Plant-only: cell wall, chloroplasts, large permanent vacuole.", "Animal cells may have small temporary vacuoles and centrioles.", "Examiners often ask for at least two differences with the reason (support, photosynthesis)."] },
    check: ["bio-001", "bio-002", "bio-003", "bio-004", "bio-005"]
  },
  {
    id: "bio-photosynthesis", subjectId: "biology", topic: "Photosynthesis", title: "How green plants make food", minutes: 8,
    summary: "Photosynthesis uses light energy, trapped by chlorophyll, to convert carbon dioxide and water into glucose, releasing oxygen.",
    keyPoints: [
      "Word equation: carbon dioxide + water → glucose + oxygen (light and chlorophyll).",
      "It happens mainly in the palisade mesophyll cells of leaves.",
      "Limiting factors: light intensity, carbon dioxide concentration and temperature.",
      "Stomata allow CO2 in and O2 out; water rises from roots through the xylem.",
      "Glucose is used for respiration, stored as starch, or made into cellulose."
    ],
    worked: { title: "Why do leaves look green?", steps: ["Chlorophyll absorbs red and blue light strongly.", "It reflects green light.", "The reflected green light reaches our eyes, so the leaf appears green."] },
    check: ["bio-006", "bio-007", "bio-008", "bio-009", "bio-010"]
  },
  {
    id: "eco-demand", subjectId: "economics", topic: "Demand & supply", title: "Demand, supply and equilibrium", minutes: 9,
    summary: "In a free market, price settles where quantity demanded equals quantity supplied. A change in price moves you along the curve; a change in other factors shifts the whole curve.",
    keyPoints: [
      "Law of demand: price up → quantity demanded down (other things equal).",
      "Law of supply: price up → quantity supplied up.",
      "Equilibrium: quantity demanded = quantity supplied.",
      "Excess supply pushes price down; excess demand pushes it up.",
      "Price elasticity of demand = %Δ quantity ÷ %Δ price."
    ],
    worked: { title: "Find equilibrium from Qd = 100 − 2P and Qs = 20 + 2P", steps: ["Set Qd = Qs: 100 − 2P = 20 + 2P.", "80 = 4P, so P = 20.", "Q = 100 − 2(20) = 60.", "Check supply: 20 + 2(20) = 60 ✓."] },
    check: ["eco-001", "eco-002", "eco-003", "eco-004", "eco-005"]
  },
  {
    id: "gov-democracy", subjectId: "government", topic: "Democracy", title: "Democracy and the rule of law", minutes: 8,
    summary: "Democracy is government by the people, usually through elected representatives. The rule of law means everyone, including government, is subject to the law.",
    keyPoints: [
      "Core features: free elections, accountability, separation of powers, an independent judiciary, press freedom.",
      "Direct democracy: citizens decide policies themselves; representative democracy: they elect people to decide.",
      "Rule of law: equality before the law, due process, independent courts.",
      "The 1999 Constitution is Nigeria's current democratic constitution.",
      "A constitution limits government power and protects rights."
    ],
    worked: { title: "Why does an independent judiciary matter?", steps: ["Citizens need a neutral body to hear disputes against the state.", "Judges must not depend on the executive for tenure or pay.", "Independence allows laws to be applied equally.", "This is a condition for the rule of law to mean anything."] },
    check: ["gov-001", "gov-002", "gov-003", "gov-004", "gov-005"]
  },
  {
    id: "lit-figures", subjectId: "literature", topic: "Literary devices", title: "Figures of speech you must know", minutes: 7,
    summary: "Figures of speech stretch language beyond its literal meaning. Reading a line and asking 'what is being compared, repeated or contradicted?' usually names the device.",
    keyPoints: [
      "Simile compares using like/as; metaphor states the comparison directly.",
      "Personification gives human qualities to non-human things.",
      "Alliteration repeats initial consonant sounds; assonance repeats vowel sounds.",
      "Hyperbole is deliberate exaggeration; irony says the opposite of what is meant.",
      "Oxymoron joins contradictory words (bittersweet); onomatopoeia imitates sound."
    ],
    worked: { title: "'The wind whispered through the trees.'", steps: ["Whispering is a human action.", "The wind is being given a human quality.", "That is personification.", "If it said 'the wind sounded like whispers', it would be a simile."] },
    check: ["lit-001", "lit-002", "lit-003", "lit-004", "lit-005"]
  },
  {
    id: "com-trade", subjectId: "commerce", topic: "Trade & business units", title: "Home trade, foreign trade and business units", minutes: 8,
    summary: "Commerce covers the buying and selling of goods and services and the services that support it. Trade is home (internal) or foreign (international); businesses are sole trader, partnership or company.",
    keyPoints: [
      "Home trade: wholesale and retail within a country. Foreign trade: import, export and entrepot.",
      "Sole proprietorship: one owner, unlimited liability.",
      "Partnership: 2–20 people (usually), shared capital and liability.",
      "Limited company: separate legal personality, limited liability, owned by shareholders.",
      "Aids to trade: insurance, banking, advertising, transport, warehousing, communication."
    ],
    worked: { title: "Which business unit has limited liability?", steps: ["Liability means who pays the debts.", "A sole trader and partners can be pursued personally.", "A registered limited company is a separate legal person.", "So shareholders of a limited company have limited liability."] },
    check: ["com-001", "com-002", "com-003", "com-004", "com-005"]
  },
  {
    id: "acc-double-entry", subjectId: "accounting", topic: "Double entry", title: "The double-entry principle", minutes: 9,
    summary: "Every transaction affects two accounts and the two entries (debit and credit) must balance. Assets and expenses are debited to increase them; liabilities, income and capital are credited.",
    keyPoints: [
      "Debit (Dr) = left side; Credit (Cr) = right side of an account.",
      "Increase in asset or expense → debit. Increase in liability, income or capital → credit.",
      "Every debit has an equal credit, so the trial balance should agree.",
      "Trial balance disagreement means an error was made; equal totals do not prove there are no errors.",
      "Sales returns go to the returns-inwards account, purchases returns to returns-outwards."
    ],
    worked: { title: "Record: bought goods for ₦20,000 cash", steps: ["Goods bought → purchases account increases → debit purchases ₦20,000.", "Cash is an asset and it decreased → credit cash ₦20,000.", "Entry: Dr Purchases, Cr Cash.", "The two sides are equal ✓."] },
    check: ["acc-001", "acc-002", "acc-003", "acc-004", "acc-005"]
  },
  {
    id: "geo-map", subjectId: "geography", topic: "Map reading", title: "Scale, bearings and relief", minutes: 8,
    summary: "A map scale links distance on paper to distance on the ground. Bearing is measured clockwise from north. Contour lines show relief: close lines mean steep ground.",
    keyPoints: [
      "Representative fraction 1:50,000 means 1 cm on paper = 50,000 cm (500 m) on the ground.",
      "Three-figure bearing: from north, clockwise, e.g. 090° is east.",
      "Contours join points of equal height; the closer they are, the steeper the slope.",
      "Spot heights are exact elevations; trigonometrical stations are survey points.",
      "Map symbols are explained in the key or legend.",
      "Nigeria lies roughly between latitudes 4°N and 14°N."
    ],
    worked: { title: "A road is 4 cm on a 1:50,000 map. How long is it on the ground?", steps: ["1 cm = 50,000 cm = 0.5 km.", "4 cm = 4 × 0.5 km.", "= 2 km.", "To find a bearing on a map, draw north through the point and measure clockwise."] },
    check: ["geo-001", "geo-002", "geo-003", "geo-004", "geo-005"]
  },
  {
    id: "crs-covenant", subjectId: "crs", topic: "Covenant", title: "God's covenant with Abraham", minutes: 7,
    summary: "In Genesis, God calls Abraham, promises him land, descendants and blessing, and makes a covenant with him. The covenant is later linked to faith and obedience.",
    keyPoints: [
      "Abraham is called from Haran to Canaan (Genesis 12).",
      "The promises: a great nation, a land, blessing to all peoples.",
      "The covenant is sealed in Genesis 15 and marked by circumcision in Genesis 17.",
      "Abraham is called 'the father of faith' because he trusted the promise before seeing it.",
      "Isaac, his son, continues the covenant line."]
    ,
    worked: { title: "Why is Abraham called the father of faith?", steps: ["God promised him descendants when he was old and childless.", "He believed the promise before he could see it fulfilled.", "The New Testament (e.g. Romans 4) holds him up as an example of faith.", "So the title refers to trusting God's promise, not to being perfect."] },
    check: ["crs-001", "crs-002", "crs-003", "crs-004", "crs-005"]
  },
  {
    id: "irs-five-pillars", subjectId: "irs", topic: "The five pillars", title: "The five pillars of Islam", minutes: 7,
    summary: "The five pillars are the core acts of worship in Islam: Shahadah (faith), Salah (prayer), Zakat (charity), Sawm (fasting) and Hajj (pilgrimage).",
    keyPoints: [
      "Shahadah: testimony that there is no god but Allah and Muhammad is His messenger.",
      "Salah: five daily prayers facing the Qiblah (Makkah).",
      "Zakat: obligatory alms, commonly 2.5% of qualifying savings.",
      "Sawm: fasting from dawn to sunset in Ramadan.",
      "Hajj: pilgrimage to Makkah once in a lifetime for those able."
    ],
    worked: { title: "A person has qualifying savings of ₦400,000. What is the Zakat?", steps: ["Zakat rate on wealth held a lunar year is 2.5%.", "2.5% = 400,000 × 2.5 / 100.", "= ₦10,000.", "Zakat is due only when the minimum threshold (nisab) is met and a year has passed."] },
    check: ["irs-001", "irs-002", "irs-003", "irs-004", "irs-005"]
  },
  {
    id: "agr-soil", subjectId: "agriculture", topic: "Soil science", title: "Soil types and their properties", minutes: 8,
    summary: "Soil is a mixture of mineral particles, organic matter, water and air. The proportion of sand, silt and clay determines texture, drainage and fertility.",
    keyPoints: [
      "Sandy soil: large particles, drains fast, holds few nutrients, warms quickly.",
      "Clay soil: tiny particles, drains slowly, holds water and nutrients, can waterlog.",
      "Loamy soil is a balance of all sizes and is best for most crops.",
      "Humus is decomposed organic matter; it improves structure and water-holding.",
      "pH matters: most crops prefer slightly acidic to neutral soil (pH 6–7)."
    ],
    worked: { title: "Which soil would you choose for a crop that hates waterlogging?", steps: ["Waterlogging means water sits in the soil.", "Clay holds the most water and drains slowly.", "Sandy soil drains fastest.", "Choose sandy or well-drained loamy soil, and add organic matter to improve it."] },
    check: ["agr-001", "agr-002", "agr-003", "agr-004", "agr-005"]
  },
  {
    id: "his-independence", subjectId: "history", topic: "Nigerian independence", title: "Nigeria's road to independence", minutes: 8,
    summary: "Nigeria gained independence on 1 October 1960 and became a republic in 1963. Nationalist movements and constitutional conferences shaped the transfer of power from Britain.",
    keyPoints: [
      "Lord Lugard's 1914 amalgamation joined the Northern and Southern Protectorates.",
      "The Clifford Constitution (1922) introduced the elective principle in Lagos and Calabar.",
      "The Richards (1946), Macpherson (1951) and Lyttleton (1954) constitutions increased Nigerian representation.",
      "Political parties included the NPC (North), NCNC (East/pan) and Action Group (West).",
      "Tafawa Balewa became the first Prime Minister; Nnamdi Azikiwe the first President of the republic (1963).",
      "Independence: 1 October 1960; republic: 1 October 1963."
    ],
    worked: { title: "Why is 1963 different from 1960?", steps: ["In 1960 Nigeria became independent but kept the Queen as head of state.", "In 1963 the country became a republic with a Nigerian president.", "So 1960 = independence; 1963 = republic.", "The constitution changed, not the date of independence."] },
    check: ["his-001", "his-002", "his-003", "his-004", "his-005"]
  },
  {
    id: "cmp-basics", subjectId: "computer", topic: "Computer basics", title: "Hardware, software and memory", minutes: 8,
    summary: "A computer system is hardware (the physical parts) plus software (the instructions). The CPU processes data, memory holds it while working, and storage keeps it when the power is off.",
    keyPoints: [
      "CPU = control unit + ALU + registers. It fetches, decodes and executes instructions.",
      "RAM is fast, volatile memory; ROM is non-volatile; SSDs and hard disks store data permanently.",
      "Input devices feed data in (keyboard, mouse, scanner); output devices present it (monitor, printer, speaker).",
      "System software (the operating system, utilities) runs the machine; application software does user tasks.",
      "Data is stored in bits: 1 byte = 8 bits, 1 KB = 1024 bytes, 1 MB = 1024 KB."
    ],
    worked: { title: "How many KB is a 2 MB file?", steps: ["1 MB = 1024 KB.", "2 MB = 2 × 1024 KB.", "= 2048 KB.", "Note that storage manufacturers sometimes use 1000 instead of 1024, which is why advertised capacity looks larger."] },
    check: ["cmp-001", "cmp-002", "cmp-003", "cmp-004", "cmp-005"]
  },
  {
    id: "civ-citizenship", subjectId: "civic", topic: "Citizenship", title: "Rights, duties and the rule of law", minutes: 7,
    summary: "Citizenship carries both rights (what you are entitled to) and duties (what society expects of you). In a democracy the rule of law means everyone, including the government, is subject to the law.",
    keyPoints: [
      "Rights include life, dignity, fair hearing, expression and movement; duties include obeying laws, paying taxes and voting responsibly.",
      "Chapter IV of the 1999 Constitution protects fundamental rights in Nigeria.",
      "Citizenship can be acquired by birth, by registration, or by naturalisation.",
      "The rule of law requires equality before the law, due process and independent courts.",
      "National values such as integrity, honesty and discipline support good citizenship."
    ],
    worked: { title: "Right or duty?", steps: ["'Right to a fair hearing' is a right: the state owes it to you.", "'Paying taxes' is a duty: you owe it to the state.", "A quick test: can you demand it from the state (right), or must you do it (duty)?", "Some things are both, such as voting: a right you exercise and a civic duty you perform."] },
    check: ["civ-001", "civ-002", "civ-003", "civ-004", "civ-005"]
  },
  {
    id: "dp-basics", subjectId: "data-processing", topic: "Data & information", title: "Data, information and databases", minutes: 8,
    summary: "Data are raw facts; information is data processed into something meaningful. Databases keep related records organised, and spreadsheets handle calculations on tables of data.",
    keyPoints: [
      "Data: raw numbers, text or dates. Information: processed data with meaning.",
      "A database table has records (rows) and fields (columns); a primary key uniquely identifies a record.",
      "A DBMS such as MySQL or PostgreSQL manages the storage, queries and security of a database.",
      "Spreadsheet references are column letter + row number (B3 = column B, row 3).",
      "Back up your work regularly: a backup is a separate copy that survives loss."
    ],
    worked: { title: "Data or information?", steps: ["Marks: 60, 65, 61 are raw facts → data.", "The average, 62%, is calculated from them → information.", "The sentence 'the class passed' is a conclusion → information.", "Rule of thumb: if it has been processed or summarised, it is information."] },
    check: ["dp-001", "dp-002", "dp-003", "dp-004", "dp-005"]
  },
  {
    id: "mkt-mix", subjectId: "marketing", topic: "Marketing mix", title: "The marketing mix (4 Ps)", minutes: 7,
    summary: "The marketing mix is the set of decisions about product, price, place and promotion. Segmentation groups similar buyers so each group can be served with a suitable mix.",
    keyPoints: [
      "Product: features, quality, packaging, brand.",
      "Price: skimming (start high), penetration (start low), cost-plus.",
      "Place: channels and distribution that get goods to customers.",
      "Promotion: advertising, sales promotion, personal selling and public relations.",
      "Segmentation divides a market by needs, age, income or behaviour."
    ],
    worked: { title: "Classify: a snack seller moves from the school gate to a shop near the bus park", steps: ["The snack itself did not change → not product.", "The price did not change → not price.", "Where it is sold changed → place (distribution).", "If she also put up posters, that would be promotion."] },
    check: ["mkt-001", "mkt-002", "mkt-003", "mkt-004", "mkt-005"]
  },
  {
    id: "bk-books", subjectId: "bookkeeping", topic: "Books of account", title: "Day books, ledger and trial balance", minutes: 8,
    summary: "Transactions are first written in the day books (books of original entry), then posted to the ledger. The trial balance checks that total debits equal total credits.",
    keyPoints: [
      "Sales day book: credit sales. Purchases day book: credit purchases. Cash book: cash and bank.",
      "The general journal records things like corrections and opening entries.",
      "Ledger accounts are personal, real (assets) or nominal (expenses and incomes).",
      "Gross profit = sales − cost of goods sold; net profit = gross profit − expenses.",
      "A trial balance that agrees proves arithmetic equality, not the absence of all errors."
    ],
    worked: { title: "Record: goods sold on credit to Bola, ₦5,000", steps: ["Bola owes us → debtors increase → debit debtors ₦5,000.", "Sales income increases → credit sales ₦5,000.", "Entry: Dr Bola (debtors), Cr Sales.", "When Bola pays: Dr Cash, Cr Bola."] },
    check: ["bk-001", "bk-002", "bk-003", "bk-004", "bk-005"]
  },
  {
    id: "ins-basics", subjectId: "insurance", topic: "Insurance basics", title: "How insurance works", minutes: 7,
    summary: "Insurance transfers risk from one person to a pool of many in exchange for a premium. The insurer promises to compensate a loss according to the policy.",
    keyPoints: [
      "Insurer = the company; insured = the customer; premium = the payment; policy = the contract.",
      "Risk is spread: many pay premiums, the few who suffer loss are paid claims.",
      "Insurable interest: you must stand to lose financially.",
      "Indemnity: the payout restores you, without profit.",
      "Utmost good faith: you must disclose all relevant facts truthfully."
    ],
    worked: { title: "Find a premium", steps: ["Sum insured = ₦200,000.", "Rate = 5%.", "Premium = 0.05 × 200,000.", "= ₦10,000 per year."] },
    check: ["ins-001", "ins-002", "ins-003", "ins-004", "ins-005"]
  },
  {
    id: "hec-food", subjectId: "home-econ", topic: "Food & nutrition", title: "A balanced diet and food safety", minutes: 7,
    summary: "A balanced diet supplies all the nutrients the body needs in the right proportions. Good storage and hygiene protect food from spoilage and disease.",
    keyPoints: [
      "Carbohydrates and fats give energy; proteins build and repair; vitamins and minerals regulate; fibre aids digestion; water is essential.",
      "Fats give the most energy per gram (about 9 kcal), followed by carbohydrates and proteins (about 4).",
      "Refrigeration, drying, salting, canning and freezing slow spoilage.",
      "Signs of spoilage: off smell, mould, slime, changed colour or texture.",
      "Wash hands and utensils; keep raw meat away from ready-to-eat food."
    ],
    worked: { title: "Is rice + beans + vegetables balanced?", steps: ["Rice → carbohydrates.", "Beans → protein and fibre.", "Vegetables → vitamins, minerals and fibre.", "Add a little oil or fruit and water, and it covers all the groups reasonably."] },
    check: ["hec-001", "hec-002", "hec-003", "hec-004", "hec-005"]
  },
  {
    id: "phe-health", subjectId: "phe", topic: "Health & fitness", title: "Fitness, first aid and disease", minutes: 7,
    summary: "Health combines physical, mental and social well-being. Exercise improves fitness, first aid can save lives, and many diseases are preventable.",
    keyPoints: [
      "Communicable diseases spread between people (cholera, malaria, TB); non-communicable ones do not (asthma, diabetes, hypertension).",
      "Malaria is transmitted by the female Anopheles mosquito; nets and clearing stagnant water reduce bites.",
      "First aid priorities: check danger, get help, stop bleeding with direct pressure, keep the person warm.",
      "BMI = weight ÷ height²; it is a screening tool, not a diagnosis.",
      "Exercise improves cardiovascular health, strength and mood."
    ],
    worked: { title: "Prevent cholera in a compound", steps: ["Cholera spreads through contaminated water and food.", "Boil or treat drinking water.", "Wash hands after the toilet and before eating.", "Dispose of waste properly and cook food thoroughly."] },
    check: ["phe-001", "phe-002", "phe-003", "phe-004", "phe-005"]
  },
  {
    id: "fm-matrices", subjectId: "further-math", topic: "Matrices", title: "2×2 matrices: determinant and inverse", minutes: 9,
    summary: "A matrix is a rectangular array of numbers. For 2×2 matrices you can add them (same order), multiply them, find the determinant ad − bc, and invert them when the determinant is not zero.",
    keyPoints: [
      "Order is rows × columns; A(2×3) × B(3×4) gives a 2×4 result.",
      "Addition needs the same order; multiplication does not commute (AB ≠ BA in general).",
      "Determinant of [[a,b],[c,d]] = ad − bc.",
      "Inverse = (1/det) × [[d,−b],[−c,a]], and only if det ≠ 0.",
      "AI = IA = A, where I is the identity [[1,0],[0,1]]."
    ],
    worked: { title: "Invert [[2,1],[3,2]]", steps: ["det = 2×2 − 1×3 = 1.", "Swap a and d, negate b and c: [[2,−1],[−3,2]].", "Divide by det (1): [[2,−1],[−3,2]].", "Check: [[2,1],[3,2]] × [[2,−1],[−3,2]] = [[1,0],[0,1]] ✓."] },
    check: ["fm-001", "fm-002", "fm-003", "fm-004", "fm-005"]
  },
  {
    id: "td-basics", subjectId: "tech-drawing", topic: "Drawing basics", title: "Lines, scales and orthographic views", minutes: 8,
    summary: "Technical drawing is a precise language: each line type has a meaning, scales set the size, and orthographic projection shows an object from several directions.",
    keyPoints: [
      "Visible outlines: continuous thick. Hidden edges: short dashes. Centre lines: long and short dashes. Dimensions: continuous thin.",
      "Scale 1:2 makes the drawing half size; 2:1 makes it double.",
      "First-angle projection: plan below the front elevation. Third-angle: plan above.",
      "Always include a title block with name, date, scale and drawing number.",
      "Lines should be crisp and of consistent thickness; use a sharp pencil and a T-square."
    ],
    worked: { title: "Decide the scale", steps: ["Real object: 120 mm long. Paper space: about 240 mm.", "Drawing bigger than reality → scale 2:1.", "If the object were 480 mm and the paper 240 mm → 1:2.", "Write the scale in the title block."] },
    check: ["td-001", "td-002", "td-003", "td-004", "td-005"]
  },
  {
    id: "fn-meals", subjectId: "food-nutrition", topic: "Meal planning", title: "Planning balanced meals", minutes: 8,
    summary: "Meal planning chooses combinations of foods that meet nutrient needs, suit the people being fed and the money available. Variety, protein, iron with vitamin C, and safe storage are the essentials.",
    keyPoints: [
      "Balance the food groups: energy foods, body-building foods, protective fruits and vegetables.",
      "Adolescents and pregnant women need extra protein, calcium and iron.",
      "Pair iron-rich foods with vitamin C to improve absorption.",
      "Cheap proteins: beans, groundnuts, eggs, small fish, soya.",
      "Plan for storage: refrigerate perishables, dry staples, and wash hands before cooking."
    ],
    worked: { title: "Plan a low-cost balanced lunch", steps: ["Energy: rice or garri or yam.", "Protein: beans or small fish or egg.", "Protective: dark green vegetables or tomato.", "Water or fruit for vitamin C; keep meat and fish cold until cooking."] },
    check: ["fn-001", "fn-002", "fn-003", "fn-004", "fn-005"]
  },
  {
    id: "mus-theory", subjectId: "music", topic: "Music theory basics", title: "The staff, notes and rhythm", minutes: 7,
    summary: "Music is written on a staff of five lines. Clefs fix the pitch names, and note shapes show how long each sound lasts. Time signatures group those beats into bars.",
    keyPoints: [
      "The staff has five lines and four spaces; the treble clef (G) and bass clef (F) assign pitches.",
      "Note values: semibreve = 4 beats, minim = 2, crotchet = 1, quaver = ½ (in 4/4).",
      "4/4 time has four crotchet beats per bar; 3/4 has three (waltz time).",
      "Tempo terms: adagio (slow), andante (walking), allegro (fast).",
      "Pitch is high or low sound; rhythm is the pattern of durations."
    ],
    worked: { title: "Count a bar of 4/4", steps: ["A semibreve fills the bar: 4 beats.", "Two minims also fill it: 2 + 2.", "Four crotchets fill it: 1 + 1 + 1 + 1.", "Check that each bar totals four beats."] },
    check: ["mus-001", "mus-002", "mus-003", "mus-004", "mus-005"]
  },
  {
    id: "art-elements", subjectId: "art", topic: "Elements of art", title: "The elements of art", minutes: 7,
    summary: "The elements of art are the basic ingredients of a work: line, shape, form, value, colour, texture and space. Design is how you arrange them.",
    keyPoints: [
      "Line defines edges and movement; shape is 2D, form is 3D.",
      "Value is lightness or darkness; it creates contrast and depth.",
      "Primary colours (red, yellow, blue) mix into secondary colours (orange, green, purple).",
      "Warm colours advance, cool colours recede.",
      "Texture can be real (touch) or implied (drawn)."
    ],
    worked: { title: "Describe a poster using the elements", steps: ["Line: strong diagonal arrows.", "Shape: circles and rectangles.", "Colour: warm red on a cool blue background (contrast).", "Value: white text on dark areas for readability."] },
    check: ["art-001", "art-002", "art-003", "art-004", "art-005"]
  },
  {
    id: "eng-lexis", subjectId: "english", topic: "Lexis and structure", title: "Meaning, opposites and the right word", minutes: 7,
    summary: "Lexis and structure questions test whether you can choose the word or form that fits the meaning and grammar of a sentence. Read the whole sentence first; the context decides the answer.",
    keyPoints: [
      "Nearest in meaning: replace the word with each option — only one keeps the same meaning in that sentence.",
      "Opposite in meaning: find the word's sense first, then pick the true opposite (not just a different word).",
      "Prepositions and fixed expressions are learned in chunks: accused of, prefer ... to, interested in.",
      "Concord: the verb agrees with the real subject (not a nearby noun). 'Each', 'neither...nor', and 'together with' have special rules.",
      "Tense: let time markers guide you ('by next year' → future perfect; 'yesterday' → past)."
    ],
    worked: { title: "Choose the right word", steps: ["Sentence: 'The manager gave a concise summary.'", "Test options: long/confusing/angry change the meaning; brief keeps it.", "Answer: brief. The sentence context (a summary) confirms it."] },
    check: ["eng-026", "eng-027", "eng-029", "eng-031", "eng-033"]
  }
];
