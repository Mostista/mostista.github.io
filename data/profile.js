/*
 * profile.js — everything that isn't a project. Projects live in data/projects.js.
 * See CLAUDE.md.
 */
window.PROFILE = {
  name: 'Mohammad Al Atrash',
  handle: 'Mostista',                                 // GitHub username
  role: 'ML student · machine unlearning',           // line under the name
  // One sentence under the name in the side column. Plain words.
  tagline: 'I work on making trained models forget data without retraining them from scratch. I also build and test AI agents that write code.',

  links: [
    { label: 'GitHub', href: 'https://github.com/Mostista' },
  ],

  // Project sections, in order. A project's `section` must match an `id`.
  sections: [
    { id: 'research', title: 'Research' },
    { id: 'projects', title: 'Projects' },
  ],

  // "Papers I build on": real papers behind the projects. Every line must be true:
  // `what` = what the paper does, `used` = what we did with it, `project` = id of our project.
  papers: [
    {
      title: 'Models Designed to Forget: Machine Unlearning via Key Deletion',
      venue: 'arXiv 2026', href: 'https://arxiv.org/abs/2603.15033', short: 'MUNKEY',
      what: 'A model that keeps each image’s information in a separate memory, so forgetting means deleting an entry.',
      used: 'We use its setup and evaluation, and re-ran its released code.',
      project: 'unlearning',
    },
    {
      title: 'Not All Objectives Are Born Equal: Priority-Constrained Descent',
      venue: 'TMLR 2026', href: 'https://arxiv.org/abs/2606.29521', short: 'PCD',
      what: 'An optimiser that follows one goal while guaranteeing progress on a second one.',
      used: 'We use it to combine our forget loss with a standard retain loss.',
      project: 'unlearning',
    },
    {
      title: 'SILO Language Models: Isolating Legal Risk in a Nonparametric Datastore',
      venue: 'ICLR 2024', href: 'https://arxiv.org/abs/2308.04430', short: 'SILO',
      what: 'A language model trained only on low-risk text. It looks up risky text in a separate store, which can be deleted later.',
      used: 'I covered it in my section of our survey.',
      project: 'unlearning-survey',
    },
  ],

  about: {
    // One or two short paragraphs. Plain words.
    text: [
      'I’m Mohammad Al Atrash, a machine learning student. My research is on machine unlearning, and I also build and test systems where several AI agents work together.',
    ],
    // Each skill links to the projects that list it in `skills`.
    // A skill with no project behind it is not shown.
    skillGroups: [
      { title: 'Machine learning', skills: ['PyTorch', 'scikit-learn', 'Vision transformers', 'Federated learning'] },
      { title: 'AI agents', skills: ['Agent orchestration', 'Agent evaluation', 'MCP'] },
      { title: 'Data & systems', skills: ['SQL', 'Optimisation (MILP)', 'LoRaWAN', 'Grafana / InfluxDB'] },
      { title: 'Languages', skills: ['Python', 'TypeScript', 'Java'] },
      { title: 'Web & tools', skills: ['React', 'Node.js', 'Flask', 'LaTeX'] },
    ],
  },
};
