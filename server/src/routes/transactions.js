import express from 'express';
import { protect } from '../middleware/auth.js';
import {
  deposit,
  withdraw,
  transfer,
  getTransactions,
  getSummary,
} from '../controllers/transactionController.js';

const router = express.Router();
router.use(protect);

router.post('/deposit', deposit);
router.post('/withdraw', withdraw);
router.post('/transfer', transfer);
router.get('/', getTransactions);
router.get('/summary', getSummary);

export default router;
