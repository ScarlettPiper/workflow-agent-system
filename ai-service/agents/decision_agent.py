"""
Decision Agent
--------------
Uses Gemini to decide which processing pipeline should run,
based on the intent identified by TaskAgent.
"""

import logging
from llm.gemini_client import generate_json

logger = logging.getLogger("decision_agent")

PROMPT_TEMPLATE = """You are a Decision Agent in a workflow automation system.

Given an intent, decide which workflow pipeline should execute.
Valid workflows are: "feedback_pipeline", "sales_pipeline", "attendance_pipeline", "unknown_pipeline"

Return ONLY valid JSON in this exact format, with no markdown fences and no explanation:
{{
  "workflow": "<workflow_name>"
}}

Intent: "{intent}"
"""

# Maps intent -> workflow, used as a safe fallback if Gemini output is unusable
INTENT_TO_WORKFLOW_FALLBACK = {
    "feedback_analysis": "feedback_pipeline",
    "sales_analysis": "sales_pipeline",
    "attendance_analysis": "attendance_pipeline",
}


def run(intent: str) -> dict:
    """
    Args:
        intent (str): The intent string returned by TaskAgent.

    Returns:
        dict: { "workflow": str }
    """
    prompt = PROMPT_TEMPLATE.format(intent=intent)

    try:
        result = generate_json(prompt)

        if "workflow" not in result:
            raise ValueError("Gemini response missing required key 'workflow'.")

        return result
    except Exception as e:
        logger.error(f"DecisionAgent failed: {str(e)}")
        # Safe fallback using a simple lookup table
        fallback_workflow = INTENT_TO_WORKFLOW_FALLBACK.get(intent, "unknown_pipeline")
        return {"workflow": fallback_workflow}
