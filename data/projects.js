/*
 * projects.js — one object per project. See CLAUDE.md before editing.
 * Every number comes from the project's own files. Keep text short.
 * Cards sort by `featured`, then `date` (newest first).
 */
window.PROJECTS = [

  {
    id: 'unlearning',
    title: 'Machine unlearning for medical images',
    section: 'research',
    featured: true,
    date: '2026-11',
    team: 'team of 3',
    tags: ['PyTorch', 'ViT'],
    summary: 'Make a skin-lesion classifier forget 10% of its training data without retraining it.',
    result: { value: '6×', label: 'closer to retraining from scratch than the next-best method' },
    links: [{ label: 'Write-up', href: 'https://github.com/Mostista' }],
    chart: {
      title: 'Difference from retraining from scratch (lower is better)',
      items: [
        { label: 'Ours', value: 0.47, hi: true },
        { label: 'Amnesiac', value: 2.85 },
        { label: 'NegGrad+', value: 3.75 },
        { label: 'SCRUB', value: 7.99 },
        { label: 'No unlearning', value: 11.85 },
      ],
    },
    skills: ['PyTorch', 'Vision transformers', 'Evaluation design', 'Membership inference', 'Python', 'LaTeX'],
    blocks: [
      { type: 'text', body: ['Runs in 18 min vs. 83 min for a retrain. A membership attack on the forgotten images drops from 70% to 50% success, a coin flip.'] },
      { type: 'bars', title: 'Difference from retraining from scratch', subtitle: 'average of 4 metrics, lower is better',
        items: [
          { label: 'Ours', value: 0.47, highlight: true },
          { label: 'Amnesiac', value: 2.85 },
          { label: 'NegGrad+', value: 3.75 },
          { label: 'SCRUB', value: 7.99 },
          { label: 'No unlearning', value: 11.85 },
        ],
        note: 'DermaMNIST, ViT-Tiny, test set, 3 seeds. Two separate retrains differ by 0.35.' },
      { type: 'list', title: 'Method', items: [
        'Push confidence on forgotten images down to the level of unseen images.',
        'A second loss keeps every other prediction unchanged.',
        'Priority-Constrained Descent: forgetting goes first; other predictions are protected.',
      ] },
      { type: 'fold', title: 'Full results', blocks: [
        { type: 'table',
          columns: ['Model', 'Test', 'Kept', 'Forgotten', 'Attack', 'Gap'],
          rows: [
            ['Retrain (target)', '76.31', '100.00', '75.10', '48.79', '0'],
            ['No unlearning', '77.19', '100.00', '100.00', '70.42', '11.85'],
            ['Amnesiac', '74.85', '99.43', '70.19', '44.25', '2.85'],
            ['NegGrad+', '75.00', '88.90', '74.19', '50.49', '3.75'],
            ['SCRUB', '72.77', '78.14', '76.24', '54.20', '7.99'],
            ['Ours', '76.14', '99.98', '74.70', '50.08', '0.47'],
            ['Second retrain', '76.51', '100.00', '74.48', '49.39', '0.35'],
          ],
          highlight: 5 },
      ] },
      { type: 'fold', title: 'Limits', blocks: [
        { type: 'list', items: [
          'One dataset, one model, three seeds.',
          'Baselines are our re-implementations, run once per seed.',
          'Needs 503 labelled images the model has never seen.',
          'Test set opened once, after the method was fixed.',
        ] },
      ] },
    ],
  },

  {
    id: 'fsm-agents',
    title: 'AI agents writing software tests',
    section: 'research',
    date: '2026-12',
    tags: ['Python', 'Claude'],
    summary: 'Do multi-agent setups write better tests than a single prompt?',
    result: { value: '44.9% → 77.9%', label: 'bugs caught, one prompt vs. designer + reviewer agents · no-AI baseline 81.1%' },
    skills: ['Agent evaluation', 'Agent orchestration', 'Evaluation design', 'Python'],
    blocks: [
      { type: 'bars', title: 'Bugs caught (Claude Sonnet)', subtitle: '15 state machines, 2,800 planted bugs', format: '{v}%', max: 100,
        items: [
          { label: 'Designer + reviewer', value: 77.9, highlight: true },
          { label: '3-agent debate', value: 71.9 },
          { label: 'Self-critique', value: 69.7 },
          { label: 'One prompt', value: 44.9 },
        ],
        ref: { value: 81.1, label: 'no-AI baseline 81.1%' } },
      { type: 'bars', title: 'Bugs caught (Claude Opus)', subtitle: 'same machines; self-critique not run', format: '{v}%', max: 100,
        items: [
          { label: 'Designer + reviewer', value: 97.2, highlight: true },
          { label: '3-agent debate', value: 86.1 },
          { label: 'One prompt', value: 95.3 },
        ],
        ref: { value: 81.1, label: 'no-AI baseline 81.1%' } },
      { type: 'list', title: 'Finding', items: [
        'Structure helps the weaker model a lot; the stronger one barely needs it.',
        'Debate was never the best setup.',
      ] },
      { type: 'fold', title: 'Setup', blocks: [
        { type: 'list', items: [
          'Python tool that simulates the machines, plants bugs and scores test suites.',
          'Each setup gets the same 150k-token budget. 60 runs per model.',
          'Bootstrap 95% confidence intervals.',
          'An easy pilot set saturated (94–100% for all), so the hard set decides.',
        ] },
      ] },
    ],
  },

  {
    id: 'meccan-medinan',
    title: 'Quran chapter classifier: Meccan vs. Medinan',
    section: 'research',
    date: '2026-11',
    tags: ['scikit-learn'],
    summary: 'Tell the two groups of chapters apart from the text alone.',
    result: { value: '20/20', label: 'unseen chapters classified correctly' },
    skills: ['scikit-learn', 'Evaluation design', 'Python'],
    blocks: [
      { type: 'text', body: ['Verse-level ROC AUC 0.904 on the unseen chapters; 99/100 correct in cross-validation.'] },
      { type: 'list', title: 'Method', items: [
        'Split by chapter, so no chapter is in both train and test.',
        'Removed repeated verses so the model can’t memorise them.',
        'Character n-grams beat verse length alone: AUC 0.91 vs. 0.80.',
      ] },
      { type: 'fold', title: 'Limits', blocks: [
        { type: 'list', items: [
          '20 test chapters: one mistake costs 5 points.',
          'Imbalanced classes: 80 vs. 20 chapters.',
        ] },
      ] },
    ],
  },

  {
    id: 'unlearning-survey',
    title: 'Survey of machine unlearning',
    section: 'research',
    date: '2026-10',
    team: 'team of 3',
    tags: ['LaTeX'],
    summary: 'Methods for making models forget data, and what each one guarantees. 47 references.',
    skills: ['LaTeX'],
    blocks: [
      { type: 'list', title: 'My part', items: [
        'Introduction and definitions.',
        'Exact unlearning: SISA, S3T, CAUSE, k-means, decision trees, SILO, ERASE.',
      ] },
    ],
  },

  {
    id: 'reciter-id',
    title: 'Reciter recognition from a phone recording',
    section: 'projects',
    date: '2026-10',
    status: 'in progress',
    team: 'solo',
    tags: ['Python', 'Numba'],
    summary: 'Shazam-style audio fingerprinting that names the Quran reciter from a short clip.',
    result: { value: '91.9%', label: 'correct from a 5 s clip, with 0 false matches in 61,920 tries' },
    skills: ['Audio fingerprinting', 'Inverted indexes', 'Python'],
    blocks: [
      { type: 'bars', title: 'Accuracy by clip length', subtitle: 'averaged over 6 noise levels', format: '{v}%', max: 100,
        items: [
          { label: '1 s', value: 57.2 },
          { label: '2 s', value: 81.4 },
          { label: '3 s', value: 87.7 },
          { label: '5 s', value: 91.9, highlight: true },
          { label: '8 s', value: 94.0 },
        ],
        note: 'First version at 5 s: 69.1%. Real car recordings at 5 s: 99% of 130 clips.' },
      { type: 'list', title: 'Search index', items: [
        '1.5 ms per lookup, down from 2.6 s in the first SQLite version.',
        'Tested at 1 billion entries: 81 ms per lookup.',
        'Compression cut storage by 35%.',
      ] },
      { type: 'fold', title: 'Limits', blocks: [
        { type: 'list', items: [
          'Largest index actually built: 74 hours of audio.',
          'Phone playback is simulated.',
          'The fallback speaker model isn’t built yet.',
        ] },
      ] },
    ],
  },

  {
    id: 'agent-console',
    title: 'Agent Console',
    section: 'projects',
    date: '2026-11',
    team: 'solo',
    tags: ['TypeScript', 'React'],
    summary: 'A local app that runs a team of Claude Code agents and checks their work.',
    result: { value: '1.8 → 0.2', label: 'failed commands per agent run, after one fix' },
    skills: ['Agent orchestration', 'Agent evaluation', 'MCP', 'TypeScript', 'React', 'Node.js'],
    blocks: [
      { type: 'text', body: ['Measured over ~1,000 agent runs. The same fix cut cost per run by 20% (5 runs).'] },
      { type: 'text', title: 'The fix', body: [
        'Agents kept failing on long shell commands: Git Bash caps one argument at 8,186 characters. A hook now moves long commands into a file first.',
      ] },
      { type: 'list', title: 'Features', items: [
        'Live graph of every agent; an inbox for their questions; file diffs.',
        'Survives restarts, usage limits and lost connections.',
        'Tests its own UI changes in a headless browser.',
        'An MCP server that gives agents console tools.',
      ] },
      { type: 'fold', title: 'Size', blocks: [
        { type: 'list', items: ['~47k lines of TypeScript, ~1,370 test cases.'] },
      ] },
    ],
  },

  {
    id: 'wsn-lora',
    title: 'Solar sensor network over LoRaWAN',
    section: 'projects',
    date: '2026-12',
    team: 'team of 4',
    tags: ['Python', 'MILP'],
    summary: 'Battery-free sensor nodes. I built the server, the task scheduling and the experiments.',
    result: { value: '84 s', label: 'mean request delay, 26% lower than random assignment' },
    skills: ['MILP', 'LoRaWAN', 'Grafana / InfluxDB', 'Flask', 'Python'],
    blocks: [
      { type: 'table', title: '24 hours outdoors, 4 nodes',
        columns: ['', 'Mine', 'MILP', 'Random'],
        rows: [
          ['Mean delay', '84 s', '93 s', '113 s'],
          ['Time to decide', '0.039 ms', '11.3 ms', '0.031 ms'],
          ['Lowest supply voltage', '2.960 V', '2.977 V', '2.810 V'],
          ['Requests served', '98.0%', '100%', '100%'],
        ] },
      { type: 'list', title: 'My part', items: [
        'Three swappable task-assignment algorithms.',
        'Time-slot scheduling over LoRaWAN.',
        'Server stack: ChirpStack, Node-RED, InfluxDB, Grafana.',
        'Found and fixed ~40% of commands getting lost.',
      ] },
      { type: 'fold', title: 'Limits', blocks: [
        { type: 'list', items: [
          'One run per algorithm, on different days.',
          'All of the heuristic’s missed requests came from one server restart.',
        ] },
      ] },
    ],
  },

  {
    id: 'property-db',
    title: 'Property management database',
    section: 'projects',
    date: '2026-11',
    tags: ['SQL', 'Python'],
    summary: 'Leases, units and staff in 18 tables, with a desktop app on top.',
    skills: ['SQL', 'Python'],
    blocks: [
      { type: 'list', items: [
        'Schema with subtypes and weak entities.',
        '18 queries, up to 4 levels of nesting.',
        'Tkinter desktop app on SQLite.',
      ] },
    ],
  },

  {
    id: 'fedlearn',
    title: 'Federated learning for smart meters',
    section: 'projects',
    date: '2026-05',
    team: 'team of 2',
    tags: ['Flask', 'scikit-learn'],
    summary: 'Each user trains on their own meter data and shares only the model weights.',
    skills: ['Federated learning', 'Flask', 'scikit-learn'],
    blocks: [
      { type: 'list', items: [
        'Separate user and company dashboards.',
        'Weights merged into a versioned global model.',
        'A working demo; no held-out evaluation.',
      ] },
    ],
  },

  {
    id: 'advising-portal',
    title: 'Student advising portal',
    section: 'projects',
    date: '2025-05',
    tags: ['Java', 'Spring Boot'],
    summary: 'A degree plan that knows prerequisites and suggests what to take next.',
    skills: ['Java', 'SQL'],
    blocks: [
      { type: 'list', items: [
        '~30 courses mapped with prerequisites; tracks 122 required credits.',
        'Spring Boot service recommends up to 5 courses.',
      ] },
    ],
  },

];

/* TEMPLATE — copy, fill in, add to the array. Full schema in CLAUDE.md.
{
  id: 'kebab-id',                     // URL: /#p/kebab-id
  title: 'Plain title, ≤ 6 words',
  section: 'projects',                // 'research' or 'projects'
  date: 'YYYY-MM',
  team: 'solo',                       // 'solo' | 'team of N' | 'team'
  tags: ['Python'],                   // tech only, ≤ 2
  summary: 'One sentence a non-expert understands.',
  result: { value: '91.9%', label: 'what it measures, compared to what' },  // optional
  skills: ['Python'],                 // names from PROFILE.about.skillGroups
  blocks: [ ... ],
},
*/
