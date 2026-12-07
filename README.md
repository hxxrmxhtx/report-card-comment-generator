# Report Card Comment Generator

A free, private tool that helps teachers write report card comments. Teachers add a class, list the topics they've taught, enter levels, and every student's comment is written automatically. They can then copy the comments, export them to Excel, or print them.

- **No AI and no API calls.** Every comment is built in the browser from hand-written sentence templates, so the same inputs always give the same result.
- **100% local.** There are no accounts, no servers, and no database. Classes, names, and levels are saved only in the teacher's browser (`localStorage`). Backup and Restore move the data between computers as a `.json` file.
- **Free to host.** `npm run build` produces a static `dist/` folder that works on Vercel, Netlify, Cloudflare Pages, or GitHub Pages.

## Quick start

```bash
npm install
npm run dev        # open http://localhost:5173
npm test           # grammar + template + roster tests (vitest)
npm run build      # static site in dist/
npm run preview    # serve the built site locally
```

Requires Node 18 or newer.

## Deploy free to Vercel

**Option A: from GitHub (recommended, redeploys on every push)**

1. Push this folder to a new GitHub repository.
2. Go to <https://vercel.com/new> and sign in with GitHub (the Hobby plan is free).
3. Import the repository. Vercel detects **Vite** automatically:
   - Build command: `npm run build`
   - Output directory: `dist`
4. Click **Deploy**. You'll get a URL like `report-comments.vercel.app`. You can rename the project in Vercel's settings, or add a custom domain.

**Option B: from your computer**

```bash
npm i -g vercel
vercel          # first run links the project and makes a preview URL
vercel --prod   # publishes to your production URL
```

No environment variables are needed. Netlify (build `npm run build`, publish `dist`) and Cloudflare Pages (preset "Vite") work the same way. `vite.config.ts` uses `base: './'`, so the build also works from a GitHub Pages sub-path.

## How it's organised

```
src/
  types/index.ts             Data model (Workspace → ClassRoom → Topic / Student)
  utils/grammar.ts           Pronoun & verb-agreement engine (She / He / They / Name only)
  data/templates.ts          All comment wording: 4 tones × every level, skill, option, closing
  utils/commentGenerator.ts  Assembles one comment from a student's data
  utils/exportXlsx.ts        Client-side Excel export (loaded only when used)
  utils/storage.ts           localStorage save/load, validation, backup/restore
  utils/roster.ts            Paste / CSV / TXT class-list parser
  utils/topicsIO.ts          Topic list import/export (.json or .txt)
  data/demo.ts               "Load demo class" sample data
  components/                React UI (Sidebar, TopicsView, RosterView, LevelCell, CommentsView, …)
  utils/__tests__/           Tests
```

### Grammar engine

Templates use tokens instead of pronouns:

| Token | She | He | They | Name only |
|---|---|---|---|---|
| `{Subj}` (first mention) | Maya | Maya | Maya | Maya |
| `{Subj}` (later) | She | He | They | Maya |
| `{objR}` | her | him | them | Maya |
| `{pos}` / `{ref}` | her / herself | his / himself | their / themselves | *not allowed* |
| `{v:have\|has}` | has | has | have | has |

A verb always agrees with the most recent subject in its sentence. When a template needs a possessive or reflexive word, it comes in two versions: `{ p, n }`. Here `n` is a rewrite with no pronouns, used for **Name only**, so the tool never produces lines like "Maya pushed Maya's skills."

The tests (`npm test`) render **every template** in all four pronoun modes and thousands of whole comments covering every tone, level, learning-skill rating, attendance/participation/engagement option, and closing. They check for:

- tokens left unreplaced
- pronouns appearing in Name only mode
- subject–verb agreement errors ("they has", "she have", "Maya complete")
- doubled spaces or punctuation, and sentences that don't start with a capital letter
- templates that use a pronoun before the student has been named

To add wording, add another string to the right array in `src/data/templates.ts` and run `npm test`.

### How comments are written (research-based)

The wording follows Ontario's *Growing Success* policy and published board and department guides on report card comments:

- Strengths come first. Every need is paired with a specific next step, and students with no weaker area still get a "stretch" next step.
- Plain, parent-friendly language in the third person. There's no jargon and no curriculum summary; the opening sentence that lists topics is optional and off by default.
- No absolutes ("always", "never", "best"), no cheering ("Well done!"), and no predictions ("will"). The wording prefers "can", "could", "would benefit from", "is encouraged to", and "it is recommended that".
- Achievement wording lines up with the Ontario levels: Level 4 and M exceed expectations, Level 3 meets them, Level 2 approaches them, and Level 1 and R fall below.
- The library holds 400+ sentence patterns across four tones, plus several wordings for each learning skill. Tests enforce every rule above.

