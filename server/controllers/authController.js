const User = require('../models/User');
const { signToken } = require('../utils/jwt');

exports.register = async (req, res) => {
  const { name, email, password, role } = req.body;

  const existing = await User.findOne({ email: email?.toLowerCase().trim() });
  if (existing) {
    return res.status(409).json({ error: 'Email already registered' });
  }

  const user = await User.create({ name, email, password, role });
  const token = signToken({ id: user._id, role: user.role });

  res.status(201).json({ user, token });
};

exports.login = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email?.toLowerCase().trim() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const token = signToken({ id: user._id, role: user.role });
  user.password = undefined; // ensure hash not returned
  res.status(200).json({ user, token });
};

exports.getMe = async (req, res) => {
  res.status(200).json({ user: req.user });
};