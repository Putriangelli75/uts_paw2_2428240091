const app = require('../app');
const { loadConfig } = require('../config');
const { connectToDatabase } = require('../database');

const config = loadConfig();

module.exports = async function handler(req, res) {
  await connectToDatabase(config.dbUri);
  if (req.url === '/api' || req.url.startsWith('/api/')) {
    req.url = req.url.slice(4) || '/';
  }
  return app(req, res);
};
