const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema({
  client_id: String,
  type: String,
  amount: Number
});

module.exports = mongoose.model("Transaction", transactionSchema);