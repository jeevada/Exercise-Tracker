const express = require('express')
const app = express()
const cors = require('cors')
require('dotenv').config()
const bodyParser = require('body-parser');
const { v4: uuidv4 } = require('uuid'); // generate unique IDs

app.use(cors())
app.use(express.static('public'))
app.use(bodyParser.urlencoded({ extended: false }));
app.use(express.json());

// In-memory storage
const users = [];
const exercises = [];

app.get('/', (req, res) => {
  res.sendFile(__dirname + '/views/index.html')
});

// Create new user
app.post('/api/users', (req, res) => {
  const username = req.body.username;
  const _id = uuidv4();
  const user = { username, _id };
  users.push(user);
  res.json(user); // { username, _id }
});

// Add exercise for user
app.post('/api/users/:_id/exercises', (req, res) => {
  const user = users.find(u => u._id === req.params._id);
  if (!user) return res.json({ error: 'User not found' });

  const { description, duration, date } = req.body;

  // Use provided date or current date
  const exerciseDate = date ? new Date(date) : new Date();

  const exercise = {
    username: user.username,
    description,
    duration: Number(duration),
    date: exerciseDate.toDateString(),
    _id: user._id
  };

  exercises.push(exercise);

  // Return response matching FCC's structure
  res.json(exercise);
});

// Get exercise log
app.get('/api/users/:_id/logs', (req, res) => {
  const user = users.find(u => u._id === req.params._id);
  if (!user) return res.json({ error: 'User not found' });

  let userExercises = exercises.filter(e => e._id === user._id);

  const from = req.query.from ? new Date(req.query.from) : null;
  const to = req.query.to ? new Date(req.query.to) : null;
  const limit = req.query.limit ? Number(req.query.limit) : null;

  if (from) userExercises = userExercises.filter(e => new Date(e.date) >= from);
  if (to) userExercises = userExercises.filter(e => new Date(e.date) <= to);
  if (limit) userExercises = userExercises.slice(0, limit);

  // Prepare log array (remove username and _id from each exercise)
  const log = userExercises.map(e => ({
    description: e.description,
    duration: e.duration,
    date: e.date
  }));

  res.json({
    username: user.username,
    count: log.length,
    _id: user._id,
    log
  });
});

// get all users
app.get('/api/users', (req, res) => {
  res.json(users);
});


const listener = app.listen(process.env.PORT || 3000, () => {
  console.log('Your app is listening on port ' + listener.address().port)
})
