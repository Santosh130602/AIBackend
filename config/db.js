// apps/backend/config/db.js
const mongoose = require("mongoose");

async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI not set in env");
  }
  return mongoose.connect(uri, {
    // options are defaults in mongoose 7+, leaving empty
  }).then(() => {
    console.log("MongoDB connected");
  }).catch((err) => {
    console.error("MongoDB connection error:", err);
    throw err;
  });
}

module.exports = connectDB;
