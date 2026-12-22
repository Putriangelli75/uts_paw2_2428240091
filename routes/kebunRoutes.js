const express = require('express');
const router = express.Router();
const kebunController = require('../controllers/kebunController');
const authenticateToken = require('../middlewares/authenticateToken')();

router.get('/', kebunController.getAll);
// router.get('/:id', kebunController.getById);
router.post('/', authenticateToken, kebunController.create);
router.put('/:id', authenticateToken, kebunController.update);

module.exports = router;