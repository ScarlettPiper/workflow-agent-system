const Workflow = require("../models/Workflow");
const AgentLog = require("../models/AgentLog");
const Result = require("../models/Result");
const { runWorkflow } = require("../services/fastapi.service");

/**
 * POST /workflow
 * 1. Creates a Workflow record with status "pending"
 * 2. Calls FastAPI to run the full agent pipeline
 * 3. Saves each agent's log + the final result
 * 4. Returns everything to the frontend
 */
async function createWorkflow(req, res) {
  const { task } = req.body;

  if (!task || typeof task !== "string" || task.trim().length === 0) {
    return res.status(400).json({ error: "Field 'task' is required and must be a non-empty string." });
  }

  const startTime = Date.now();

  // Step 1: create the workflow record
  const workflow = await Workflow.create({
    userTask: task,
    status: "processing",
  });

  try {
    // Step 2: delegate the actual AI work to FastAPI
    const result = await runWorkflow(task);

    const executionTimeMs = Date.now() - startTime;

    // Step 3: persist agent logs (if FastAPI returned them)
    if (Array.isArray(result.agentLogs)) {
      const logsToInsert = result.agentLogs.map((log) => ({
        workflowId: workflow._id,
        agentName: log.agentName,
        input: log.input,
        output: log.output,
      }));
      await AgentLog.insertMany(logsToInsert);
    }

    // Step 4: persist the final result
    const savedResult = await Result.create({
      workflowId: workflow._id,
      finalSummary: result.summary,
      statistics: result.statistics,
    });

    // Step 5: mark workflow as completed
    workflow.status = "completed";
    workflow.executionTimeMs = executionTimeMs;
    await workflow.save();

    return res.status(201).json({
      workflowId: workflow._id,
      status: workflow.status,
      executionTimeMs,
      intent: result.intent,
      selectedWorkflow: result.workflow,
      statistics: result.statistics,
      summary: result.summary,
      agentLogs: result.agentLogs,
      resultId: savedResult._id,
    });
  } catch (error) {
    // If anything fails, mark the workflow as failed instead of leaving it "processing"
    workflow.status = "failed";
    workflow.executionTimeMs = Date.now() - startTime;
    await workflow.save();

    console.error("[Workflow Controller] Error:", error.message);
    return res.status(500).json({ error: "Workflow execution failed.", details: error.message });
  }
}

/**
 * GET /history
 * Returns all workflows, most recent first.
 */
async function getHistory(req, res) {
  try {
    const workflows = await Workflow.find().sort({ timestamp: -1 });
    return res.status(200).json(workflows);
  } catch (error) {
    console.error("[Workflow Controller] getHistory error:", error.message);
    return res.status(500).json({ error: "Failed to fetch workflow history." });
  }
}

/**
 * GET /workflow/:id
 * Returns a single workflow along with its agent logs and result.
 */
async function getWorkflowById(req, res) {
  try {
    const { id } = req.params;

    const workflow = await Workflow.findById(id);
    if (!workflow) {
      return res.status(404).json({ error: "Workflow not found." });
    }

    const agentLogs = await AgentLog.find({ workflowId: id }).sort({ timestamp: 1 });
    const result = await Result.findOne({ workflowId: id });

    return res.status(200).json({ workflow, agentLogs, result });
  } catch (error) {
    console.error("[Workflow Controller] getWorkflowById error:", error.message);
    return res.status(500).json({ error: "Failed to fetch workflow." });
  }
}

module.exports = { createWorkflow, getHistory, getWorkflowById };
