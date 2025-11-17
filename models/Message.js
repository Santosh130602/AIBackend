const mongoose = require("mongoose");

const MessageSchema = new mongoose.Schema({
  conversationId: { type: mongoose.Schema.Types.ObjectId, ref: "Conversation", required: true },
  role: { type: String, required: true }, 
  content: { type: String, required: true },
  toolName: { type: String } // optional
}, { timestamps: true });

module.exports = mongoose.model("Message", MessageSchema);
