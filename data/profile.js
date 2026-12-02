/*
 * profile.js — everything that isn't a project. Projects live in data/projects.js.
 * See CLAUDE.md.
 */
window.PROFILE = {
  name: 'Mostista',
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
    text: 'Machine learning student. Mostly machine unlearning; also evaluating AI agents.',
    // Each skill links to the projects that list it in `skills`.
    // A skill with no project behind it is not shown.
    skillGroups: [
      { title: 'ML', skills: ['PyTorch', 'Vision transformers', 'scikit-learn', 'Evaluation design', 'Membership inference', 'Federated learning'] },
      { title: 'Agents', skills: ['Agent orchestration', 'Agent evaluation', 'MCP'] },
      { title: 'Systems', skills: ['Audio fingerprinting', 'Inverted indexes', 'MILP', 'LoRaWAN', 'Grafana / InfluxDB'] },
      { title: 'Code', skills: ['Python', 'TypeScript', 'React', 'Node.js', 'Flask', 'Java', 'SQL', 'LaTeX'] },
    ],
  },
};
