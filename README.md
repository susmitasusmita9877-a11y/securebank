# SecureBank — Online Banking Simulation

A responsive banking simulation built with React, Vite, Express, MongoDB, and JWT authentication. It includes account registration, username/email sign-in, a live balance, deposits, withdrawals, transfers, and searchable transaction history.

> This is a portfolio/demo application. Do not use it to store or transfer real money.

## Requirements

- Node.js 18+
- MongoDB running locally or a MongoDB Atlas connection string

## Run in the VS Code terminal

Open two terminals from the project folder.

### 1. Configure and start the API

```powershell
cd server
npm install
Copy-Item .env.example .env
```

For local MongoDB, set `MONGO_URI=mongodb://127.0.0.1:27017/securebank` in `server/.env`. Replace `JWT_SECRET` with a private random value. The API waits for MongoDB to connect before it starts listening:

```powershell
npm run dev
```

The API listens on `http://localhost:5000`.

### 2. Create sample data (optional)

In another terminal:

```powershell
cd server
npm run seed:demo
```

This creates one demo account and three example transactions. The password is hashed by the same model hook used for normal registration.

| Sign-in field | Demo value |
|---|---|
| Username | `sample.client` |
| Email | `demo@securebank.test` |
| Password | `DemoBank123` |
| Starting balance | ₹23,200.00 |

Seeding is idempotent: if that username or email already exists, it will not overwrite the account.

### 3. Start the React client

```powershell
cd client
npm install
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api` requests to the local API.

## Try it out

- Sign in with the sample account, or register a new user.
- Deposit ₹500 and confirm the updated balance and activity.
- Withdraw ₹150; the app asks for confirmation before submitting.
- Try withdrawing more than your balance to see the insufficient-funds validation.
- Use the balance page to hide/show the balance and review account totals.
- Filter and search the account activity.

## Features

- Protected dashboard routes and responsive sidebar navigation
- Unique generated 12-digit account numbers
- Password hashing with bcryptjs; passwords are never returned by account endpoints
- Username or email login, server-side validation, JWT authentication, and authenticated transaction APIs
- Persistent account/transaction records in MongoDB
- All-time deposit and withdrawal summaries and newest-first transaction history
- Accessible success/error toasts for banking actions
- Profile editing and password changes

## Project layout

```text
banksimulation/
├── client/                 # React + Vite application
│   └── src/
│       ├── components/     # Shared UI icons
│       ├── context/        # Authentication state
│       ├── layouts/        # Protected dashboard shell
│       └── pages/          # Auth and banking pages
└── server/                 # Express + MongoDB API
    └── src/
        ├── controllers/
        ├── middleware/
        ├── models/
        ├── routes/
        └── scripts/        # Optional demo-account seeder
```

## Security notes

- Passwords are hashed with bcrypt; never store or display plain-text passwords.
- The API validates authentication and transaction amounts on the server and prevents overdrafts.
- The client persists a JWT in LocalStorage for this learning demo. For production, prefer a properly configured HttpOnly secure cookie/session, HTTPS, rate limiting, CSRF protections, and audited transaction handling.
- Never commit `.env` files or use the sample credentials outside a local demo.