### Voice and subjects

- Comments are written in a neutral **third-person** voice. They never say "I", "we", "our", or "you", and they never speak to the student or parent directly. A test enforces this for every template.
- The wording is **subject-neutral**: "work", "tasks", "class examples and feedback", "lessons", and "class discussions" instead of words like "answers" or "notes". The same comments work for math, language, the arts, phys ed, French, and technology.
- **Starter topic packs** (`src/data/subjectPacks.ts`) give teachers a one-click list of common strands for each subject, plus the four achievement categories for any subject. Every topic can be renamed or switched off afterwards.

### How a comment is put together

1. *(Optional)* an opening sentence listing the active topics.
2. Topics grouped by achievement: **strong** (M, 4), **solid** (3), **developing** (2), **needs support** (1, R). Each group becomes one sentence, with topics joined by an Oxford comma.
3. Learning-skill strengths: up to 3, with E before G.
4. Learning-skill next steps: up to 2, with N before S. These limits keep comments a readable length.
5. Attendance, participation, and engagement, if selected.
6. The teacher's personal note, with punctuation fixed automatically.
7. The closing sentence.

**Length limit.** A class can set a limit in **characters** (500–1500) or **words** (100–300), or a custom number. When it has a limit and *Shorten to fit* is on (the default), an over-limit comment is shortened step by step, gentlest first:

1. Shortest wording in the chosen tone.
2. No opening sentence.
3. Fewer learning-skill details.
4. Concise wording, one sentence at a time.
5. No closing, then no positive extras.

Every topic, every concern, at least one next step, and the personal note are always kept, and sentences are never cut off part-way. These comments show a *Shortened to fit* badge. Hand-edited comments are never changed.

Each student has a variation **seed**. New students get consecutive seeds, so students with identical levels start with different wording. **Shuffle** and **Shuffle all** advance the seed.

## Design note: the Attendance, Participation & Engagement box

This box is designed to be **optional, one click per item, and the same for every subject**:

- **Three short rows of pills** instead of dropdowns or free text: *Attendance* (Consistent / Occasional absences or lates / Frequent absences affecting progress), *Participation* (Active contributor / Thoughtful listener / Encouraged to share more), *Engagement* (Highly engaged & curious / Consistently on task / Benefits from redirection). Each choice is visible at a glance and takes one click. Clicking a selected pill clears it.
- **Blank means silent.** If nothing is selected, the comment says nothing about attendance, participation, or engagement. Teachers only fill these in for students where they matter.
- **The wording fits any subject.** "Class discussions", "lessons", and "class time" work for math, English, science, the arts, phys ed, elementary, and secondary alike. No subject words are built in.
- **Placement in the comment.** These sentences come after achievement and learning skills and before the personal note and closing. Each tone has its own wording, so a Concise comment gets "Attendance is excellent." while a Warm comment gets "It's wonderful to have Maya in class so consistently."
- **Placement in the screen.** The box lives in the expandable student panel in *Roster & Levels*, next to the Ending and Tone dropdowns, the personal note, and a live preview. That keeps the main grid narrow enough for fast keyboard entry. Small Att · Part · Eng chips in the grid show at a glance which students have something set.

## Using it (for teachers)

1. **Create a class** in the left sidebar, or click **Load demo class** to look around first.
2. **Topics & Settings:** type what you've taught this term. Reorder topics, switch them on or off, or share a topic list with your department using Export/Import. Set the class's default tone and closing, and a character limit if your report card software has one.
3. **Roster & Levels:** paste or upload your class list. Click a cell, or type `M 4 3 2 1 R` / `E G S N` to fill it and move on. Open a student (▸) to set attendance, participation, and engagement, their Ending and Tone, and a personal note, with a live preview.
4. **Comments & Export:** check each comment, then shuffle, edit, or copy it, or use **Export Excel**, **Copy all**, or **Print / Save PDF** for the whole class.
5. **Click Backup now and then.** Your work lives only in this browser.

## Notes

- Excel export uses [`xlsx-js-style`](https://github.com/gitbrent/xlsx-js-style), a drop-in fork of SheetJS that supports cell styles. The free SheetJS build can't write text wrapping or bold headers. It's only loaded when a teacher clicks *Export Excel*. To use the standard package instead, swap the import in `src/utils/exportXlsx.ts` for `xlsx`. The export still works, just without styling.
- Spelling is Canadian ("practise" as a verb, "organization"). The learning skills and E/G/S/N scale follow Ontario's *Growing Success*.
