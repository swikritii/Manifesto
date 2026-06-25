const express = require('express');
const cors = require('cors');
require('dotenv').config();
const connectDB = require('./config/db');
const startLetterRevealJob = require('./jobs/letterReveal');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const port = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

// Start background cron jobs
startLetterRevealJob();

app.use(cors());
app.use(express.json());

// Routes Registry
app.use('/api/auth', require('./routes/auth'));
app.use('/api/goals', require('./routes/goals'));
app.use('/api/board', require('./routes/board'));
app.use('/api/moods', require('./routes/moods'));
app.use('/api/letters', require('./routes/letters'));
app.use('/api/tasks', require('./routes/tasks'));

app.get('/', (req, res) => {
  res.send('Manifesto API is running');
});

// Global Error Handler
app.use(errorHandler);

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
