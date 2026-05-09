import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const clientSrc = path.join(__dirname, 'client', 'src');
const serverDir = path.join(__dirname, 'server');

const clientFiles = [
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

const serverFiles = [
  'routes/auth.js',
  'routes/goals.js',
  'routes/board.js',
  'routes/moods.js',
  'routes/letters.js',
  'middleware/authGuard.js',
  'middleware/errorHandler.js',
  'jobs/wrapup.js',
  'jobs/letterReveal.js'
];

clientFiles.forEach(file => {
  const fullPath = path.join(clientSrc, file);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, `// Placeholder for ${file}\n`);
});

serverFiles.forEach(file => {
  const fullPath = path.join(serverDir, file);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, `// Placeholder for ${file}\n`);
});

console.log('Scaffolding complete.');
