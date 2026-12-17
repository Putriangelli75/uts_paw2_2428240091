const express = require('express');
const router = express.Router();
const bibitController = require('../controllers/bibitController');
const authenticateToken = require('../middlewares/authenticateToken')();

router.get('/', bibitController.getAll);
router.get('/:id', bibitController.getById);
router.post('/', authenticateToken, bibitController.create);
router.put('/:id', authenticateToken, bibitController.update);
router.delete('/:id', authenticateToken, bibitController.remove);

module.exports = router;