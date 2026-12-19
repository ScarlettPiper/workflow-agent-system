"""
FastAPI entry point for the AI service.

Exposes:
  POST /process  - runs the full agent pipeline for a given task
  GET  /health   - simple health check used by the Node backend
"""

import logging
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

from workflow_manager import run_workflow

# --- Logging setup ---
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("ai-service")

app = FastAPI(title="Intelligent Workflow Agent - AI Service")


class ProcessRequest(BaseModel):
    task: str


@app.get("/health")
def health_check():
    """Used by the Node backend to verify this service is alive before sending work."""
    return {"status": "ok", "service": "ai-service"}


@app.post("/process")
def process_task(request: ProcessRequest):
    """
    Receives a user task, runs it through the full agent pipeline,
    and returns the combined structured result.
    """
    task = request.task.strip()

    if not task:
        raise HTTPException(status_code=400, detail="Field 'task' must not be empty.")

    logger.info(f"Received task: {task}")

    try:
        result = run_workflow(task)
        logger.info(f"Workflow completed for task: {task}")
        return result
    except Exception as e:
        logger.error(f"Workflow failed for task '{task}': {str(e)}")
        raise HTTPException(status_code=500, detail=f"Workflow execution failed: {str(e)}")
