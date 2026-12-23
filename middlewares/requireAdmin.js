const User = require('../models/userModel');

function createRequireAdmin(adminUserIds, userExists = async (id) => User.exists({ _id: id })) {
  return async function requireAdmin(req, res, next) {
    if (!adminUserIds || adminUserIds.length === 0) {
      return res.status(503).json({
        message: 'ADMIN_USER_IDS belum dikonfigurasi; operasi tulis data bersama dinonaktifkan',
      });
    }

    if (!adminUserIds.includes(String(req.user.id).toLowerCase())) {
      return res.status(403).json({ message: 'Akses admin diperlukan' });
    }

    if (!(await userExists(req.user.id))) {
      return res.status(403).json({ message: 'Akun admin tidak ditemukan' });
    }

    return next();
  };
}

module.exports = createRequireAdmin;
