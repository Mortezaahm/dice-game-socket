const express = require("express");
const dotenv = require("dotenv");
const connectionMongoDB = require("./connectionMongoDB");
const Dice = require("./models/Dice");
const { createServer } = require("node:http");
const { Server } = require("socket.io");

dotenv.config();

const app = express();
const server = createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

const PORT = process.env.PORT || 3000;
connectionMongoDB();

app.use(express.json());
app.use(express.static("../frontend"));

// Map to keep track of each player's total sum across rolls
const playerTotals = {}; // key = playerName, value = total sum

// Endpoint to get all dice rolls
app.get("/dice", async (req, res) => {
  try {
    const allDice = await Dice.find();
    res.json(allDice);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  // Roll dice event from client
  socket.on("rollDice", async ({ name, diceValue }) => {
    try {
      // if a new player, initialize their total sum
      if (!playerTotals[name]) {
        playerTotals[name] = 0;
      }
      // playerTotals[name] += diceValue;  this line is for one dice, but for multiple dice we need to add the sum of the current roll
      playerTotals[name] = (playerTotals[name] || 0) + diceValue;

      // Save the new dice roll to MongoDB
      const newDice = new Dice({
        playerName: name,
        diceValue,
        totalSum: playerTotals[name],
      });

      await newDice.save();

      // Broadcast the result to all clients
      io.emit("diceResult", {
        name,
        diceValue,
        totalSum: playerTotals[name],
      });
    } catch (error) {
      console.error("Error:", error.message);
    }
  });

  // New comment event from client
  socket.on("newComment", (data) => {
    io.emit("newComment", data); // Broadcast the new comment to all clients
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
