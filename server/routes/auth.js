const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const authGuard = require('../middleware/authGuard');

// Helper to generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'manifestosecretkey', {
    expiresIn: '30d',
  });
};

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post(
  '/register',
  [
    body('name', 'Name is required').notEmpty(),
    body('email', 'Please include a valid email').isEmail(),
    body('password', 'Password must be 6 or more characters').isLength({ min: 6 }),
  ],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, password } = req.body;

    try {
      let user = await User.findOne({ email: email.toLowerCase() });
      if (user) {
        return res.status(400).json({ message: 'User already exists' });
      }

      // Hash password
      const salt = await bcrypt.genSalt(10);
      const password_hash = await bcrypt.hash(password, salt);

      user = new User({
        name,
        email: email.toLowerCase(),
        password_hash,
        streak_count: 1,
        last_active_date: new Date(),
      });

      await user.save();

      res.status(201).json({
        token: generateToken(user._id),
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          streak_count: user.streak_count,
          xp: user.xp,
          level: user.level,
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

// @route   POST /api/auth/login
// @desc    Authenticate user & get token
// @access  Public
router.post(
  '/login',
  [
    body('email', 'Please include a valid email').isEmail(),
    body('password', 'Password is required').exists(),
  ],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    try {
      const user = await User.findOne({ email: email.toLowerCase() });
      if (!user) {
        return res.status(400).json({ message: 'Invalid credentials' });
      }

      const isMatch = await bcrypt.compare(password, user.password_hash);
      if (!isMatch) {
        return res.status(400).json({ message: 'Invalid credentials' });
      }

      // Update active streak if necessary
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (user.last_active_date) {
        const lastActive = new Date(user.last_active_date);
        lastActive.setHours(0, 0, 0, 0);
        
        const diffTime = Math.abs(today - lastActive);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 1) {
          user.streak_count += 1;
        } else if (diffDays > 1) {
          user.streak_count = 1;
        }
      } else {
        user.streak_count = 1;
      }
      
      user.last_active_date = new Date();
      await user.save();

      res.json({
        token: generateToken(user._id),
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          streak_count: user.streak_count,
          xp: user.xp,
          level: user.level,
          last_active_date: user.last_active_date,
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

// @route   GET /api/auth/me
// @desc    Get current user details & verify token
// @access  Private
router.get('/me', authGuard, async (req, res, next) => {
  try {
    const user = req.user;
    
    // Proactively check and update streak
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    let updated = false;
    if (user.last_active_date) {
      const lastActive = new Date(user.last_active_date);
      lastActive.setHours(0, 0, 0, 0);
      
      const diffTime = Math.abs(today - lastActive);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        user.streak_count += 1;
        user.last_active_date = new Date();
        updated = true;
      } else if (diffDays > 1) {
        user.streak_count = 1;
        user.last_active_date = new Date();
        updated = true;
      }
    } else {
      user.streak_count = 1;
      user.last_active_date = new Date();
      updated = true;
    }
    
    if (updated) {
      await user.save();
    }
    
    res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      streak_count: user.streak_count,
      xp: user.xp,
      level: user.level,
      last_active_date: user.last_active_date,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
