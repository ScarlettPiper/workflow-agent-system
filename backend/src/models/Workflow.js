const mongoose = require("mongoose");

/**
 * Workflow schema — one document per user task submission.
 * Tracks the overall lifecycle: pending -> processing -> completed/failed.
 */
const workflowSchema = new mongoose.Schema({
  userTask: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ["pending", "processing", "completed", "failed"],
    default: "pending",
  },
  executionTimeMs: {
    type: Number,
    default: null,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

// GET /history sorts by timestamp descending — index it for fast sorting.
workflowSchema.index({ timestamp: -1 });

module.exports = mongoose.model("Workflow", workflowSchema);
