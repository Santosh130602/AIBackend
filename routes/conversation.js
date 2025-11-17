// apps/backend/routes/conversation.js
const express = require("express");
const auth = require("../middleware/auth");
const Conversation = require("../models/Conversation");
const Message = require("../models/Message");

const router = express.Router();

router.use(auth);

// GET all conversations for logged-in user
router.get("/", async (req, res) => {
  try {
    const convs = await Conversation.find({ userId: req.user.userId }).sort({ createdAt: -1 });
    res.json(convs);
  } catch (err) {
    console.error("Get convs error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// GET messages of a conversation
router.get("/:id/messages", async (req, res) => {
  try {
    // verify conversation belongs to user (optional security improvement)
    const conv = await Conversation.findById(req.params.id);
    if (!conv) return res.status(404).json({ error: "Conversation not found" });
    if (String(conv.userId) !== String(req.user.userId)) return res.status(403).json({ error: "Forbidden" });

    const msgs = await Message.find({ conversationId: req.params.id }).sort({ createdAt: 1 });
    res.json(msgs);
  } catch (err) {
    console.error("Get messages error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
