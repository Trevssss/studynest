# Content format and importing

All content is original **practice** material. Nothing in StudyNest is presented
as an official past question.

## Question JSON

```json
{
  "id": "mth-101",
  "exam": "jamb",
  "subject": "math",
  "topic": "Quadratic equations",
  "question": "Solve x² − 4 = 0.",
  "options": ["x = 2 only", "x = 2 or −2", "x = 4 or −4", "x = 0"],
  "answer": 1,
  "explanation": "x² = 4, so x = 2 or x = −2.",
  "source": "StudyNest practice question",
  "reviewed": false
}
```

| field | meaning |
|---|---|
| `id` | unique string (generated if omitted) |
| `exam` | exam id: `jamb`, `waec`, `neco`, `postutme`, `university` |
| `subject` | subject id from `js/data.js`, e.g. `english`, `math`, `physics` |
| `topic` | free text; used for filtering and weak-topic links |
| `question` | the question text (include any passage here) |
| `options` | array of at least 2 non-empty strings |
| `answer` | zero-based index of the correct option |
| `explanation` | why the answer is correct |
| `source` | where the item comes from. Never claim an exam body unless authorised. |
| `reviewed` | `true` only after a human has checked it |

The UI labels every item whose `source` starts with "StudyNest" as
**Practice question**. Imported items keep their own source label.

## Lesson JSON

```json
{
  "id": "lesson-extra-topic",
  "subjectId": "math",
  "topic": "Probability",
  "title": "Simple probability",
  "minutes": 8,
  "summary": "One or two sentences.",
  "keyPoints": ["Point one", "Point two"],
  "worked": { "title": "Example", "steps": ["Step one", "Step two"] },
  "body": ["Optional extra paragraph."],
  "check": ["q-1", "q-2", "q-3", "q-4", "q-5"]
}
```

`check` must reference exactly five existing question ids.

## Importing

1. Open **Import** from the sidebar or go to `#/import`.
2. Paste JSON (a question, an array, or `{ "questions": [...], "lessons": [...] }`)
   or choose a `.json` file.
3. Preview validates the document and shows counts per subject.
4. **Add to library** saves it in this browser. **Download current bank** exports
   everything (seed + imported) as JSON for backup or review.

Imported content is stored in `localStorage` in this build. In production it
would go through the contributor verification queue described in
`docs/03-database-schema.md`.
