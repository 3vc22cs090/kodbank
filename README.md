# Kodbank Full-Stack Application

Kodbank is a secure banking application consisting of a Node.js/Express backend and a React frontend.

## 🚀 Getting Started

### 1. Prerequisites
- Node.js installed on your system.

### 2. Backend Setup
```bash
cd backend
npm install  # (Already done)
node index.js
```
The backend runs at `http://localhost:5000`.

### 3. Frontend Setup
```bash
cd frontend
npm install  # (Already done)
npm run dev
```
The frontend runs at `http://localhost:5173`.

## 🔒 Security Features
- **JWT in Cookies**: Authentication tokens are stored in `HttpOnly` cookies to prevent XSS.
- **Token Tracking**: Tokens are stored and verified against an internal database for session management.
- **Password Hashing**: Uses `bcryptjs` for secure storage of customer passwords.

## 🧪 Test Accounts
| Customer ID | Password      | Name        | Initial Balance |
|-------------|---------------|-------------|-----------------|
| `admin123`  | `password123` | Admin User  | $900.00         |
| `user456`   | `password456` | Test User   | $600.00         |

*(Note: Initial balances may vary if verification transfers were run)*

## 🛠 Features
- **Registration**: Create your own account with a unique Customer ID.
- **Dashboard**: View your current balance.
- **Transfers**: Send money securely to other customer IDs.
- **Real-time updates**: Balance updates immediately after a successful transfer.

## 🔗 Final Links
- **Frontend**: [http://localhost:5173](http://localhost:5173)
- **Backend**: [http://localhost:5000](http://localhost:5000)
