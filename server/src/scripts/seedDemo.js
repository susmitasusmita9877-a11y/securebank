import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Transaction from '../models/Transaction.js';

const demoAccount = {
  fullName: 'Alex Morgan',
  username: 'sample.client',
  email: 'demo@securebank.test',
  password: 'DemoBank123',
  mobile: '9876543210',
};

try {
  await mongoose.connect(process.env.MONGO_URI);
  const existingUser = await User.findOne({
    $or: [{ email: demoAccount.email }, { username: demoAccount.username }],
  });

  if (existingUser) {
    console.log(`Demo account already exists: ${existingUser.username || existingUser.email}`);
  } else {
    const user = await User.create({ ...demoAccount, balance: 23200 });
    const now = Date.now();
    await Transaction.insertMany([
      {
        userId: user._id,
        type: 'deposit',
        amount: 25000,
        description: 'Opening demo deposit',
        status: 'completed',
        createdAt: new Date(now - 2 * 24 * 60 * 60 * 1000),
      },
      {
        userId: user._id,
        type: 'withdraw',
        amount: 3200,
        description: 'Demo cash withdrawal',
        status: 'completed',
        createdAt: new Date(now - 24 * 60 * 60 * 1000),
      },
      {
        userId: user._id,
        type: 'deposit',
        amount: 1400,
        description: 'Demo savings deposit',
        status: 'completed',
        createdAt: new Date(now - 60 * 60 * 1000),
      },
    ]);
    console.log(`Created demo account: ${user.username} (${user.email})`);
  }
} catch (error) {
  console.error('Unable to seed demo account:', error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
