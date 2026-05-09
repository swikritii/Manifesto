const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.send('Manifesto API is running');
});

// Import placeholder routes
// app.use('/api/auth', require('./routes/auth'));
// app.use('/api/goals', require('./routes/goals'));
// app.use('/api/board', require('./routes/board'));
// app.use('/api/moods', require('./routes/moods'));
// app.use('/api/letters', require('./routes/letters'));

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
