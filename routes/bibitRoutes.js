const express = require('express');
const router = express.Router();
const bibitController = require('../controllers/bibitController');
const authenticateToken = require('../middlewares/authenticateToken')();
const createRequireAdmin = require('../middlewares/requireAdmin');
const { parseAdminUserIds } = require('../config');
const requireAdmin = createRequireAdmin(parseAdminUserIds(process.env.ADMIN_USER_IDS));

router.get('/', bibitController.getAll);
router.get('/:id', bibitController.getById);
router.post('/', authenticateToken, requireAdmin, bibitController.create);
router.put('/:id', authenticateToken, requireAdmin, bibitController.update);
router.delete('/:id', authenticateToken, requireAdmin, bibitController.remove);

module.exports = router;