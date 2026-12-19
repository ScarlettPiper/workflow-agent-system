import axios from "axios";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

const client = axios.create({
  baseURL: BACKEND_URL,
  headers: { "Content-Type": "application/json" },
});

/**
 * Submits a new task to the backend, which runs the full agent pipeline.
 * @param {string} task
 * @returns {Promise<object>} workflow result
 */
export async function submitWorkflow(task) {
  const response = await client.post("/workflow", { task });
  return response.data;
}

/**
 * Fetches all past workflows, most recent first.
 * @returns {Promise<Array>}
 */
export async function fetchHistory() {
  const response = await client.get("/history");
  return response.data;
}

/**
 * Fetches full detail (workflow + agent logs + result) for one workflow.
 * @param {string} id
 * @returns {Promise<object>}
 */
export async function fetchWorkflowById(id) {
  const response = await client.get(`/workflow/${id}`);
  return response.data;
}
