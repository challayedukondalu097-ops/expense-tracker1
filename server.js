const express = require("express");
const fs = require("fs");
const path = require("path");
const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, "data", "transactions.json");

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

function readTransactions() {
  return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
}
function saveTransactions(items) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(items, null, 2));
}
function summary(items) {
  const income = items.filter(x => x.type === "income").reduce((s, x) => s + Number(x.amount), 0);
  const expenses = items.filter(x => x.type === "expense").reduce((s, x) => s + Number(x.amount), 0);
  return { income, expenses, balance: income - expenses, savingsRate: income ? Math.max(0, ((income-expenses)/income)*100) : 0 };
}
app.get("/api/transactions", (req, res) => res.json(readTransactions().sort((a,b) => b.date.localeCompare(a.date))));
app.get("/api/summary", (req, res) => res.json(summary(readTransactions())));
app.get("/api/analytics", (req, res) => {
  const items = readTransactions();
  const categories = {};
  items.filter(x => x.type === "expense").forEach(x => categories[x.category] = (categories[x.category] || 0) + Number(x.amount));
  const months = {};
  items.forEach(x => {
    const key = x.date.slice(0,7);
    months[key] ||= { income: 0, expenses: 0 };
    months[key][x.type === "income" ? "income" : "expenses"] += Number(x.amount);
  });
  res.json({ categories, months });
});
app.post("/api/transactions", (req, res) => {
  const { type, description, category, amount, date } = req.body;
  if (!["income","expense"].includes(type) || !description?.trim() || !category?.trim() ||
      !Number.isFinite(Number(amount)) || Number(amount) <= 0 || !date) {
    return res.status(400).json({ error: "Please enter valid transaction details." });
  }
  const items = readTransactions();
  const item = { id: items.reduce((m,x) => Math.max(m,x.id),0)+1, type, description: description.trim(),
    category: category.trim(), amount: Number(amount), date };
  items.push(item); saveTransactions(items); res.status(201).json(item);
});
app.put("/api/transactions/:id", (req, res) => {
  const items = readTransactions(), id = Number(req.params.id), index = items.findIndex(x => x.id === id);
  if (index < 0) return res.status(404).json({ error: "Transaction not found." });
  const { type, description, category, amount, date } = req.body;
  if (!["income","expense"].includes(type) || !description?.trim() || !category?.trim() ||
      !Number.isFinite(Number(amount)) || Number(amount) <= 0 || !date) {
    return res.status(400).json({ error: "Please enter valid transaction details." });
  }
  items[index] = { id, type, description: description.trim(), category: category.trim(), amount: Number(amount), date };
  saveTransactions(items); res.json(items[index]);
});
app.delete("/api/transactions/:id", (req, res) => {
  const items = readTransactions(), next = items.filter(x => x.id !== Number(req.params.id));
  if (next.length === items.length) return res.status(404).json({ error: "Transaction not found." });
  saveTransactions(next); res.json({ success: true });
});
app.post("/api/reset-demo", (req, res) => {
  const seed = path.join(__dirname, "data", "demo-seed.json");
  const items = JSON.parse(fs.readFileSync(seed, "utf8"));
  saveTransactions(items); res.json({ success: true });
});
app.listen(PORT, () => console.log(`Expense Tracker running at http://localhost:${PORT}`));
