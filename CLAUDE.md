# mostista.github.io

Static GitHub Pages site. No build step, no framework, no dependencies.

```
index.html          shell (don't put content here)
data/projects.js    ← every project. This is the file you edit.
data/profile.js     sections, About text, skill groups, links
js/site.js          renders the data (cards, modal, About). Rarely needs edits.
js/blackhole.js     the pixel-art background. Leave it alone unless asked.
css/site.css        styles
assets/             images, favicon
```

Preview locally: `python -m http.server 8765` in this folder, then open http://localhost:8765.
Every project also has its own URL: `/#p/<id>`.

## Adding a project

1. Read the project's own files first: README, results files, report. **Every number on
   the site must come from those files.** Never estimate or round in your favour.
2. Copy the template at the bottom of `data/projects.js`, fill it in, add it to the array.
   Array order doesn't matter: cards sort by `featured`, then `date`, newest first.
3. Open the page, check the card and the opened view, check the browser console
   (the renderer warns about missing fields, unknown sections and ungrouped skills).

### Writing rules (the owner is strict about this)

- **Minimal.** Short title (≤ 6 words). One-sentence `summary`. List items ≤ ~12 words.
  No paragraphs unless unavoidable. No eyebrow labels, emoji, or decorative arrows.
- **No filler.** No "passionate", "leveraging", "robust", "seamless", "cutting-edge",
  "comprehensive", no emoji, no exclamation marks.
- **Plain words.** A recruiter should understand every card label without knowing the field.
- **Honest.** If a result is from one run, training data, a simulation or a small test set,
  say so in a `Limits` fold. Team project? Say the team size in `tags` and only claim the
  owner's part.
- Private code: don't link it. Don't publish names of teammates, student IDs, or
  anything from secret/password files.

### Card fields

Every card has the same anatomy, top to bottom: **title → summary → meta line**
(date · team · tech) with a "Details" cue if it has `blocks`. Don't add other things to cards.
Results are not shown on cards; `result` appears at the top of the opened view.
Sort order: featured, then newest.

| field | required | notes |
|---|---|---|
| `id` | yes | kebab-case, unique, used in the URL |
| `title` | yes | ≤ 6 words, plain; a non-expert should get it |
| `section` | yes | `research` or `projects` (ids in `PROFILE.sections`) |
| `date` | yes | `YYYY-MM` |
| `summary` | yes | one sentence, on the card and in the opened view |
| `result` | no | `{ value, label }`, shown when the card is opened: the one number that matters. `label` must say what it is compared to. Leave it out rather than use a weak number (e.g. "18 tables") |
| `team` | no | `'solo'` or `'team of N'`. Omit if the size is unknown |
| `tags` | no | tech only, ≤ 2 |
| `status` | no | e.g. `'in progress'`; omit when done |
| `featured` | no | sorted first. Keep to one |
| `skills` | no | names from `PROFILE.about.skillGroups`; links the project from About |
| `links` | no | `[{ label, href }]`, public links only |
| `blocks` | no | content of the opened view, below |
| `hidden` | no | `true` hides it without deleting |

### Blocks (opened view)

```js
{ type: 'text', body: ['One or two plain sentences with the secondary numbers.'] }
{ type: 'bars', title: 'Mutation score', subtitle: 'Higher is better', format: '{v}%', max: 100,
  items: [{ label: 'Ours', value: 77.9, highlight: true }, { label: 'Baseline', value: 44.9 }],
  ref: { value: 81.1, label: 'no-AI baseline 81.1%' },   // optional dashed reference line
  note: 'Dataset, seeds.' }
{ type: 'table', title: '…', columns: ['', 'A', 'B'], rows: [['Delay', '84 s', '93 s']], highlight: 0 }
{ type: 'list', title: 'Method', items: ['Short line.', 'Short line.'] }
{ type: 'fold', title: 'Limits', blocks: [ /* any blocks, collapsed by default */ ] }
{ type: 'stats', items: [{ value, label, note }] }   // avoid: reads as a template; prefer text
{ type: 'image', src: 'assets/<id>/fig.png', alt: '…', caption: '…' }
{ type: 'code', title: '…', body: '…' }
```

Usual order: `text` (secondary numbers) / `bars` (the comparison) → `list` (method or "My part" for team work) → `fold` Limits.
Don't repeat the `result` number in a stat tile. Vary list lengths; don't pad to three.
Put images under `assets/<project-id>/`.

### Adding a skill

Add the skill name to a project's `skills`, and to one of the groups in
`PROFILE.about.skillGroups` (data/profile.js). Skills with no project are hidden.

### Adding a section

Add `{ id, title }` to `PROFILE.sections`. It appears in the nav once a project uses it.

## Design notes (from three rounds of harsh review)

- Colours come from the black hole's palette. One accent (ember orange), used only for
  highlighted bars and hover. Numbers on cards are ink, not orange.
- Fonts: Atkinson Hyperlegible Next / Mono. Silkscreen is not used for text.
- Cards: 1px border, pixel-stepped corners (`clip-path`), no shadows, no arrows.
- The black hole is background only: dimmed (`.sky` opacity), fixed, centred. Content starts
  right under the nav. Don't add a hero or make the black hole bigger or brighter.
- Check mobile at 375px: no horizontal scroll (`scrollWidth === clientWidth`).
