"""
Task Agent
----------
Uses Gemini to understand the user's natural language request:
  - Identify the intent (e.g. "feedback_analysis", "sales_analysis")
  - Break the request into subtasks
Returns structured JSON that DecisionAgent will use next.
"""

import logging
from llm.gemini_client import generate_json

logger = logging.getLogger("task_agent")

PROMPT_TEMPLATE = """You are a Task Understanding Agent in a workflow automation system.

Given a user's request, identify:
1. The intent — one of: "feedback_analysis", "sales_analysis", "attendance_analysis", or "unknown"
2. A list of subtasks needed to fulfill the request, chosen from:
   "load_feedback", "load_sales", "load_attendance", "calculate_statistics", "generate_summary"

Return ONLY valid JSON in this exact format, with no markdown fences and no explanation:
{{
  "intent": "<intent>",
  "tasks": ["<subtask1>", "<subtask2>", "..."]
}}

User request: "{task}"
"""


def run(task: str) -> dict:
    """
    Args:
        task (str): The raw user task string.

    Returns:
        dict: { "intent": str, "tasks": list[str] }
    """
    prompt = PROMPT_TEMPLATE.format(task=task)

    try:
        result = generate_json(prompt)

        # Basic validation — fall back safely if Gemini returns something malformed
        if "intent" not in result or "tasks" not in result:
            raise ValueError("Gemini response missing required keys 'intent' or 'tasks'.")

        return result
    except Exception as e:
        logger.error(f"TaskAgent failed: {str(e)}")
        # Safe fallback so the pipeline doesn't crash entirely
        return {"intent": "unknown", "tasks": []}
