const express = require("express");
const router = express.Router();
const {
  createWorkflow,
  getHistory,
  getWorkflowById,
} = require("../controllers/workflow.controller");

// POST /workflow -> submit a new task and run the agent pipeline
router.post("/workflow", createWorkflow);

// GET /history -> list all past workflows
router.get("/history", getHistory);

// GET /workflow/:id -> get details of one workflow (logs + result)
router.get("/workflow/:id", getWorkflowById);

module.exports = router;
