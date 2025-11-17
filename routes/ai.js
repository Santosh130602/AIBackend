const express = require("express");
const auth = require("../middleware/auth");
const Conversation = require("../models/Conversation");
const Message = require("../models/Message");

const router = express.Router();
router.use(auth);



async function createNoteTool(conversationId, text) {
  const msg = await Message.create({
    conversationId,
    role: "tool",
    toolName: "createNote",
    content: text,
  });

  return {
    toolName: "createNote",
    summary: "Note saved successfully",
    data: msg,
  };
}

async function createTaskTool(conversationId, title) {
  const msg = await Message.create({
    conversationId,
    role: "tool",
    toolName: "createTask",
    content: title,
  });

  return {
    toolName: "createTask",
    summary: "Task created",
    data: msg,
  };
}

async function listNotesTool(conversationId, limit = 20) {
  const notes = await Message.find({ conversationId, toolName: "createNote" }).sort({ createdAt: -1 }).limit(limit);
  return {
    toolName: "listNotes",
    summary: `Found ${notes.length} note(s)`,
    data: notes,
  };
}

async function getConversationMessages(conversationId) {
  const msgs = await Message.find({ conversationId }).sort({ createdAt: 1 });
  return {
    toolName: "getConversationMessages",
    summary: `Conversation has ${msgs.length} message(s)`,
    data: msgs,
  };
}


router.post("/respond", async (req, res) => {
  try {
    const { message, conversationId } = req.body;
    const userId = req.user.userId;
    let convId = conversationId;

    if (!convId) {
      const conv = await Conversation.create({
        userId,
        title: "New Chat",
      });
      convId = conv._id;
    } else {
      const conv = await Conversation.findById(convId);
      if (!conv) return res.status(404).json({ error: "Conversation not found" });
      if (String(conv.userId) !== String(userId)) return res.status(403).json({ error: "Forbidden" });
    }

    await Message.create({
      conversationId: convId,
      role: "user",
      content: message,
    });

    const text = (message || "").trim();
    const lower = text.toLowerCase();

    const responses = [];

    if (lower.startsWith("save note:")) {
      const note = text.replace(/save note:/i, "").trim();
      const result = await createNoteTool(convId, note);
      responses.push(result);
    } else if (lower.startsWith("create task:")) {
      const title = text.replace(/create task:/i, "").trim();
      const result = await createTaskTool(convId, title);
      responses.push(result);
    } else if (lower === "list notes" || lower === "show notes") {
      const result = await listNotesTool(convId);
      responses.push(result);
    } else if (lower === "show convo" || lower === "show conversation") {
      const result = await getConversationMessages(convId);
      responses.push(result);
    } else {
      const assistant = await Message.create({
        conversationId: convId,
        role: "assistant",
        content: `Echo: ${message}`,
      });
      responses.push(assistant);
    }

    return res.json({
      conversationId: convId,
      messages: responses,
    });
  } catch (err) {
    console.error("AI respond error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
