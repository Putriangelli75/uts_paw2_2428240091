const User = require('../models/userModel');
const { hashPassword, signJwt, verifyPassword } = require('../utils/auth');
const { validateLogin, validateRegistration } = require('../utils/authValidation');

function publicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
  };
}

function sendInvalidInput(res, errors) {
  return res.status(400).json({ message: 'Data tidak valid', detail: errors });
}

exports.register = async (req, res) => {
  const result = validateRegistration(req.body);
  if (result.errors) return sendInvalidInput(res, result.errors);

  const passwordHash = await hashPassword(result.data.password);
  const user = await User.create({
    name: result.data.name,
    email: result.data.email,
    passwordHash,
  });
  const token = signJwt(user._id, process.env.JWT_SECRET);

  return res.status(201).json({ user: publicUser(user), token });
};

exports.login = async (req, res) => {
  const result = validateLogin(req.body);
  if (result.errors) return sendInvalidInput(res, result.errors);

  const user = await User.findOne({ email: result.data.email }).select('+passwordHash');
  if (!user || !(await verifyPassword(result.data.password, user.passwordHash))) {
    return res.status(401).json({ message: 'Email atau password salah' });
  }

  const token = signJwt(user._id, process.env.JWT_SECRET);
  return res.json({ user: publicUser(user), token });
};

exports.me = async (req, res) => {
  const user = await User.findById(req.user.id).select('name email createdAt');
  if (!user) return res.status(401).json({ message: 'Token tidak valid' });

  return res.json({ user: publicUser(user) });
};
