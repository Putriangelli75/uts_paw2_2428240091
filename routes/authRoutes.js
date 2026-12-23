const express = require('express');
const authController = require('../controllers/authController');
const authenticateToken = require('../middlewares/authenticateToken')();
const createRateLimiter = require('../middlewares/rateLimiter');

const router = express.Router();

router.post('/register', createRateLimiter({ limit: 5, windowMs: 15 * 60 * 1000 }), authController.register);
router.post('/login', createRateLimiter({ limit: 10, windowMs: 15 * 60 * 1000 }), authController.login);
router.get('/me', authenticateToken, authController.me);

module.exports = router;
