/**
 * shared.js – Database connection + shared helpers used by all seed scripts.
 * Import this at the top of every seed file.
 */
require("dotenv").config({
  path: require("path").join(__dirname, "../../.env"),
});
const mongoose = require("mongoose");

const connectDB = async () => {
  if (mongoose.connection.readyState >= 1) return;
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("✅  MongoDB connected");
};

const disconnectDB = async () => {
  await mongoose.disconnect();
  console.log("🔌  MongoDB disconnected");
};

/** Pick a random element from an array */
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

/** Random integer between min and max (inclusive) */
const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

/** Date relative to now */
const daysFromNow = (d) => new Date(Date.now() + d * 86_400_000);

module.exports = { connectDB, disconnectDB, pick, rand, daysFromNow };
