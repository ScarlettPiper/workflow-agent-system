const mongoose = require("mongoose");

/**
 * AgentLog schema — one document per agent execution within a workflow.
 * Lets the frontend show "Agent Logs" (what each agent received and returned).
 */
const agentLogSchema = new mongoose.Schema({
  workflowId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Workflow",
    required: true,
  },
  agentName: {
    type: String,
    required: true, // e.g. "TaskAgent", "DecisionAgent", "ExecutionAgent", "SummaryAgent"
  },
  input: {
    type: mongoose.Schema.Types.Mixed, // stores arbitrary JSON input
  },
  output: {
    type: mongoose.Schema.Types.Mixed, // stores arbitrary JSON output
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

// GET /workflow/:id always filters by workflowId — index it for fast lookups.
agentLogSchema.index({ workflowId: 1 });

module.exports = mongoose.model("AgentLog", agentLogSchema);
