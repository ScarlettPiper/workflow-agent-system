"""
Summary Agent
-------------
Uses Gemini to convert structured statistics (from ExecutionAgent)
into a professional, human-readable business summary.
"""

import logging
from llm.gemini_client import generate_text

logger = logging.getLogger("summary_agent")

PROMPT_TEMPLATE = """You are a Business Summary Agent in a workflow automation system.

Given the following statistics, write a short, professional business summary
(3-5 sentences) that a manager could read quickly to understand the key findings.
Do not repeat raw numbers mechanically — interpret them and highlight what matters.

Statistics:
{statistics}

Write only the summary text, with no preamble, no headers, and no markdown formatting.
"""


def run(statistics: dict) -> str:
    """
    Args:
        statistics (dict): Structured stats returned by ExecutionAgent.

    Returns:
        str: A professional business summary written by Gemini.
    """
    prompt = PROMPT_TEMPLATE.format(statistics=statistics)

    try:
        summary = generate_text(prompt)
        return summary
    except Exception as e:
        logger.error(f"SummaryAgent failed: {str(e)}")
        # Safe fallback — still gives the user something useful
        return f"Summary unavailable due to an error. Raw statistics: {statistics}"
