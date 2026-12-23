const express = require('express');
const router = express.Router();
const kebunController = require('../controllers/kebunController');
const authenticateToken = require('../middlewares/authenticateToken')();
const createRequireAdmin = require('../middlewares/requireAdmin');
const { parseAdminUserIds } = require('../config');
const requireAdmin = createRequireAdmin(parseAdminUserIds(process.env.ADMIN_USER_IDS));

router.get('/', kebunController.getAll);
// router.get('/:id', kebunController.getById);
router.post('/', authenticateToken, requireAdmin, kebunController.create);
router.put('/:id', authenticateToken, requireAdmin, kebunController.update);

module.exports = router;