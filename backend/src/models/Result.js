const mongoose = require("mongoose");

/**
 * Result schema — final output of a completed workflow.
 * Stores the business summary text plus the raw statistics used to generate it.
 */
const resultSchema = new mongoose.Schema({
  workflowId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Workflow",
    required: true,
  },
  finalSummary: {
    type: String,
    required: true,
  },
  statistics: {
    type: mongoose.Schema.Types.Mixed, // structured stats from ExecutionAgent
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

// GET /workflow/:id looks up the result by workflowId — index it for fast lookups.
resultSchema.index({ workflowId: 1 });

module.exports = mongoose.model("Result", resultSchema);
