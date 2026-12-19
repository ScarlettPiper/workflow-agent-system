"""
Workflow Manager
----------------
Coordinates the four agents in sequence:
TaskAgent -> DecisionAgent -> ExecutionAgent -> SummaryAgent

Each agent's input/output is captured into agentLogs so the frontend
can display exactly what happened at each stage.
"""

import time
import logging

from agents import task_agent, decision_agent, execution_agent, summary_agent

logger = logging.getLogger("workflow_manager")


def run_workflow(task: str) -> dict:
    """
    Orchestrates the full agent pipeline for a given user task.

    Args:
        task (str): The natural language task submitted by the user.

    Returns:
        dict: {
            "intent": str,
            "workflow": str,
            "statistics": dict,
            "summary": str,
            "agentLogs": list[dict],
            "elapsedSeconds": float
        }
    """
    start_time = time.time()
    agent_logs = []

    # --- 1. Task Agent: understand intent + subtasks ---
    task_input = {"task": task}
    task_output = task_agent.run(task)
    agent_logs.append({"agentName": "TaskAgent", "input": task_input, "output": task_output})
    logger.info(f"TaskAgent output: {task_output}")

    intent = task_output.get("intent", "unknown")

    # --- 2. Decision Agent: pick which pipeline to run ---
    decision_input = {"intent": intent}
    decision_output = decision_agent.run(intent)
    agent_logs.append({"agentName": "DecisionAgent", "input": decision_input, "output": decision_output})
    logger.info(f"DecisionAgent output: {decision_output}")

    workflow = decision_output.get("workflow", "unknown_pipeline")

    # --- 3. Execution Agent: real data processing, no Gemini ---
    execution_input = {"workflow": workflow}
    execution_output = execution_agent.run(workflow)
    agent_logs.append({"agentName": "ExecutionAgent", "input": execution_input, "output": execution_output})
    logger.info(f"ExecutionAgent output: {execution_output}")

    # --- 4. Summary Agent: turn stats into a business summary ---
    summary_input = {"statistics": execution_output}
    summary_output = summary_agent.run(execution_output)
    agent_logs.append({"agentName": "SummaryAgent", "input": summary_input, "output": {"summary": summary_output}})
    logger.info("SummaryAgent completed.")

    elapsed = round(time.time() - start_time, 3)

    return {
        "intent": intent,
        "workflow": workflow,
        "statistics": execution_output,
        "summary": summary_output,
        "agentLogs": agent_logs,
        "elapsedSeconds": elapsed,
    }
