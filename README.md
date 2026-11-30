# SpendWise — Expense Tracker

A full-stack sample Expense Tracker mini project built with HTML, CSS, JavaScript, Node.js and Express.

> **Demo notice:** This project comes with fictional sample transactions for demonstration and academic presentation. The names, amounts and activities are simulated, not real financial records.

## Features
- Dashboard with total income, expenses, available balance and savings rate
- Preloaded sample transactions in INR
- Add, edit and delete transactions
- Expense categories and category spending chart
- Monthly income vs. expense chart
- Search and filter transactions
- JSON-file persistence between server restarts
- Reset sample data button
- Responsive layout for laptop, tablet and mobile

## Requirements
- Node.js 18+ (recommended)
- npm

## Run locally
1. Extract the ZIP file.
2. Open the extracted `expense-tracker-demo` folder in VS Code.
3. Open Terminal in VS Code.
4. Run:

```bash
npm install
npm start
```

5. Open http://localhost:3000 in your browser.

## Data storage
Transactions are stored in `data/transactions.json`. The original sample dataset is stored in `data/demo-seed.json`. Use **Reset sample data** in the app to restore the original demo dataset.

## API endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/transactions` | List transactions |
| GET | `/api/summary` | Financial summary |
| GET | `/api/analytics` | Chart data |
| POST | `/api/transactions` | Add transaction |
| PUT | `/api/transactions/:id` | Update transaction |
| DELETE | `/api/transactions/:id` | Delete transaction |
| POST | `/api/reset-demo` | Restore sample dataset |

## Deploying
This app requires a Node.js hosting service with a writable persistent filesystem because it saves changes to JSON files. For a simple demo deployment, use a Node.js host and configure the start command as `npm start`. If the hosting provider uses an ephemeral filesystem, changes may reset after redeployment or restart.

## GitHub
Do not commit real personal financial information. This repository contains only fictional demonstration data.
