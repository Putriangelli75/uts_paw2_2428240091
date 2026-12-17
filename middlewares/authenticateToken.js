const { verifyJwt } = require('../utils/auth');

function createAuthenticateToken(secret = process.env.JWT_SECRET) {
  return function authenticateToken(req, res, next) {
    const authorization = req.get('authorization') || '';
    const match = /^Bearer ([^\s]+)$/i.exec(authorization);

    if (!match) {
      return res.status(401).json({ message: 'Bearer token wajib disertakan' });
    }

    try {
      const payload = verifyJwt(match[1], secret);
      req.user = { id: payload.sub };
      return next();
    } catch {
      return res.status(401).json({ message: 'Bearer token tidak valid atau kedaluwarsa' });
    }
  };
}

module.exports = createAuthenticateToken;
