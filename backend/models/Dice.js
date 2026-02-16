const mongoose = require("mongoose");

const diceSchema = new mongoose.Schema({
  playerName: String,
  diceValue: Number,
  totalSum: Number,
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Dice", diceSchema);
