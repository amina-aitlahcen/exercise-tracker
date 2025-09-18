const express = require('express');
const app = express();
const cors = require('cors');
require('dotenv').config();
const { v4: uuidv4 } = require('uuid');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());
app.use(express.static('public'));

app.get('/', (req, res) => {
  res.sendFile(__dirname + '/views/index.html');
});

// ----------------------------------
// Base de données en mémoire
// ----------------------------------
let users = [];          // stocke les utilisateurs
let exercises = {};      // stocke les exercices par userId

// ----------------------------------
// Créer un utilisateur
// POST /api/users
// ----------------------------------
app.post('/api/users', (req, res) => {
  const username = req.body.username;
  if (!username) return res.status(400).json({ error: 'Username required' });

  const newUser = {
    username,
    _id: uuidv4()
  };

  users.push(newUser);
  res.json(newUser);
});

// ----------------------------------
// Récupérer tous les utilisateurs
// GET /api/users
// ----------------------------------
app.get('/api/users', (req, res) => {
  res.json(users);
});

// ----------------------------------
// Ajouter un exercice
// POST /api/users/:_id/exercises
// ----------------------------------
app.post('/api/users/:_id/exercises', (req, res) => {
  const userId = req.params._id;
  const { description, duration, date } = req.body;

  const user = users.find(u => u._id === userId);
  if (!user) return res.status(404).json({ error: 'User not found' });

  const exercise = {
    description,
    duration: parseInt(duration),
    date: date ? new Date(date).toDateString() : new Date().toDateString()
  };

  if (!exercises[userId]) exercises[userId] = [];
  exercises[userId].push(exercise);

  res.json({
    username: user.username,
    _id: user._id,
    ...exercise
  });
});

// ----------------------------------
// Récupérer le journal d’exercices
// GET /api/users/:_id/logs
// ----------------------------------
app.get('/api/users/:_id/logs', (req, res) => {
  const userId = req.params._id;
  const user = users.find(u => u._id === userId);
  if (!user) return res.status(404).json({ error: 'User not found' });

  let log = exercises[userId] || [];

  // Filtrage optionnel
  const { from, to, limit } = req.query;
  if (from) log = log.filter(e => new Date(e.date) >= new Date(from));
  if (to) log = log.filter(e => new Date(e.date) <= new Date(to));
  if (limit) log = log.slice(0, parseInt(limit));

  res.json({
    username: user.username,
    _id: user._id,
    count: log.length,
    log
  });
});

// ----------------------------------
// Démarrer le serveur
// ----------------------------------
const listener = app.listen(process.env.PORT || 3000, () => {
  console.log('Your app is listening on port ' + listener.address().port);
});
