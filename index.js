// apps/backend/index.js
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

dotenv.config();

const authRoutes = require("./routes/auth");
const conversationRoutes = require("./routes/conversation");
const aiRoutes = require("./routes/ai");

const app = express();

app.use(cors({
  origin: process.env.FRONTEND_ORIGIN || "http://localhost:3000",
}));
app.use(express.json());

// connect to MongoDB
connectDB().catch((err) => {
  console.error("Failed to connect to DB:", err);
  process.exit(1);
});

// Routes
app.use("/auth", authRoutes);
app.use("/conversations", conversationRoutes);
app.use("/ai", aiRoutes);

// health check
app.get("/health", (req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
