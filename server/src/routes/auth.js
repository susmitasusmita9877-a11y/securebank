import { body } from 'express-validator';
import { signup, login, logout, getMe } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import express from 'express';

const router = express.Router();

const emailValidator = body('email')
  .trim()
  .isEmail()
  .withMessage('Please enter a valid email.')
  .normalizeEmail();

const passwordValidator = body('password')
  .isLength({ min: 8 })
  .withMessage('Password must be at least 8 characters.')
  .matches(/[a-zA-Z]/)
  .withMessage('Password must contain at least one letter.')
  .matches(/\d/)
  .withMessage('Password must contain at least one number.');

const usernameValidator = body('username')
  .trim()
  .matches(/^[a-zA-Z0-9._-]{3,30}$/)
  .withMessage('Username must be 3–30 characters and use letters, numbers, dots, underscores, or hyphens.');

router.post(
  '/signup',
  [
    body('fullName')
      .trim()
      .notEmpty()
      .withMessage('Full name is required.')
      .isLength({ min: 2, max: 100 })
      .withMessage('Full name must be between 2 and 100 characters.'),
    usernameValidator,
    emailValidator,
    passwordValidator,
    body('confirmPassword').custom((value, { req }) => {
      if (value !== req.body.password) throw new Error('Passwords do not match.');
      return true;
    }),
    body('mobile')
      .trim()
      .notEmpty()
      .withMessage('Mobile number is required.')
      .matches(/^[0-9]{10,15}$/)
      .withMessage('Mobile must be 10–15 digits only.'),
  ],
  signup
);

router.post(
  '/login',
  [
    body('identifier').trim().notEmpty().withMessage('Username or email is required.'),
    body('password').notEmpty().withMessage('Password is required.'),
  ],
  login
);

router.post('/logout', logout);
router.get('/me', protect, getMe);

export default router;
