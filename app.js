require('dotenv').config();

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');   // tambahkan di antara require lainnya
const authRoutes = require('./routes/authRoutes');
const { loadConfig } = require('./config');

const logger = require('./middlewares/logger');
const { notFoundHandler, errorHandler } = require('./middlewares/errorHandler');

const bibitRoutes = require('./routes/bibitRoutes');
const kebunRoutes = require('./routes/kebunRoutes');

const app = express();
const config = loadConfig();

// ---------- Middleware global ----------
app.use(logger);
app.use(cors({
  origin: process.env.CORS_ORIGIN,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
}));
app.use(express.json());

// ---------- Route dasar ----------
app.get('/', (req, res) => {
  res.send('Server Express.js berjalan!');
});

// ---------- Route per modul ----------
app.use('/bibit', bibitRoutes);
app.use('/kebun', kebunRoutes);
app.use('/auth', authRoutes);

// ---------- Handler 404 dan error handler (paling bawah) ----------
app.use(notFoundHandler);
app.use(errorHandler);

mongoose.connect(config.dbUri)
  .then(() => {
    console.log('Terhubung ke MongoDB');
    app.listen(config.port, () => console.log(`Server berjalan di http://localhost:${config.port}`));
  })
  .catch((err) => {
    console.error('Gagal terhubung:', err.message);
    process.exit(1);
  });