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
    title: 'Machine unlearning for medical images',
    section: 'research',
    featured: true,
    date: '2026-11',
    team: 'team of 3',
    tags: ['PyTorch'],
    summary: 'Make a skin-lesion classifier forget 10% of its training data without retraining it.',
    repo: { url: 'https://github.com/Mostista/pcd-unlearning-dermamnist', private: true },
    links: [{ label: 'Write-up (GitHub README)', href: 'https://github.com/Mostista/Mostista#machine-unlearning-for-a-medical-image-classifier' }],
    overview: [
      'When someone asks for their data to be deleted, the safe fix is to retrain the model without it. That is slow.',
      'Our method updates the existing model for a short time instead, until it behaves like a model that never saw the data.',
    ],
    result: { value: '6× closer', label: 'to a model retrained from scratch than the next-best method' },
    results: [
      { type: 'bars', title: 'Gap to a model retrained from scratch (accuracy points, lower is better)',
        items: [
          { label: 'Ours', value: 0.47, highlight: true },
          { label: 'Amnesiac', value: 2.85 },
          { label: 'NegGrad+', value: 3.75 },
          { label: 'SCRUB', value: 7.99 },
          { label: 'No unlearning', value: 11.85 },
        ],
        note: 'Average gap over test, kept, forgotten and attack accuracy. Two retrains from scratch differ by 0.35, so 0.47 is close to noise.' },
      { type: 'list', items: [
        '18 minutes, vs. 83 minutes to retrain.',
        'An attack that tries to spot training images is at chance (50%) on the forgotten ones.',
      ] },
    ],
    images: [
      { src: 'assets/unlearning/dermamnist-classes.jpg', alt: 'Seven skin-lesion photos, one per class',
        caption: 'One image from each of the 7 classes in DermaMNIST, the public dataset we used.' },
    ],
    how: [
      'One objective lowers the model’s confidence on forgotten images to its level on images it has never seen.',
      'A second objective keeps predictions on all other images unchanged.',
      'An existing optimiser, Priority-Constrained Descent, puts forgetting first and protects the rest.',
    ],
    skills: ['PyTorch', 'Vision transformers', 'Python', 'LaTeX'],
    limits: [
      'One dataset, one model, three seeds.',
      'Needs extra labelled images the model never trained on.',
      'Baselines are our own re-implementations.',
    ],
    more: [
      { type: 'table', title: 'Accuracy (%) per image group, average of 3 seeds. Attack: how often the attack is right on forgotten images. Gap: average distance to the retrain.',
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
    ],
  },

  {
    id: 'fsm-agents',
    title: 'AI agents writing software tests',
    section: 'research',
    date: '2026-12',
    tags: ['Python', 'Claude'],
    summary: 'Tested whether teams of AI agents write better software tests than one prompt.',
    overview: [
      'Claude models wrote tests for 15 small programs, each described as a state machine (states and the moves between them). I compared one prompt with three multi-agent setups.',
      'A test suite scores by how many deliberately planted bugs it catches.',
    ],
    result: { value: '44.9% → 77.9%', label: 'bugs caught by Claude Sonnet, one prompt vs. a designer + reviewer pair. A classic algorithm with no AI catches 81.1%.' },
    results: [
      { type: 'table', title: 'Bugs caught by each Claude model (%), higher is better',
        columns: ['Setup', 'Sonnet', 'Opus'],
        rows: [
          ['Designer + reviewer', '77.9', '97.2'],
          ['3-agent debate', '71.9', '86.1'],
          ['Self-critique', '69.7', 'not run'],
          ['One prompt', '44.9', '95.3'],
          ['Classic algorithm, no AI', '81.1', '81.1'],
        ],
        highlight: 0 },
      { type: 'list', items: [
        'Every Opus setup beats the no-AI method. No Sonnet setup does.',
        'A reviewer agent helps Sonnet the most. Opus does well on its own.',
      ] },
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
    title: 'Quran chapter classifier: Meccan vs. Medinan',
    section: 'research',
    date: '2026-11',
    tags: ['scikit-learn'],
    summary: 'Tell the two groups of chapters apart from the text alone.',
    overview: [
      'Quran chapters are traditionally grouped by where they were revealed: Mecca or Medina. For some chapters the group is disputed.',
      'I trained a text classifier on the agreed chapters, then asked it about the disputed ones.',
    ],
    result: { value: '20 of 20', label: 'chapters it had never seen, grouped correctly' },
    results: [
      { type: 'bars', title: 'Disputed chapters long enough to judge (model score, 1 = Medinan)', max: 1,
        items: [
          { label: 'al-Saff', value: 0.77, highlight: true },
          { label: 'al-Taghabun', value: 0.76, highlight: true },
          { label: 'al-Bayyinah', value: 0.65, highlight: true },
          { label: 'al-Hajj', value: 0.53 },
          { label: 'al-Ra’d', value: 0.42 },
        ],
        ref: { value: 0.5, label: 'undecided' },
        note: 'Average score over each chapter’s verses. Orange: reads as Medinan. Grey: too close to call.' },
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
    title: 'Survey of machine unlearning',
    section: 'research',
    date: '2026-10',
    team: 'team of 3',
    tags: ['LaTeX'],
    summary: 'Methods for making models forget data, and what each one guarantees.',
    overview: [
      'A written review of the field, for readers who need to choose a method: how much each one costs, and how close it gets to a full retrain.',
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
    tags: ['Python', 'Numba'],
    summary: 'Shazam-style audio fingerprinting that names the Quran reciter from a short clip.',
    repo: { url: 'https://github.com/Mostista/ReciterProject', private: true },
    overview: [
      'Record a few seconds of a recitation on a phone, and the app names the reciter.',
      'It matches audio fingerprints against an index of known recordings, like Shazam does for songs.',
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
        'Real recordings in a car: 99% of 130 clips correct.',
      ] },
    ],
    how: [
      'Turn the clip into fingerprints: pairs of the loudest frequency peaks.',
      'Look them up in an index of all recordings. The recording with the most matches that line up in time wins.',
    ],
    skills: ['Python'],
    limits: [
      'Largest index actually built: 74 hours of audio.',
      'Phone playback is simulated.',
    ],
    more: [
      { type: 'list', items: [
        'Wrong names: 0 in 61,920 test clips.',
        'One lookup takes 1.5 ms, down from 2.6 s in the first version.',
        'Compression cut the index size by 35%.',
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
    repo: { url: 'https://github.com/Mostista/agent-console', private: true },
    overview: [
      'One agent splits a coding task, helper agents do the parts, and the console checks each result before accepting it.',
    ],
    result: { value: '1.8 → 0.2', label: 'failed shell commands per agent run, before vs. after my fix (about 1,000 runs)' },
    results: [
      { type: 'list', items: [
        'Agents kept failing on long shell commands. The fix saves a long command to a script file and runs it from there.',
      ] },
    ],
    images: [
      { src: 'assets/agent-console/activity.jpg', alt: 'Agent Console showing an agent graph and an activity feed',
        caption: 'The activity feed after the console restarted mid-task. The agents carried on.' },
    ],
    how: [
      'A live graph of every agent, an inbox for their questions, and the files they changed.',
      'Survives restarts, usage limits and lost connections.',
      'Agents get the console’s own tools through MCP, the standard plug-in protocol for AI tools.',
    ],
    skills: ['Agent orchestration', 'Agent evaluation', 'MCP', 'TypeScript', 'React', 'Node.js'],
  },

  {
    id: 'wsn-lora',
    title: 'Solar sensor network over LoRaWAN',
    section: 'projects',
    date: '2026-12',
    team: 'team of 4',
    tags: ['Python', 'LoRaWAN'],
    summary: 'Solar-powered sensors that split measurement jobs by how much energy each has stored.',
    overview: [
      'Four battery-free sensor nodes measure humidity, temperature and gas, and talk over LoRaWAN, a long-range low-power radio. A server decides which node takes each request, based on how much energy each one has stored.',
    ],
    result: { value: '84 s', label: 'average wait per request, vs. 113 s when jobs go to a random node' },
    results: [
      { type: 'table', title: '24 hours outdoors, 4 nodes, one run per method',
        columns: ['', 'My rule of thumb', 'Exact optimiser', 'Random'],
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
        caption: 'Each node gets its own time slot to talk, and sleeps the rest of the time.' },
    ],
    myPart: [
      'The server stack: ChirpStack, Node-RED, InfluxDB, Grafana.',
      'Three swappable ways to assign jobs, including an exact optimiser (a MILP).',
      'Time-slot scheduling, and the experiments.',
      'Found and fixed a bug that lost about 40% of commands.',
    ],
    skills: ['Optimisation (MILP)', 'LoRaWAN', 'Grafana / InfluxDB', 'Flask', 'Python'],
    limits: [
      'Each method ran once, on a different day, so the weather differs. The rule of thumb beating the exact optimiser may be down to that.',
    ],
    more: [
      { type: 'table', title: 'Time to decide who takes a job',
        columns: ['', 'My rule of thumb', 'Exact optimiser', 'Random'],
        rows: [['Time', '0.039 ms', '11.3 ms', '0.031 ms']] },
    ],
  },

  {
    id: 'property-db',
    title: 'Property management database',
    section: 'projects',
    date: '2026-11',
    tags: ['SQL', 'Python'],
    summary: 'Buildings, leases, tenants and maintenance in one database, with a desktop app on top.',
    overview: [
      'A database for a property company that tracks buildings, units, owners, tenants, leases, rent cheques and repair requests.',
    ],
    images: [
      { src: 'assets/property-db/eer.png', alt: 'Entity-relationship diagram of the property database',
        caption: 'The data model. Click to open it full size.' },
    ],
    how: [
      'Data model first, then the tables.',
      '18 SQL queries for the reports the company needs.',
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
    summary: 'Each user trains on their own meter data and shares only the model weights.',
    repo: { url: 'https://github.com/Mostista/FedLearn', private: true },
    overview: [
      'Electricity data never leaves each user’s side. Only the trained model is sent, and the server merges everyone’s models into a shared one.',
    ],
    how: [
      'Separate dashboards for users and the company.',
      'Each merge produces a new numbered version of the shared model.',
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
    summary: 'A degree plan that knows prerequisites and suggests what to take next.',
    overview: [
      'Students see their degree plan and what they can take next, based on prerequisites and the credits still needed.',
    ],
    how: [
      'About 30 courses mapped with their prerequisites.',
      'A Spring Boot service suggests up to 5 courses.',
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
  images: [{ src: 'assets/kebab-id/x.png', alt: '…', caption: '…' }],
  how: ['…'],                          // or myPart: [...] for team projects
  skills: ['Python'],                  // names from PROFILE.about.skillGroups
  limits: ['…'],
  more: [ { type: 'table', ... } ],    // optional, collapsed "All numbers"
},
*/
