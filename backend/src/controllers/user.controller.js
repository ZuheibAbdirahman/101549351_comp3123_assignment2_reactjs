const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');

function signToken(user) {
  return jwt.sign({ sub: user._id.toString(), username: user.username }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1h',
  });
}

// POST /api/v1/user/signup  -> 201
exports.signup = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;

    const existing = await User.findOne({ $or: [{ username }, { email }] });
    if (existing) {
      const field = existing.username === username ? 'username' : 'email';
      throw new AppError(409, `User with this ${field} already exists`);
    }

    const hash = await bcrypt.hash(password, 12);
    const user = await User.create({ username, email, password: hash });
    logger.info(`New user signed up: ${user.username}`);

    res.status(201).json({ message: 'User created successfully.', user_id: user._id });
  } catch (err) {
    next(err);
  }
};

// POST /api/v1/user/login  -> 200  (username OR email + password)
exports.login = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;
    const filter = email ? { email: String(email).toLowerCase().trim() } : { username: String(username).trim() };

    const user = await User.findOne(filter).select('+password');
    const ok = user && (await bcrypt.compare(password, user.password));
    if (!ok) throw new AppError(401, 'Invalid username/email or password');

    const token = signToken(user);
    logger.info(`User logged in: ${user.username}`);

    res.status(200).json({
      message: 'Login successful.',
      token,
      user: { id: user._id, username: user.username, email: user.email },
    });
  } catch (err) {
    next(err);
  }
};
