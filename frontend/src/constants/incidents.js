export const STAGES = [
  { id: 'triage', match: 'Triage', label: 'Triage', role: 'Classify log' },
  { id: 'investigator', match: 'Investigator', label: 'Investigate', role: 'Fetch source' },
  { id: 'patcher', match: 'Patcher', label: 'Patch', role: 'Sandbox check' },
  { id: 'release', match: 'Release', label: 'Release', role: 'Open PR' },
];

export const PRESETS = [
  {
    id: 'protein-reduce',
    name: 'Bug: reduce',
    type: 'bug',
    filePath: 'demo-bug.js',
    errorLog:
      "TypeError: Cannot read properties of undefined (reading 'reduce') at getAverageProtein (demo-bug.js:9:23)",
  },
  {
    id: 'calories-map',
    name: 'Bug: map',
    type: 'bug',
    filePath: 'demo-bug.js',
    errorLog:
      "TypeError: Cannot read properties of undefined (reading 'map') at getTotalCalories (demo-bug.js:2:16)",
  },
  {
    id: 'auth-401',
    name: '401 Noise',
    type: 'noise',
    filePath: 'src/App.jsx',
    errorLog: 'User entered wrong password (401 Unauthorized)',
  },
];
