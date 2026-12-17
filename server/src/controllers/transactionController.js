import User from '../models/User.js';
import Transaction from '../models/Transaction.js';

export const deposit = async (req, res) => {
  try {
    const { amount } = req.body;
    const numAmount = Number(amount);

    if (amount == null || amount === '' || !Number.isFinite(numAmount) || numAmount <= 0) {
      return res.status(400).json({ message: 'Please enter a valid amount greater than 0.' });
    }

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    user.balance += numAmount;
    await user.save();

    await Transaction.create({
      userId: user._id,
      type: 'deposit',
      amount: numAmount,
      description: 'Cash deposit',
      status: 'completed',
    });

    res.json({
      message: 'Deposit successful.',
      balance: user.balance,
    });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Server error.' });
  }
};

export const withdraw = async (req, res) => {
  try {
    const { amount } = req.body;
    const numAmount = Number(amount);

    if (amount == null || amount === '' || !Number.isFinite(numAmount) || numAmount <= 0) {
      return res.status(400).json({ message: 'Please enter a valid amount greater than 0.' });
    }

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    if (user.balance < numAmount) {
      return res.status(400).json({ message: 'Insufficient balance.' });
    }

    user.balance -= numAmount;
    await user.save();

    await Transaction.create({
      userId: user._id,
      type: 'withdraw',
      amount: numAmount,
      description: 'Cash withdrawal',
      status: 'completed',
    });

    res.json({
      message: 'Withdrawal successful.',
      balance: user.balance,
    });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Server error.' });
  }
};

export const transfer = async (req, res) => {
  try {
    const { accountNumber, amount } = req.body;
    const numAmount = Number(amount);

    if (!accountNumber || amount == null || amount === '' || !Number.isFinite(numAmount) || numAmount <= 0) {
      return res.status(400).json({ message: 'Please provide valid account number and amount.' });
    }

    if (accountNumber === req.user.accountNumber) {
      return res.status(400).json({ message: 'You cannot transfer to your own account.' });
    }

    const sender = await User.findById(req.user.id);
    if (!sender) return res.status(404).json({ message: 'User not found.' });

    const receiver = await User.findOne({ accountNumber: accountNumber.trim() });
    if (!receiver) {
      return res.status(404).json({ message: 'Receiver account not found.' });
    }

    if (sender.balance < numAmount) {
      return res.status(400).json({ message: 'Insufficient balance.' });
    }

    sender.balance -= numAmount;
    receiver.balance += numAmount;
    await sender.save();
    await receiver.save();

    await Transaction.create({
      userId: sender._id,
      type: 'transfer',
      amount: numAmount,
      description: `Transfer to ${receiver.accountNumber}`,
      status: 'completed',
      relatedUserId: receiver._id,
      relatedAccountNumber: receiver.accountNumber,
    });
    await Transaction.create({
      userId: receiver._id,
      type: 'transfer',
      amount: numAmount,
      description: `Transfer from ${sender.accountNumber}`,
      status: 'completed',
      relatedUserId: sender._id,
      relatedAccountNumber: sender.accountNumber,
    });

    res.json({
      message: 'Transfer successful.',
      balance: sender.balance,
    });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Server error.' });
  }
};

export const getTransactions = async (req, res) => {
  try {
    const { type, dateFrom, dateTo } = req.query;
    const filter = { userId: req.user.id };

    if (type && ['deposit', 'withdraw', 'transfer'].includes(type)) {
      filter.type = type;
    }
    if (dateFrom || dateTo) {
      filter.createdAt = {};
      if (dateFrom) {
        const from = new Date(dateFrom);
        if (!isNaN(from.getTime())) filter.createdAt.$gte = from;
      }
      if (dateTo) {
        const to = new Date(dateTo);
        if (!isNaN(to.getTime())) {
          to.setHours(23, 59, 59, 999);
          filter.createdAt.$lte = to;
        }
      }
      if (Object.keys(filter.createdAt).length === 0) delete filter.createdAt;
    }

    const transactions = await Transaction.find(filter)
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    res.json(transactions);
  } catch (err) {
    res.status(500).json({ message: err.message || 'Server error.' });
  }
};

export const getSummary = async (req, res) => {
  try {
    const transactions = await Transaction.aggregate([
      { $match: { userId: req.user._id } },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' },
        },
      },
    ]);
    const summary = transactions.reduce(
      (result, transaction) => {
        if (transaction._id === 'deposit') result.deposited = transaction.total;
        if (transaction._id === 'withdraw') result.withdrawn = transaction.total;
        return result;
      },
      { deposited: 0, withdrawn: 0 }
    );

    res.json(summary);
  } catch (err) {
    res.status(500).json({ message: err.message || 'Server error.' });
  }
};
