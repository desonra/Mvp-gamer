const jwt = require('jsonwebtoken');
const { User } = require('../models');

// Generate JWT Token
const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// Register new user
exports.register = async (req, res, next) => {
  try {
    const { email, password, displayName } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(409).json({ error: 'Email já cadastrado' });
    }

    // Create user
    const user = await User.create({
      email,
      password,
      displayName
    });

    // Generate token
    const token = generateToken(user);

    res.status(201).json({
      message: 'Usuário cadastrado com sucesso',
      token,
      user: user.toSafeObject()
    });
  } catch (error) {
    next(error);
  }
};

// Login user
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ error: 'Email ou senha incorretos' });
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(401).json({ error: 'Conta desativada' });
    }

    // Validate password
    const isValidPassword = await user.validatePassword(password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Email ou senha incorretos' });
    }

    // Generate token
    const token = generateToken(user);

    res.json({
      message: 'Login realizado com sucesso',
      token,
      user: user.toSafeObject()
    });
  } catch (error) {
    next(error);
  }
};

// Get current user
exports.getCurrentUser = async (req, res, next) => {
  try {
    res.json({
      user: req.user.toSafeObject()
    });
  } catch (error) {
    next(error);
  }
};

// Logout (client-side handling, token invalidation)
exports.logout = async (req, res) => {
  res.json({ message: 'Logout realizado com sucesso' });
};

