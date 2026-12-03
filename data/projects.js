/*
 * projects.js — one object per project. See CLAUDE.md before editing.
 * Every number comes from the project's own files. Keep text short.
 *
 * The opened view always has the same parts, in this order (empty ones are skipped):
 *   Overview → Results → Pictures → How it works / My part → Skills → Limits → All numbers
 */
window.PROJECTS = [

  {
    id: 'unlearning',
    title: 'Machine unlearning for image classifiers',
    section: 'research',
    featured: true,
    date: '2026-11',
    team: 'team of 3',
    tags: ['PyTorch'],
    summary: 'Making an image classifier forget 10% of its training data, without retraining it.',
    repo: { url: 'https://github.com/Mostista/pcd-unlearning-dermamnist', private: true },
    thumb: { src: 'assets/unlearning/pcd-geometry.png', invert: true, fit: 'contain' },   // card picture (default: first of `images`)
    links: [{ label: 'Read the write-up', href: 'https://github.com/Mostista/Mostista#machine-unlearning-for-a-medical-image-classifier' }],
    overview: [
      'When someone asks for their data to be deleted, the safe fix is to retrain the model without it, which is slow.',
      'We proposed a forget loss that makes the model as unsure about forgotten images as about unseen images of the same class. We used it with a standard retain loss to update the already-trained model. We tested it on DermaMNIST, a public set of skin-lesion photos.',
    ],
    result: { value: '0.47 vs. 2.85', label: 'average gap to a retrained model, in points: ours vs. the best of three re-implemented methods (lower is better)' },
    results: [
      { type: 'bars', title: 'Gap to a model retrained from scratch (points, lower is better)',
        items: [
          { label: 'Ours', value: 0.47, highlight: true },
          { label: 'Amnesiac', value: 2.85 },
          { label: 'NegGrad+', value: 3.75 },
          { label: 'SCRUB', value: 7.99 },
          { label: 'No unlearning', value: 11.85 },
        ],
        note: 'Average gap over four measurements: accuracy on test, kept and forgotten images, and a privacy-attack score. Amnesiac, NegGrad+ and SCRUB are our re-implementations, run once per seed. Ours averages three runs per seed (0.37 to 0.62 with one run per seed). Two independent retrainings differ by 0.35.' },
      { type: 'list', items: [
        'Takes 18 minutes. Retraining takes 83 on the same machine.',
        'Privacy-attack score on forgotten images: 50.1, vs. 48.8 for the retrained model. 50 means the attacker is guessing.',
      ] },
    ],
    images: [
      { src: 'assets/unlearning/pcd-geometry.png', alt: 'Three vector diagrams: the forgetting direction (orange), the keeping direction (green) and the step actually taken (purple)',
        caption: 'How PCD, another group’s method, picks each update step. It follows the forgetting direction (orange), adjusted (purple) so the other images (green) still improve. From our report.', invert: true },
    ],
    how: [
      'Forget loss (our proposal): lowers the model’s confidence on each forgotten image to its level on never-seen images of the same class.',
      'Retain loss (standard): keeps predictions on all other images unchanged.',
      'Priority-Constrained Descent (PCD), another group’s method, combines the two in every step.',
      'Without PCD, a plain weighted sum of the two losses gives 0.68 to 0.82. Most of the gain comes from the losses.',
    ],
    skills: ['PyTorch', 'Vision transformers', 'Python', 'LaTeX'],
    limits: [
      'One dataset, one model (ViT-Tiny, a small vision transformer), 10% forgotten, three seeds. No statistical test.',
      'The attack score is evidence of forgetting, not a privacy guarantee.',
      'Needs 503 labelled images the model never trained on.',
      'Baselines are our re-implementations, run once per seed. Ours ran 3 times per seed.',
      'A course project report, not peer reviewed.',
    ],
    more: [
      { type: 'table', title: 'Scores (%) per image group, average of 3 seeds. Attack: privacy-attack score (50 = guessing). Gap: average distance to the retrained model.',
        columns: ['Model', 'Test', 'Kept', 'Forgotten', 'Attack', 'Gap'],
        rows: [
          ['Retrained (target)', '76.31', '100.00', '75.10', '48.79', '0'],
          ['No unlearning', '77.19', '100.00', '100.00', '70.42', '11.85'],
          ['Amnesiac', '74.85', '99.43', '70.19', '44.25', '2.85'],
          ['NegGrad+', '75.00', '88.90', '74.19', '50.49', '3.75'],
          ['SCRUB', '72.77', '78.14', '76.24', '54.20', '7.99'],
          ['Ours', '76.14', '99.98', '74.70', '50.08', '0.47'],
          ['Second retrain', '76.51', '100.00', '74.48', '49.39', '0.35'],
        ],
        highlight: 5 },
    ],
  },

  {
    id: 'fsm-agents',
    thumb: { src: 'assets/fsm-agents/thumb.png', invert: true },
    title: 'AI agents writing software tests',
    section: 'research',
    date: '2026-12',
    tags: ['Python', 'Claude'],
    summary: 'A comparison of single prompts and teams of AI agents at writing software tests.',
    overview: [
      'Claude models wrote tests for 15 small programs, each described as a state machine (states and the moves between them). I compared one prompt with three multi-agent setups.',
      'A test suite scores by how many deliberately planted bugs it catches.',
    ],
    result: { value: '44.9% → 77.9%', label: 'share of planted bugs Claude Sonnet catches, alone vs. with a second agent reviewing its tests. A standard no-AI algorithm catches 81.1%. Claude Opus beats it in every setup we ran.' },
    results: [
      { type: 'table', title: 'Bugs caught by each Claude model (%), higher is better',
        columns: ['Setup', 'Sonnet', 'Opus'],
        rows: [
          ['Designer + reviewer', '77.9', '97.2'],
          ['3-agent debate', '71.9', '86.1'],
          ['Self-critique', '69.7', 'not run'],
          ['One prompt', '44.9', '95.3'],
          ['Transition tour (no AI)', '81.1', '81.1'],
        ],
        highlight: 0, note: 'Transition tour: a standard test-generation algorithm that uses no AI.' },
      { type: 'list', items: [
        'Opus with one prompt already catches 95.3%. A reviewer adds 1.9 points.',
        'Sonnet gains 33 points from a reviewer, but no Sonnet setup beats the no-AI algorithm.',
      ] },
    ],
    images: [
      { src: 'assets/fsm-agents/pipeline.png', alt: 'Diagram: agent 1 designs tests, a tool runs them, agent 2 reviews and sends instructions back, up to 3 rounds',
        caption: 'The winning setup: one agent designs tests, a second reviews them, for up to 3 rounds.', invert: true },
    ],
    how: [
      'A Python tool simulates each program, plants bugs and scores the tests.',
      'Every setup gets the same amount of model output. 60 runs per model.',
    ],
    skills: ['Agent evaluation', 'Agent orchestration', 'Python'],
    limits: [
      'Self-critique was not run on Opus.',
      'An easier set of programs was too easy (94–100% for every setup), so only the hard set counts.',
    ],
  },

  {
    id: 'meccan-medinan',
    thumb: { src: 'assets/meccan-medinan/meccan-words.png', invert: true },   // most frequent words in Meccan chapters
    title: 'Sorting Quran chapters by origin',
    section: 'research',
    date: '2026-11',
    tags: ['scikit-learn'],
    summary: 'A text classifier that sorts Quran chapters into Meccan or Medinan, including disputed ones.',
    overview: [
      'Quran chapters are traditionally grouped by where they were revealed: Mecca or Medina. For some chapters the group is disputed.',
      'I trained a text classifier on the agreed chapters, then asked it about the disputed ones.',
    ],
    result: { value: '20 of 20', label: 'chapters it had never seen, grouped correctly' },
    results: [
      { type: 'bars', title: 'Disputed chapters long enough to judge (0 = Meccan, 1 = Medinan)', max: 1,
        items: [
          { label: 'al-Saff', value: 0.77, highlight: true },
          { label: 'al-Taghabun', value: 0.76, highlight: true },
          { label: 'al-Bayyinah', value: 0.65, highlight: true },
          { label: 'al-Hajj', value: 0.53 },
          { label: 'al-Ra’d', value: 0.42 },
        ],
        ref: { value: 0.5, label: 'midpoint' },
        note: 'Average score over each chapter’s verses. Orange: reads as Medinan, even next to Meccan passages of the same length. Grey: same-length passages from agreed chapters of both kinds score like this, so the model can’t tell.' },
      { type: 'list', items: [
        'Of 14 disputed chapters, 3 read as Medinan and 2 are unclear.',
        'The other 9 are shorter than any Medinan chapter, so there is nothing fair to compare them with.',
      ] },
    ],
    how: [
      'Split by chapter, so no chapter appears in both training and test.',
      'Removed repeated verses so the model can’t memorise them.',
      'Features: short letter sequences, which beat verse length alone.',
    ],
    skills: ['scikit-learn', 'Python'],
    limits: [
      'Only 20 test chapters, so one mistake costs 5 points.',
      'Far fewer Medinan chapters than Meccan ones.',
    ],
  },

  {
    id: 'unlearning-survey',
    thumb: { src: 'assets/unlearning-survey/silo.png', invert: true, fit: 'contain' },
    title: 'Survey of machine unlearning',
    section: 'research',
    date: '2026-10',
    team: 'team of 3',
    tags: ['LaTeX'],
    summary: 'A literature review of methods that make models forget data, and what each one guarantees.',
    overview: [
      'Written for readers choosing a method. For each one, it covers the cost and how close the result gets to a full retrain.',
    ],
    images: [
      { src: 'assets/unlearning-survey/silo.png', alt: 'Diagram: a language model trained on low-risk data, with high-risk data kept in a separate searchable store',
        caption: 'From my section: SILO keeps risky data in a separate store the model searches, instead of inside the model. Deleting it from the store removes it completely.', invert: true },
    ],
    myPart: [
      'Introduction and definitions.',
      'The section on exact unlearning: 7 methods whose result matches a full retrain.',
    ],
  },

  {
    id: 'reciter-id',
    title: 'Recognising Quran reciters from audio',
    section: 'projects',
    date: '2026-10',
    status: 'in progress',
    team: 'solo',
    tags: ['Python'],
    summary: 'An app that finds which known recording a few seconds of Quran audio come from, and names its reciter.',
    repo: { url: 'https://github.com/Mostista/ReciterProject', private: true },
    overview: [
      'Record a few seconds of a recitation on a phone. The app looks it up in an index of known recordings, like Shazam does for songs, and names the reciter.',
    ],
    result: { value: '91.9%', label: 'of 5-second clips named correctly. The rest get “no match”, never a wrong name.' },
    results: [
      { type: 'bars', title: 'Correct answers by clip length', subtitle: 'higher is better', format: '{v}%', max: 100,
        items: [
          { label: '1 s', value: 57.2 },
          { label: '2 s', value: 81.4 },
          { label: '3 s', value: 87.7 },
          { label: '5 s', value: 91.9 },
          { label: '8 s', value: 94.0 },
        ],
        note: 'Averaged over 6 levels of background noise.' },
      { type: 'list', items: [
        'Wrong names: 0 in 61,920 test clips.',
        'Real recordings made in a car: 99% of 130 clips correct.',
      ] },
    ],
    how: [
      'Turn the clip into fingerprints: pairs of the loudest frequency peaks.',
      'Look them up in an index of all recordings. The recording with the most matches that line up in time wins.',
    ],
    skills: ['Python'],
    limits: [
      'Largest index built so far: 74 hours of audio.',
      'Playback through a phone speaker is simulated.',
    ],
    more: [
      { type: 'list', items: [
        'One lookup takes 1.5 ms, down from 2.6 s in the first version.',
        'Compression cut the index size by 35%.',
      ] },
    ],
  },

  {
    id: 'agent-console',
    thumb: { src: 'assets/agent-console/thumb.jpg' },
    title: 'Agent Console',
    section: 'projects',
    date: '2026-11',
    team: 'solo',
    tags: ['TypeScript', 'React'],
    summary: 'A local app that splits a coding task across several Claude Code agents and checks their work.',
    repo: { url: 'https://github.com/Mostista/agent-console', private: true },
    overview: [
      'One agent splits a coding task, helper agents do the parts, and the console checks each result before accepting it.',
    ],
    results: [
      { type: 'list', items: [
        'Agents often failed on long shell commands: 1.8 failures per run. Saving each long command to a script file first cut this to 0.2 (about 1,000 runs).',
      ] },
    ],
    images: [
      { src: 'assets/agent-console/activity.jpg', alt: 'Agent Console showing an agent graph and an activity feed',
        caption: 'The activity feed after a restart in the middle of a task. The agents picked up where they stopped.' },
    ],
    how: [
      'A live graph of every agent, an inbox for their questions, and the files they changed.',
      'Keeps running through app restarts, usage limits and dropped connections.',
      'Agents get the console’s own tools through MCP, the standard plug-in protocol for AI tools.',
    ],
    skills: ['Agent orchestration', 'Agent evaluation', 'MCP', 'TypeScript', 'React', 'Node.js'],
  },

  {
    id: 'wsn-lora',
    thumb: { src: 'assets/wsn-lora/thumb.png', invert: true },
    title: 'Solar-powered sensor network',
    section: 'projects',
    date: '2026-12',
    team: 'team of 4',
    tags: ['Python', 'LoRaWAN'],
    summary: 'Battery-free solar sensors. A server gives each measurement job to the node with the most stored energy.',
    overview: [
      'Four sensor nodes with no battery measure humidity, temperature and gas. A solar panel charges a capacitor on each one, and they talk over LoRaWAN, a long-range low-power radio.',
      'A server sends each measurement request to the node with the most stored energy.',
    ],
    result: { value: '84 s vs. 113 s', label: 'average time from request to measurement: energy-based rule vs. a random node, one 24-hour run each' },
    results: [
      { type: 'table', title: '24 hours outdoors, 4 nodes, one run per method',
        columns: ['', 'Energy-based rule', 'Exact optimiser', 'Random'],
        rows: [
          ['Average wait', '84 s', '93 s', '113 s'],
          ['Requests served', '98%', '100%', '100%'],
        ] },
      { type: 'list', items: [
        'The 2% missed all came from one server restart.',
      ] },
    ],
    images: [
      { src: 'assets/wsn-lora/schedule.png', alt: 'Timeline of four sensor nodes sleeping, sensing, sending and receiving in time slots',
        caption: 'Each node gets its own time slot to talk, and sleeps the rest of the time.', invert: true },
    ],
    myPart: [
      'The server stack: ChirpStack, Node-RED, InfluxDB, Grafana.',
      'Three swappable ways to assign jobs, including an exact optimiser (a MILP).',
      'Time-slot scheduling, and the experiments.',
      'Found and fixed a bug that lost about 40% of commands.',
    ],
    skills: ['Optimisation (MILP)', 'LoRaWAN', 'Grafana / InfluxDB', 'Flask', 'Python'],
    limits: [
      'Each method ran once, on a different day, so the weather differs. The energy-based rule beating the exact optimiser may be down to that.',
    ],
    more: [
      { type: 'table', title: 'Time to decide who takes a job',
        columns: ['', 'Energy-based rule', 'Exact optimiser', 'Random'],
        rows: [['Time', '0.039 ms', '11.3 ms', '0.031 ms']] },
    ],
  },

  {
    id: 'property-db',
    thumb: { src: 'assets/property-db/thumb.png', invert: true },
    title: 'Property management database',
    section: 'projects',
    date: '2026-11',
    tags: ['SQL', 'Python'],
    summary: 'A database and desktop app for tracking buildings, leases, tenants and repairs.',
    overview: [
      'A database for a property company that tracks buildings, units, owners, tenants, leases, rent cheques and repair requests.',
    ],
    images: [
      { src: 'assets/property-db/eer.png', alt: 'Entity-relationship diagram of the property database',
        caption: 'The data model.', invert: true },
    ],
    how: [
      '18 SQL queries for the company’s reports.',
      'A Python desktop app (Tkinter) on top of SQLite.',
    ],
    skills: ['SQL', 'Python'],
  },

  {
    id: 'fedlearn',
    title: 'Federated learning for smart meters',
    section: 'projects',
    date: '2026-05',
    team: 'team of 2',
    tags: ['Flask', 'scikit-learn'],
    summary: 'Smart-meter users train a shared model without sending their electricity data.',
    repo: { url: 'https://github.com/Mostista/FedLearn', private: true },
    overview: [
      'Electricity data never leaves each user’s side. Only the trained model is sent, and the server merges everyone’s models into a shared one.',
    ],
    how: [
      'Separate dashboards for users and the company.',
      'The server keeps every version of the shared model.',
    ],
    skills: ['Federated learning', 'Flask', 'scikit-learn'],
    limits: ['A working demo. It was never tested on held-out data.'],
  },

  {
    id: 'advising-portal',
    title: 'Student advising portal',
    section: 'projects',
    date: '2025-05',
    tags: ['Java', 'Spring Boot'],
    summary: 'A degree planner that checks prerequisites and suggests next courses.',
    overview: [
      'Students see their degree plan and what they can take next, based on prerequisites and the credits still needed.',
    ],
    how: [
      'Covers the 30 courses of one degree plan, with their prerequisites.',
      'A Spring Boot service suggests up to 5 courses for next term.',
    ],
    skills: ['Java', 'SQL'],
  },

];

/* TEMPLATE — copy, fill in, add to the array. Full schema in CLAUDE.md.
{
  id: 'kebab-id',                     // URL: /#p/kebab-id
  title: 'Plain title, ≤ 6 words',
  section: 'projects',                // 'research' or 'projects'
  date: 'YYYY-MM',
  team: 'solo',                       // 'solo' | 'team of N'
  tags: ['Python'],                   // tech only, ≤ 2
  summary: 'One sentence a non-expert understands.',      // on the card
  repo: { url: 'https://github.com/Mostista/x', private: false },
  overview: ['What it is and why, 1–2 sentences.'],
  result: { value: '91.9%', label: 'what it measures, compared to what' },
  results: [ { type: 'bars', ... } ],  // one chart or table, plus a short list
  images: [{ src: 'assets/kebab-id/x.png', alt: '…', caption: '…', invert: false }],  // invert: white diagrams → dark
  how: ['…'],                          // or myPart: [...] for team projects
  skills: ['Python'],                  // names from PROFILE.about.skillGroups
  limits: ['…'],
  more: [ { type: 'table', ... } ],    // optional, collapsed "All numbers"
},
*/
