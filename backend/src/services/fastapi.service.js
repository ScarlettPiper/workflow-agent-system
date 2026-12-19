const axios = require("axios");

const FASTAPI_URL = process.env.FASTAPI_URL || "http://localhost:8000";

/**
 * Sends the user's task to the Python FastAPI service for processing.
 * FastAPI runs the full agent pipeline and returns the combined result.
 *
 * @param {string} userTask - The natural language task from the user.
 * @returns {Promise<object>} - { intent, workflow, statistics, summary, agentLogs }
 */
async function runWorkflow(userTask) {
  try {
    const response = await axios.post(`${FASTAPI_URL}/process`, {
      task: userTask,
    });
    return response.data;
  } catch (error) {
    console.error("[FastAPI Service] Error calling /process:", error.message);
    throw new Error("Failed to process workflow via AI service.");
  }
}

/**
 * Checks whether the FastAPI service is alive.
 * Useful for a health check before starting a workflow.
 */
async function checkHealth() {
  try {
    const response = await axios.get(`${FASTAPI_URL}/health`);
    return response.data;
  } catch (error) {
    console.error("[FastAPI Service] Health check failed:", error.message);
    return { status: "down" };
  }
}

module.exports = { runWorkflow, checkHealth };
