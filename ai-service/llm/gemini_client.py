"""
Gemini Client
-------------
A thin wrapper around Google's Gemini API.

All three Gemini-powered agents (TaskAgent, DecisionAgent, SummaryAgent)
import from here instead of calling the SDK directly. This means:
  - API key / model config lives in ONE place
  - JSON-parsing logic (with error handling) is shared and consistent
  - If we ever swap Gemini for another LLM, only this file changes
"""

import os
import json
import logging
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

logger = logging.getLogger("gemini_client")

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-1.5-flash")

if not GEMINI_API_KEY:
    logger.warning("GEMINI_API_KEY not set. Gemini calls will fail until it's configured in .env")
else:
    genai.configure(api_key=GEMINI_API_KEY)

_model = genai.GenerativeModel(GEMINI_MODEL) if GEMINI_API_KEY else None


def generate_text(prompt: str) -> str:
    """
    Sends a prompt to Gemini and returns the raw text response.
    Used by SummaryAgent, which needs free-form prose (not JSON).

    Args:
        prompt (str): The full prompt to send to Gemini.

    Returns:
        str: Gemini's raw text response.
    """
    if not _model:
        raise RuntimeError("Gemini is not configured. Set GEMINI_API_KEY in ai-service/.env")

    try:
        response = _model.generate_content(prompt)
        return response.text.strip()
    except Exception as e:
        logger.error(f"Gemini generate_text failed: {str(e)}")
        raise RuntimeError(f"Gemini API call failed: {str(e)}")


def generate_json(prompt: str) -> dict:
    """
    Sends a prompt to Gemini and parses the response as JSON.
    Used by TaskAgent and DecisionAgent, which need structured output.

    The prompt should explicitly instruct Gemini to return ONLY valid JSON
    (no markdown fences, no explanation text) — see agents/task_agent.py
    and agents/decision_agent.py for the exact prompts.

    Args:
        prompt (str): The full prompt to send to Gemini.

    Returns:
        dict: Parsed JSON response.

    Raises:
        RuntimeError: If Gemini's response isn't valid JSON.
    """
    raw_text = generate_text(prompt)

    # Gemini sometimes wraps JSON in ```json ... ``` fences even when told not to.
    # Strip those defensively before parsing.
    cleaned = raw_text.strip()
    if cleaned.startswith("```"):
        cleaned = cleaned.strip("`")
        if cleaned.lower().startswith("json"):
            cleaned = cleaned[4:]
        cleaned = cleaned.strip()

    try:
        return json.loads(cleaned)
    except json.JSONDecodeError as e:
        logger.error(f"Failed to parse Gemini response as JSON: {raw_text}")
        raise RuntimeError(f"Gemini did not return valid JSON: {str(e)}")
