import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { validationResult } from 'express-validator';

const generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

const setTokenCookie = (res, token) => {
  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

export const signup = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg, errors: errors.array() });
    }

    const { fullName, username, email, password, mobile } = req.body;

    const normalizedEmail = email.toLowerCase();
    const normalizedUsername = username.toLowerCase();
    const existingUser = await User.findOne({
      $or: [{ email: normalizedEmail }, { username: normalizedUsername }],
    });
    if (existingUser?.email === normalizedEmail) {
      return res.status(400).json({ message: 'Email already registered. Please sign in or use another email.' });
    }
    if (existingUser?.username === normalizedUsername) {
      return res.status(400).json({ message: 'Username already registered. Please choose another one.' });
    }

    await User.create({ fullName, username: username.toLowerCase(), email: email.toLowerCase(), password, mobile });

    res.status(201).json({
      message: 'Account created successfully. Please login.',
    });
  } catch (err) {
    if (err.code === 11000) {
      if (err.keyPattern?.username) {
        return res.status(400).json({ message: 'Username already registered. Please choose another one.' });
      }
      if (err.keyPattern?.email) {
        return res.status(400).json({ message: 'Email already registered. Please sign in or use another email.' });
      }
      return res.status(400).json({ message: 'An account with those details already exists.' });
    }
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: Object.values(err.errors)[0]?.message || 'Please check your account details.' });
    }
    console.error('Signup failed:', err);
    res.status(500).json({ message: 'Account registration failed. Please try again.' });
  }
};

export const login = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const { identifier, password } = req.body;
    const normalizedIdentifier = identifier.trim().toLowerCase();
    const user = await User.findOne({
      $or: [{ email: normalizedIdentifier }, { username: normalizedIdentifier }],
    }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = generateToken(user._id);
    setTokenCookie(res, token);

    res.json({
      message: 'Login successful.',
      user: {
        id: user._id,
        fullName: user.fullName,
        username: user.username,
        email: user.email,
        mobile: user.mobile,
        accountNumber: user.accountNumber,
        balance: user.balance,
      },
      token,
    });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Server error.' });
  }
};

export const logout = (req, res) => {
  res.cookie('token', '', { httpOnly: true, maxAge: 0 });
  res.json({ message: 'Logged out successfully.' });
};

export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message || 'Server error.' });
  }
};
