const express = require("express");
const connectDB = require("./config/db");
const Wallet = require("./models/Wallet");
const Transaction = require("./models/Transaction");
const Order = require("./models/Order");
const axios = require("axios");

const app = express();
app.use(express.json());

// Connect DB
connectDB();


// ✅ 1. Credit Wallet
app.post("/admin/wallet/credit", async (req, res) => {
  const { client_id, amount } = req.body;

  let wallet = await Wallet.findOne({ client_id });

  if (!wallet) {
    wallet = new Wallet({ client_id, balance: 0 });
  }

  wallet.balance += amount;
  await wallet.save();

  await Transaction.create({ client_id, type: "credit", amount });

  res.json({ message: "Wallet credited", balance: wallet.balance });
});


// ✅ 2. Debit Wallet
app.post("/admin/wallet/debit", async (req, res) => {
  const { client_id, amount } = req.body;

  const wallet = await Wallet.findOne({ client_id });

  if (!wallet || wallet.balance < amount) {
    return res.status(400).json({ message: "Insufficient balance" });
  }

  wallet.balance -= amount;
  await wallet.save();

  await Transaction.create({ client_id, type: "debit", amount });

  res.json({ message: "Wallet debited", balance: wallet.balance });
});


// ✅ 3. Create Order
app.post("/orders", async (req, res) => {
  const client_id = req.headers["client-id"];
  const { amount } = req.body;

  const wallet = await Wallet.findOne({ client_id });

  if (!wallet || wallet.balance < amount) {
    return res.status(400).json({ message: "Insufficient balance" });
  }

  // Deduct balance
  wallet.balance -= amount;
  await wallet.save();

  // Create order
  const order = await Order.create({
    client_id,
    amount,
    status: "created"
  });

  // Call external API
  const response = await axios.post(
    "https://jsonplaceholder.typicode.com/posts",
    {
      userId: client_id,
      title: order._id.toString()
    }
  );

  // Save fulfillment ID
  order.fulfillment_id = response.data.id;
  await order.save();

  res.json({ message: "Order created", order });
});


// ✅ 4. Get Order
app.get("/orders/:id", async (req, res) => {
  const client_id = req.headers["client-id"];

  const order = await Order.findOne({
    _id: req.params.id,
    client_id
  });

  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }

  res.json(order);
});


// ✅ 5. Wallet Balance
app.get("/wallet/balance", async (req, res) => {
  const client_id = req.headers["client-id"];

  const wallet = await Wallet.findOne({ client_id });

  res.json({ balance: wallet ? wallet.balance : 0 });
});


app.use(express.static("public"));
app.listen(3000, () => {
  console.log("Server running on port 3000");
});