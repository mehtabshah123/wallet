const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
  client_id: String,
  amount: Number,
  status: String,
  fulfillment_id: String
});

module.exports = mongoose.model("Order", orderSchema);