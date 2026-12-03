/*
 * profile.js — everything that isn't a project. Projects live in data/projects.js.
 * See CLAUDE.md.
 */
window.PROFILE = {
  name: 'Mohammad Al Atrash',
  handle: 'Mostista',                                 // GitHub username
  role: 'ML student · machine unlearning',           // short line next to the name in the nav

  links: [
    { label: 'GitHub', href: 'https://github.com/Mostista' },
  ],

  // Page sections, in order. A project's `section` must match an `id`.
  sections: [
    { id: 'research', title: 'Research' },
    { id: 'projects', title: 'Projects' },
  ],

  about: {
    // One or two short paragraphs. Plain words.
    text: [
      'I’m Mohammad Al Atrash, a machine learning student.',
      'Most of my work is on machine unlearning: making a trained model forget some of its data without training it again. I also build tools that run AI agents and measure how well they work.',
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
