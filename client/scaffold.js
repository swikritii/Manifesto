const fs = require('fs');
const path = require('path');

const clientSrc = path.join(__dirname, 'src');

const filesToCreate = [
  'components/Board/index.jsx',
  'components/Goals/index.jsx',
  'components/Checklist/index.jsx',
  'components/Bubbles/index.jsx',
  'components/Affirmation/index.jsx',
  'components/Letter/index.jsx',
  'components/Streak/index.jsx',
  'components/UI/index.jsx',
  'pages/Dashboard.jsx',
  'pages/Board.jsx',
  'pages/Goals.jsx',
  'pages/Profile.jsx',
  'pages/Auth.jsx',
  'hooks/useGoals.js',
  'hooks/useMood.js',
  'hooks/useStreak.js',
  'hooks/useAuth.js',
  'context/AuthContext.jsx',
  'context/ThemeContext.jsx',
  'api/goals.js',
  'api/board.js',
  'api/moods.js',
  'api/auth.js',
  'api/letters.js'
];

filesToCreate.forEach(file => {
  const fullPath = path.join(clientSrc, file);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, `// Placeholder for ${file}\n`);
});

console.log('Scaffolding complete for client.');
