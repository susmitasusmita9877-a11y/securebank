import express from 'express';
import { protect } from '../middleware/auth.js';
import { getProfile, updateProfile, changePassword } from '../controllers/userController.js';

const router = express.Router();
router.use(protect);

router.get('/profile', getProfile);
router.patch('/profile', updateProfile);
router.patch('/password', changePassword);

export default router;
